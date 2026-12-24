import { build } from 'esbuild';
import type { Miniflare } from 'miniflare';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createLocalD1 } from '../scripts/local-d1.mjs';
import type { EscapeState } from '../shared/escape';
import { START_LIMIT } from '../worker/escape-guest';
import { migrate } from './escape-player';

// The API as deployed: the real Worker, with a cookie-signing secret and without one.
const ORIGIN = 'https://example.test', PATH = '/api/escape?episode=101';
let site: Miniflare, unready: Miniflare;
let db: D1Database;

beforeAll(async () => {
  const bundle = await build({ entryPoints: ['worker/index.ts'], bundle: true, write: false, format: 'esm', platform: 'browser', target: 'es2022' });
  const script = bundle.outputFiles[0]!.text;
  site = createLocalD1({ script, bindings: { GUEST_COOKIE_SECRET: 'a-test-only-secret-of-32-characters!' } });
  unready = createLocalD1({ script });
  db = await site.getD1Database('DB') as unknown as D1Database;
  await migrate(db);
  await migrate(await unready.getD1Database('DB') as unknown as D1Database);
}, 60_000);
afterAll(() => Promise.all([site?.dispose(), unready?.dispose()]));

const call = (cookie: string, body?: object, ip = '198.51.100.1', path = PATH) => site.dispatchFetch(ORIGIN + path, {
  method: body ? 'POST' : 'GET',
  headers: { cookie, 'cf-connecting-ip': ip, ...(body ? { origin: ORIGIN, 'content-type': 'application/json' } : {}) },
  body: body && JSON.stringify(body),
});
const newCookie = async () => (await call('')).headers.get('set-cookie')!.split(';')[0]!;
const start = { type: 'start', id: null, revision: 0, name: '손님' };
const code = async (response: { json(): Promise<unknown> }) => (await response.json() as { error: { code: string } }).error.code;
/** How many new games have been counted, over every network. */
const counted = async () => await db.prepare('SELECT COALESCE(SUM(starts), 0) AS n FROM start_limits').first('n') as number;

it('plays with a signed cookie and refuses an invented one', async () => {
  const lobby = await call('');
  expect(lobby.headers.get('set-cookie')).toMatch(/^escape_guest=[a-f0-9]{64}\.[a-f0-9]{64}; Path=\/api\/escape; HttpOnly; SameSite=Strict; Max-Age=31536000; Secure$/);
  expect(lobby.headers.get('cache-control')).toBe('no-store');
  expect(await lobby.json()).toMatchObject({ run: null, names: ['하린', '준호', '다온'], top: [], best: null, progress: {} });
  const cookie = lobby.headers.get('set-cookie')!.split(';')[0]!;
  for (const forged of ['', 'escape_guest=' + 'a'.repeat(64), cookie.split('.')[0]!, cookie.slice(0, -4) + '0000']) {
    const refused = await call(forged, start);
    expect(refused.status).toBe(409);
    expect(await code(refused)).toBe('NO_GUEST');
  }
  expect(await db.prepare('SELECT COUNT(*) AS n FROM runs').first('n')).toBe(0);
  const started = await call(cookie, start);
  expect(started.status).toBe(200);
  expect(started.headers.get('set-cookie')).toBeNull();
  const again = await call(cookie);
  expect(again.headers.get('set-cookie')).toBeNull();
  expect((await again.json() as EscapeState).run?.name).toBe('손님');
  // An unsigned copy of the same token is a stranger: it is handed a cookie of its own and sees no game.
  const stranger = await call(cookie.split('.')[0]!);
  expect(stranger.headers.get('set-cookie')).toMatch(/^escape_guest=/);
  expect((await stranger.json() as EscapeState).run).toBeNull();
});

it('takes changes only from its own page, as small JSON, and names what it does not know', async () => {
  const cookie = await newCookie(), before = await counted();
  const post = (headers: Record<string, string>, body = JSON.stringify(start)) =>
    site.dispatchFetch(ORIGIN + PATH, { method: 'POST', headers: { cookie, 'cf-connecting-ip': '198.51.100.7', origin: ORIGIN, 'content-type': 'application/json', ...headers }, body });
  const elsewhere = await post({ origin: 'https://elsewhere.test' });
  expect([elsewhere.status, await code(elsewhere)]).toEqual([403, 'ORIGIN_REJECTED']);
  const crossSite = await post({ 'sec-fetch-site': 'cross-site' });
  expect([crossSite.status, await code(crossSite)]).toEqual([403, 'ORIGIN_REJECTED']);
  const form = await post({ 'content-type': 'text/plain' });
  expect([form.status, await code(form)]).toEqual([415, 'INVALID_CONTENT_TYPE']);
  const long = await post({}, JSON.stringify({ ...start, padding: 'x'.repeat(1024) }));
  expect([long.status, await code(long)]).toEqual([413, 'BODY_TOO_LARGE']);
  for (const broken of ['{', '[]', 'null', '"start"']) {
    const refused = await post({}, broken);
    expect([refused.status, await code(refused)]).toEqual([400, 'INVALID_BODY']);
  }
  // A request that is turned away at the door is not counted as a new game.
  expect(await counted()).toBe(before);
  for (const [path, method, status, error] of [
    ['/api/escape', 'GET', 404, 'NO_EPISODE'], ['/api/escape?episode=999', 'GET', 404, 'NO_EPISODE'],
    ['/api/escape/public?episode=101', 'GET', 404, 'NOT_FOUND'], ['/api', 'GET', 404, 'NOT_FOUND'], ['/api/health', 'POST', 404, 'NOT_FOUND'],
    [PATH, 'PUT', 405, 'METHOD_NOT_ALLOWED'], [PATH, 'DELETE', 405, 'METHOD_NOT_ALLOWED'],
  ] as const) {
    const response = await site.dispatchFetch(ORIGIN + path, { method, headers: { cookie, origin: ORIGIN } });
    expect([path, method, response.status, await code(response)]).toEqual([path, method, status, error]);
    expect(response.headers.get('cache-control')).toBe('no-store');
  }
});

it('answers 429 after too many new games from one network, without stopping games in progress', async () => {
  const ip = '198.51.100.2', cookie = await newCookie(), before = await counted();
  const { run } = await (await call(cookie, start, ip)).json() as EscapeState;
  expect(await counted()).toBe(before + 1);
  await db.prepare('UPDATE start_limits SET starts = ?').bind(START_LIMIT.starts).run();
  const next = await newCookie();
  const refused = await call(next, start, ip);
  expect(refused.status).toBe(429);
  expect(refused.headers.get('retry-after')).toBe('3600');
  expect(await code(refused)).toBe('TOO_MANY_STARTS');
  expect((await call(next, start, '198.51.100.3')).status).toBe(200);
  expect((await call(cookie, { type: 'operate', station: 'A', moves: [], id: run!.id, revision: run!.revision }, ip)).status).toBe(200);
});

it('says it is ready only with its secret and its tables, and saves nothing without the secret', async () => {
  const health = await site.dispatchFetch(ORIGIN + '/api/health');
  expect([health.status, await health.json()]).toEqual([200, { ok: true }]);
  for (const path of ['/api/health', PATH]) {
    const response = await unready.dispatchFetch(ORIGIN + path);
    expect([response.status, await code(response)]).toEqual([503, 'NOT_READY']);
    expect(response.headers.get('set-cookie')).toBeNull();
  }
  const refused = await unready.dispatchFetch(ORIGIN + PATH, { method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify(start) });
  expect([refused.status, await code(refused)]).toEqual([503, 'NOT_READY']);
});
