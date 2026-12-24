import { EscapeError, playEscape } from './escape';
import { allowStart, newGuest, readGuest } from './escape-guest';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  /** Signs the cookie that tells one browser from another. Nothing can be saved without it. */
  GUEST_COOKIE_SECRET?: string;
}

class HttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message); }
}
const json = (data: unknown, status = 200, headers?: HeadersInit) => {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
  responseHeaders.set('Cache-Control', 'no-store');
  responseHeaders.set('X-Content-Type-Options', 'nosniff');
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
};
/** Only this site's own page may change anything. */
function requireSameOrigin(request: Request): void {
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    throw new HttpError(403, 'ORIGIN_REJECTED', '이 페이지에서 다시 시도해 주세요.');
  }
}
async function body(request: Request, maxBytes: number): Promise<Record<string, unknown>> {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw new HttpError(415, 'INVALID_CONTENT_TYPE', 'JSON 요청만 사용할 수 있어요.');
  if (Number(request.headers.get('Content-Length') || 0) > maxBytes) throw new HttpError(413, 'BODY_TOO_LARGE', '입력 내용이 너무 길어요.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'INVALID_BODY', '입력 내용을 확인해 주세요.');
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    length += part.value.byteLength;
    if (length > maxBytes) { await reader.cancel(); throw new HttpError(413, 'BODY_TOO_LARGE', '입력 내용이 너무 길어요.'); }
    chunks.push(part.value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch { throw new HttpError(400, 'INVALID_BODY', '입력 내용을 확인해 주세요.'); }
}

function secretOf(env: Env) {
  if (env.GUEST_COOKIE_SECRET) return env.GUEST_COOKIE_SECRET;
  console.error('GUEST_COOKIE_SECRET is not set. README.md says how to set it.');
  throw new HttpError(503, 'NOT_READY', '게임을 준비하고 있어요. 잠시 뒤에 다시 와 주세요.');
}

async function api(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === '/api/health' && request.method === 'GET') {
    // What to open after a release: it answers only once the secret is set and the tables are there.
    secretOf(env);
    await env.DB.prepare('SELECT enabled FROM switches').first();
    return json({ ok: true });
  }
  if (url.pathname !== '/api/escape') throw new HttpError(404, 'NOT_FOUND', '요청한 기능을 찾을 수 없어요.');
  if (request.method !== 'GET' && request.method !== 'POST') throw new HttpError(405, 'METHOD_NOT_ALLOWED', '지원하지 않는 요청이에요.');
  const secret = secretOf(env), now = Date.now();
  let input: Record<string, unknown> | null = null;
  if (request.method === 'POST') {
    requireSameOrigin(request);
    input = await body(request, 1024);
  }
  const known = await readGuest(request.headers.get('Cookie'), secret);
  if (input && !known) throw new HttpError(409, 'NO_GUEST', '쿠키를 허용한 뒤 페이지를 새로고침해 주세요.');
  if (input?.type === 'start' && input.id === null
    && !await allowStart(env.DB, request.headers.get('CF-Connecting-IP') ?? 'local', now))
    throw new HttpError(429, 'TOO_MANY_STARTS', '같은 인터넷에서 새 게임을 너무 많이 시작했어요. 한 시간 뒤에 다시 시도해 주세요.');
  // The first read hands out the cookie. It is kept from scripts, and sent to nothing but this API.
  const guest = known ?? await newGuest(secret);
  const result = await playEscape(env.DB, guest.owner, input, now, url.searchParams.get('episode'));
  return json(result, 200, !guest.issue ? undefined : { 'Set-Cookie':
    `escape_guest=${guest.issue}; Path=/api/escape; HttpOnly; SameSite=Strict; Max-Age=31536000${url.protocol === 'https:' ? '; Secure' : ''}` });
}

export const SWEEP = { idleDays: 30, rows: 500 } as const;
/** Saves nobody came back to, and counters whose hour is over. Best times are never deleted. */
export function sweep(db: D1Database, now: number) {
  return db.batch([
    db.prepare('DELETE FROM runs WHERE rowid IN (SELECT rowid FROM runs WHERE updated_at < ? ORDER BY updated_at LIMIT ?)')
      .bind(now - SWEEP.idleDays * 86_400_000, SWEEP.rows),
    db.prepare('DELETE FROM start_limits WHERE bucket IN (SELECT bucket FROM start_limits WHERE expires_at <= ? ORDER BY expires_at LIMIT ?)')
      .bind(now, SWEEP.rows),
  ]);
}

export default {
  /** Every hour, a bounded sweep. */
  scheduled(event: ScheduledController, env: Env, context: ExecutionContext) {
    context.waitUntil(sweep(env.DB, event.scheduledTime));
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path !== '/api' && !path.startsWith('/api/')) {
      // Files are served before this Worker runs, so whatever arrives here is not one of them.
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) return asset;
      // The site is one page. A visit to any other address is shown that page.
      if ((request.method === 'GET' || request.method === 'HEAD') && request.headers.get('Accept')?.includes('text/html'))
        return new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store' } });
      return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    try { return await api(request, env); }
    catch (error) {
      if (error instanceof HttpError || error instanceof EscapeError)
        return json({ error: { code: error.code, message: error.message } }, error.status, error.status === 429 ? { 'Retry-After': '3600' } : undefined);
      console.error('API request failed', error instanceof Error ? `${error.name}: ${error.message}` : 'UnknownError');
      return json({ error: { code: 'INTERNAL_ERROR', message: '잠시 문제가 생겼어요. 다시 시도해 주세요.' } }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
