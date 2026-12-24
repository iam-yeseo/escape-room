import { existsSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createLocalD1 } from '../scripts/local-d1.mjs';
import { ending, facts, pack, stages } from '../shared/case';
import { formatClock, formatTime, HINT_MS, type EscapeRun, type EscapeState } from '../shared/escape';
import { chapters, following, numberOf, season } from '../shared/season';
import { wiring } from '../worker/cases/101';
import { playEscape } from '../worker/escape';
import { allowStart, network, newGuest, readGuest, START_LIMIT } from '../worker/escape-guest';
import { shortestClear } from '../worker/escape-pace';
import { SWEEP, sweep } from '../worker/index';
import { migrate } from './escape-player';

describe('escape saves and rankings, on D1', () => {
  let db: D1Database;
  const worker = createLocalD1();
  beforeAll(async () => {
    db = await worker.getD1Database('DB') as unknown as D1Database;
    await migrate(db);
  });
  afterAll(() => worker.dispose());

  function client(owner: string, episode: string | null = '101') {
    let time = 100_000;
    let run: EscapeRun | null = null;
    const read = () => playEscape(db, owner, null, time, episode) as Promise<EscapeState>;
    const send = async (input: Record<string, unknown>) => {
      const response = await playEscape(db, owner, { id: run?.id ?? null, revision: run?.revision ?? 0, ...input }, time, episode);
      run = response.run;
      return run!;
    };
    // Called with nothing, a guest signs as 손님. Called with undefined, no name is sent at all.
    const start = (...name: unknown[]) => send({ type: 'start', name: name.length ? name[0] : '손님' });
    const learn = (id: string, moves: number[] = []) => send({ type: 'operate', station: id, moves });
    const hint = () => send({ type: 'advice', station: 'next' });
    /** Everything but the last step. */
    const almost = async (hints = 0) => {
      await start();
      for (let i = 0; i < hints; i++) await hint();
      for (const id of 'AFCDEGHI') await learn(id);
      await send({ type: 'show', who: 'si', item: 'boots' });
      await learn('K', pack(wiring(run!.seed)));
      await learn('L', [6, 0]);
      await learn('M');
    };
    // What a client says about its own time and hints is ignored.
    const finish = () => send({ type: 'operate', station: 'N', moves: [], ms: 1, finished: 1, hints: 0 });
    const clear = async (ms: number, hints = 0) => { await almost(hints); time += ms; await finish(); return read(); };
    return { read, send, start, learn, hint, almost, finish, clear, wait: (ms: number) => { time += ms; } };
  }

  it('uses server time, hint penalties and the fastest replay, and tells nobody whose record is whose', async () => {
    const guest = client('browser-one'), other = client('browser-two');
    expect(await guest.read()).toMatchObject({ names: ['하린', '준호', '다온'], run: null, top: [], best: null, progress: {} });
    const first = await guest.clear(305_432, 3);
    expect(first.top).toEqual([{ mine: true, name: '손님', hints: 3, ms: 305_432 + 3 * HINT_MS }]);
    expect(formatTime(first.top[0]!.ms)).toBe('06:35.432');
    // The clock shown while playing stops at seconds, and does not wrap after an hour.
    expect([0, 999, 395_432, 6_001_999].map(formatClock)).toEqual(['00:00', '00:00', '06:35', '100:01']);
    await expect(guest.finish()).rejects.toMatchObject({ code: 'STALE_RUN' });
    expect((await other.clear(300_000)).best).toEqual({ rank: 1, ms: 300_000 });
    expect((await guest.clear(420_000)).best).toEqual({ rank: 2, ms: 395_432 });
    const last = await guest.clear(200_111);
    expect(last.best).toEqual({ rank: 1, ms: 200_111 });
    expect(last.top).toEqual([{ mine: true, name: '손님', hints: 0, ms: 200_111 }, { mine: false, name: '손님', hints: 0, ms: 300_000 }]);
    expect(last.progress).toEqual({ 101: { active: false, best: 200_111 } });
    expect(JSON.stringify(last)).not.toContain('browser-');
    await guest.start();
    expect((await guest.read()).progress).toEqual({ 101: { active: true, best: 200_111 } });
  });

  it('keeps each episode to itself, and knows no number that is not on the shelf', async () => {
    const one = client('shelf'), two = client('shelf', '102');
    await one.start();
    expect((await two.read()).run).toBeNull();
    expect((await two.read()).progress).toEqual({ 101: { active: true, best: null } });
    for (const wrong of [null, '', '0', '1', '10', '02', '11', '0101', '111', 'x']) {
      await expect(client('nowhere', wrong).read()).rejects.toMatchObject({ status: 404, code: 'NO_EPISODE' });
      await expect(client('nowhere', wrong).start()).rejects.toMatchObject({ status: 404 });
    }
    expect(await db.prepare("SELECT COUNT(*) AS n FROM runs WHERE owner = 'nowhere'").first('n')).toBe(0);
  });

  it('rejects stale tabs, out-of-order actions, invalid names and double-charging a hint', async () => {
    const game = client('checks');
    for (const name of ['<bad>', '', '열세글자나되는너무긴이름임', 'a b', undefined, 7, null]) await expect(game.start(name)).rejects.toMatchObject({ code: 'INVALID_NAME' });
    const begun = await game.start();
    for (const id of ['G', 'K', 'N', 'J', 'Z', '__proto__']) await expect(game.learn(id)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    const hint = { type: 'advice', station: 'next', revision: begun.revision };
    const results = await Promise.allSettled([game.send(hint), game.send(hint)]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect((await game.read()).run).toMatchObject({ hints: 1, revision: 2 });
    await expect(game.send({ type: 'start', id: null, revision: 0, name: '늦게온탭' })).rejects.toMatchObject({ code: 'STALE_RUN' });
    const other = await client('checks2').start();
    await expect(game.send({ type: 'advice', station: 'next', id: other.id, revision: 1 })).rejects.toMatchObject({ code: 'STALE_RUN' });
    await expect(game.send({ type: 'find', clue: 'desk' })).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    expect(await game.learn('A')).toMatchObject({ known: ['A'], hints: 1 });
    await expect(game.learn('A')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
  });

  it('refuses a clear no person could manage, saves nothing, and accepts the same answer later', async () => {
    const script = client('script');
    await script.almost();
    const before = (await script.read()).run!;
    const shortest = shortestClear(101);
    expect(shortest).toBe(30_000);
    script.wait(shortest - 1);
    await expect(script.finish()).rejects.toMatchObject({ status: 422, code: 'TOO_FAST' });
    expect(await script.read()).toMatchObject({ best: null, run: { finished: null, revision: before.revision } });
    script.wait(1);
    expect((await script.finish()).finished).not.toBeNull();
    expect((await script.read()).best?.ms).toBe(shortest);
  });

  it('accepts only the cookies it signed', async () => {
    const secret = 'a-test-only-secret-of-32-characters!';
    const cookie = (value: string) => 'other=1; escape_guest=' + value;
    const issued = await newGuest(secret);
    expect(issued.issue).toMatch(/^[a-f0-9]{64}\.[a-f0-9]{64}$/);
    expect(await readGuest(cookie(issued.issue!), secret)).toEqual({ owner: issued.owner });
    expect(await readGuest(cookie(issued.issue!) + '; later=2', secret)).toEqual({ owner: issued.owner });
    const [token] = issued.issue!.split('.');
    // The database keeps a hash, so a copy of it cannot be turned back into a cookie.
    expect(issued.owner).toMatch(/^[a-f0-9]{64}$/);
    expect(issued.issue).not.toContain(issued.owner);
    for (const forged of [token!, 'a'.repeat(64), token + '.' + 'b'.repeat(64), token + '.', 'short', issued.issue + '0', issued.owner + '.' + issued.issue!.split('.')[1]])
      expect(await readGuest(cookie(forged), secret)).toBeNull();
    expect(await readGuest(cookie(issued.issue!), 'another-test-only-secret-32-chars!!')).toBeNull();
    expect(await readGuest(null, secret)).toBeNull();
    expect((await newGuest(secret)).owner).not.toBe(issued.owner);
  });

  it('limits new games per network and recovers after the window', async () => {
    const at = 1_000_000;
    for (let i = 0; i < START_LIMIT.starts; i++) expect(await allowStart(db, '203.0.113.9', at + i)).toBe(true);
    expect(await allowStart(db, '203.0.113.9', at + 5000)).toBe(false);
    expect(await allowStart(db, '203.0.113.10', at + 5000)).toBe(true);
    expect(await allowStart(db, '203.0.113.9', at + START_LIMIT.windowMs)).toBe(true);
    expect(network('2001:db8:1:2:3:4:5:6')).toBe(network('2001:0DB8:1:2::9'));
    expect(network('2001:db8:1::7')).toBe('2001:db8:1:0::/64');
    expect(network('2001:db8:1:3::1')).not.toBe(network('2001:db8:1:2::1'));
    // No address is written down.
    expect(JSON.stringify((await db.prepare('SELECT bucket FROM start_limits').all()).results)).not.toMatch(/203\.0\.113/);
  });

  it('sweeps saves nobody came back to and counters whose hour is over, and keeps every record', async () => {
    const now = 9_000_000_000_000, day = 86_400_000;
    const rows = async (table: string) => (await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first('n')) as number;
    const [runs, bests, limits] = [await rows('runs'), await rows('bests'), await rows('start_limits')];
    expect(bests).toBeGreaterThan(0);
    await db.batch([
      db.prepare("INSERT INTO runs VALUES ('idle', 101, 'r1', 1, '{}', ?)").bind(now - SWEEP.idleDays * day - 1),
      db.prepare("INSERT INTO runs VALUES ('recent', 101, 'r2', 1, '{}', ?)").bind(now - SWEEP.idleDays * day),
      db.prepare("INSERT INTO start_limits VALUES ('over', 3, ?)").bind(now),
      db.prepare("INSERT INTO start_limits VALUES ('counting', 3, ?)").bind(now + 1),
    ]);
    // Everything the earlier tests left behind is long idle by now.
    await sweep(db, now);
    expect((await db.prepare('SELECT owner FROM runs').all()).results).toEqual([{ owner: 'recent' }]);
    expect((await db.prepare('SELECT bucket FROM start_limits').all()).results).toEqual([{ bucket: 'counting' }]);
    expect(await rows('bests')).toBe(bests);
    expect(runs + limits).toBeGreaterThan(0);
  });

  it('begins no new game while new games are stopped, but lets a game already begun go on', async () => {
    const active = client('playing');
    await active.start();
    await db.prepare("UPDATE switches SET enabled = 0 WHERE name = 'new_games'").run();
    await expect(client('new').start()).rejects.toMatchObject({ status: 409, code: 'GAME_PAUSED' });
    await expect(active.start()).rejects.toMatchObject({ code: 'GAME_PAUSED' });
    expect(await active.learn('A')).toMatchObject({ known: ['A'] });
    expect((await client('new').read()).run).toBeNull();
    await db.prepare("UPDATE switches SET enabled = 1 WHERE name = 'new_games'").run();
    expect(await client('new').start()).toMatchObject({ revision: 1 });
  });
});

it('has everything an episode on the shelf needs', () => {
  expect(chapters.length).toBeLessThanOrEqual(season.length);
  expect(chapters.map(c => numberOf(c.id))).toEqual(chapters.map((_, i) => i + 1));
  for (const { id, cover } of chapters) {
    for (const file of [cover, cover + '-thumb']) expect(existsSync(`public/escape/art/${file}.webp`), file).toBe(true);
    const needed = facts[id].filter(f => !f.extra).map(f => f.id).sort();
    expect([...stages[id].join('')].sort()).toEqual(needed);
    expect(ending(id)).toHaveLength(1);
  }
  expect(following(chapters.at(-1)!.id)).toBeUndefined();
});
