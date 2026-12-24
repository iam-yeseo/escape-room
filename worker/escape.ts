import type { Line } from '../shared/case';
import { guestName, score, type EscapeRun, type EscapeScore, type EscapeState, type Names, type Progress } from '../shared/escape';
import { chapters, type Episode } from '../shared/season';
import { earned, playCase } from './case';
import { shortestClear } from './escape-pace';

export class EscapeError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message); }
}

type Input = Record<string, unknown>;
/** The three friends. The story calls them {si}, {min} and {ye}, and only the server says what they are called. */
const CAST: Names = ['하린', '준호', '다온'];
const changed = () => new EscapeError(409, 'STALE_RUN', '진행 상황이 바뀌었어요. 최신 기록을 다시 불러와 주세요.');
/** New games can be stopped without a release: see `switches` in migrations/0001_initial.sql. */
const paused = "SELECT 1 FROM switches WHERE name = 'new_games' AND enabled = 0";

async function standings(db: D1Database, owner: string, episode: Episode): Promise<Pick<EscapeState, 'best' | 'top' | 'progress'>> {
  const [top, mine, summary] = await db.batch<Record<string, unknown>>([
    db.prepare('SELECT name, ms, hints, owner = ? AS mine FROM bests WHERE episode = ? ORDER BY ms, finished, owner LIMIT 20').bind(owner, episode),
    db.prepare(`SELECT ms, 1 + (SELECT COUNT(*) FROM bests t WHERE t.episode = b.episode
        AND (t.ms, t.finished, t.owner) < (b.ms, b.finished, b.owner)) AS rank
      FROM bests b WHERE owner = ? AND episode = ?`).bind(owner, episode),
    db.prepare(`SELECT episode, json_extract(state, '$.finished') IS NULL AS active, NULL AS ms FROM runs WHERE owner = ?1
      UNION ALL SELECT episode, 0, ms FROM bests WHERE owner = ?1`).bind(owner),
  ]);
  const progress: Progress = {};
  for (const row of summary.results) {
    const entry = progress[row.episode as Episode] ??= { active: false, best: null };
    if (row.active) entry.active = true;
    if (row.ms != null) entry.best = Number(row.ms);
  }
  return { progress,
    top: top.results.map(row => ({ name: String(row.name), ms: Number(row.ms), hints: Number(row.hints), mine: !!row.mine } satisfies EscapeScore)),
    best: (mine.results[0] as EscapeState['best']) ?? null };
}

/** Save one accepted action, and the record it may have set. */
async function store(db: D1Database, owner: string, episode: Episode, input: Input, run: EscapeRun, now: number) {
  const start = input.type === 'start';
  // Compare-and-swap includes restart. A delayed tab can neither reset a newer run
  // nor charge the same hint twice. No new run begins while new games are stopped.
  const args = [run.id, run.revision, JSON.stringify(run), now, owner, episode];
  const write = input.id === null
    ? db.prepare(`INSERT OR IGNORE INTO runs (run_id, revision, state, updated_at, owner, episode)
        SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (${paused})`).bind(...args)
    : db.prepare(`UPDATE runs SET run_id = ?, revision = ?, state = ?, updated_at = ?
        WHERE owner = ? AND episode = ? AND run_id = ? AND revision = ? ${start ? `AND NOT EXISTS (${paused})` : ''}`)
        .bind(...args, input.id, input.revision);
  const statements = [write];
  if (run.finished !== null) {
    // Record only a successful final transition, in the very same transaction.
    statements.push(db.prepare(`INSERT INTO bests (owner, episode, name, ms, hints, finished)
      SELECT ?, ?, ?, ?, ?, ? WHERE changes() = 1
      ON CONFLICT (owner, episode) DO UPDATE SET
        name = excluded.name, ms = excluded.ms, hints = excluded.hints, finished = excluded.finished
      WHERE excluded.ms < bests.ms`).bind(owner, episode, run.name, score(run, now), run.hints, now));
  }
  const [written] = await db.batch(statements);
  if (!written!.meta.changes) {
    if (start && await db.prepare(paused).first()) throw new EscapeError(409, 'GAME_PAUSED', '지금은 쉬는 중인 게임이에요. 다시 열리면 만나요.');
    throw changed();
  }
}

function runnerName(input: Input) {
  const name = String(input.name ?? '').trim();
  if (typeof input.name !== 'string' || !guestName.test(name))
    throw new EscapeError(400, 'INVALID_NAME', '이름은 한글, 영문, 숫자, 밑줄로 1~12자만 써 주세요.');
  return name;
}

function chosen(selected: string | null): Episode {
  const chapter = chapters.find(c => String(c.id) === selected);
  if (!chapter) throw new EscapeError(404, 'NO_EPISODE', '에피소드를 찾지 못했어요.');
  return chapter.id;
}

type Answer = Pick<EscapeState, 'run' | 'now' | 'pages'> & Partial<EscapeState>;
/** Reads one browser's save of one episode, or applies one action to it. `owner` comes from worker/escape-guest.ts. */
export async function playEscape(db: D1Database, owner: string, input: Input | null, now: number, selected: string | null): Promise<Answer> {
  const episode = chosen(selected);
  const saved = await db.prepare('SELECT state FROM runs WHERE owner = ? AND episode = ?').bind(owner, episode).first<string>('state');
  let run: EscapeRun | null = saved ? JSON.parse(saved) : null;
  if (input) {
    if (input.id !== (run?.id ?? null) || input.revision !== (run?.revision ?? 0)) throw changed();
    if (input.type === 'start') {
      run = { id: crypto.randomUUID(), revision: 1, started: now, finished: null, name: runnerName(input),
        hints: 0, seed: crypto.getRandomValues(new Uint32Array(1))[0]!, known: [], tips: {} };
    } else {
      if (!run || run.finished !== null) throw changed();
      const before = run;
      let reply: Line[] | undefined;
      ({ run, reply } = playCase(episode, before, input, now, (code, message) => { throw new EscapeError(code === 'WRONG' ? 422 : 400, code, message); }));
      if (run === before) return { run, now, reply, pages: earned(episode, run) };
      // Nothing is saved, so a person who somehow gets here just presses again.
      if (run.finished !== null && now - run.started < shortestClear(episode))
        throw new EscapeError(422, 'TOO_FAST', '기록을 확인하고 있어. 잠시 뒤에 다시 눌러 줘.');
    }
    await store(db, owner, episode, input, run, now);
    if (run.finished === null) return { run, now, pages: earned(episode, run) };
  }
  return { run, now, names: CAST, pages: earned(episode, run), ...await standings(db, owner, episode) } satisfies EscapeState;
}
