import { hashToken, hex, randomToken } from './crypto';

const encoder = new TextEncoder();

/** HMAC of the cookie value, under the Worker's own secret. */
async function signature(secret: string, token: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode('escape-guest|' + token)));
}
function same(a: string, b: string) {
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

/** A browser. `owner` is what its saves and records are kept under: a hash, so the database cannot be turned back into cookies. */
export interface Guest { owner: string; /** The cookie value to send, when it is new. */ issue?: string }

/** The browser behind a request, or null when it must first be given a cookie.
 * Only cookies this server signed can own a save, so nobody can invent players. */
export async function readGuest(cookies: string | null, secret: string): Promise<Guest | null> {
  const [, token, mark] = /(?:^|;\s*)escape_guest=([a-f0-9]{64})\.([a-f0-9]{64})(?:;|$)/.exec(cookies ?? '') ?? [];
  return token && mark && same(mark, await signature(secret, token)) ? { owner: await hashToken(token) } : null;
}
export async function newGuest(secret: string): Promise<Guest> {
  const token = randomToken();
  return { owner: await hashToken(token), issue: token + '.' + await signature(secret, token) };
}

export const START_LIMIT = { starts: 100, windowMs: 60 * 60_000 } as const;
/** An IPv6 customer owns a whole /64, so count that rather than one of its addresses. */
export function network(ip: string) {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::').map(part => part ? part.split(':') : []) as [string[], string[]?];
  const groups = tail ? [...head, ...Array<string>(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head;
  return groups.slice(0, 4).map(group => group.toLowerCase().replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
/** Counts one new save. Generous, because a school or a carrier shares one address.
 * The address itself is never stored, only a hash of its network. */
export async function allowStart(db: D1Database, ip: string, now: number): Promise<boolean> {
  const row = await db.prepare(`INSERT INTO start_limits (bucket, starts, expires_at) VALUES (?1, 1, ?2)
    ON CONFLICT(bucket) DO UPDATE SET starts = CASE WHEN expires_at <= ?3 THEN 1 ELSE starts + 1 END,
      expires_at = CASE WHEN expires_at <= ?3 THEN excluded.expires_at ELSE expires_at END
    WHERE expires_at <= ?3 OR starts < ?4 RETURNING starts`)
    .bind(await hashToken('start:' + network(ip)), now + START_LIMIT.windowMs, now, START_LIMIT.starts).first();
  return row !== null;
}
