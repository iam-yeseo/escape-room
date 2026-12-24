import { ending, facts, holds, knows, stageOf, type Line } from '../shared/case';
import type { EscapeRun } from '../shared/escape';
import type { Episode } from '../shared/season';
import { one } from './cases/101';
import { two } from './cases/102';
import { three } from './cases/103';
import { four } from './cases/104';
import { five } from './cases/105';
import { six } from './cases/106';
import { seven } from './cases/107';
import { eight } from './cases/108';
import { nine } from './cases/109';
import { ten } from './cases/110';

type Reject = (code: string, message: string) => never;
type Words = [string, string, string];
/** What only the server may tell about one episode: its answers, what follows them, and every hint. */
export interface Case {
  /** Scenes, told once the fact of that name is known. */
  pages: Record<string, Line[]>;
  /** For every entry of `stages`, one hint each from {ye}, {si} and {min}, the last one plain. */
  guide: Record<string, Words>;
  /** Machines with hints of their own, once the fact before them is known. */
  machines?: Record<string, { words: Words; demo: (run: EscapeRun) => number[] }>;
  /** Who says what to which thing. A string is the fact that showing it proves. '' answers whatever has no line of its own. */
  show: Record<string, Record<string, Line | ((run: EscapeRun) => Line | string)>>;
  /** Checks the moves of a fact that needs an answer. Lines are what a wrong guess is told. */
  judge: Record<string, (run: EscapeRun, moves: unknown[], reject: Reject) => Line[] | undefined>;
}

const cases: Record<Episode, Case> = { 101: one, 102: two, 103: three, 104: four, 105: five, 106: six, 107: seven, 108: eight, 109: nine, 110: ten };
/** Every scene this save has already earned, so a reload can show it again. */
export const earned = (episode: Episode, run: EscapeRun | null) =>
  Object.fromEntries(Object.entries(cases[episode].pages).filter(([id]) => run?.known.includes(id)));

/** Returns the same run object when nothing needs saving, such as a harmless wrong guess. */
export function playCase(episode: Episode, run: EscapeRun, input: Record<string, unknown>, now: number, reject: Reject): { run: EscapeRun; reply?: Line[] } {
  const { guide, machines, show, judge } = cases[episode];
  const known = (ids: string) => knows(run, ids);
  const next = (change: Partial<EscapeRun>): EscapeRun => ({ ...run, revision: run.revision + 1, ...change });
  const learn = (id: string) => next({ known: [...run.known, id], finished: id === ending(episode) ? now : null });
  const find = (id: unknown) => facts[episode].find(f => f.id === id);
  if (input.type === 'advice') {
    const station = String(input.station), machine = machines && Object.hasOwn(machines, station) ? machines[station] : undefined;
    if (machine ? !known(find(station)!.needs) || known(station) : station !== 'next') return reject('INVALID_ACTION', '지금은 힌트가 필요 없어.');
    const stage = stageOf(episode, run), key = machine ? station : 'next:' + stage;
    const lines = run.tips[key]?.lines ?? [];
    if (lines.length >= 3) return reject('INVALID_ACTION', '모든 힌트를 확인했어요.');
    const line = (machine?.words ?? guide[stage]!)[lines.length]!, demo = machine && lines.length === 2 ? machine.demo(run) : undefined;
    return { run: next({ hints: run.hints + 1, tips: { ...run.tips, [key]: { lines: [...lines, line], ...(demo ? { demo } : {}) } } }) };
  }
  if (input.type === 'show') {
    const { who, item } = input;
    if (typeof who !== 'string' || typeof item !== 'string' || !item || !Object.hasOwn(show, who) || !holds(episode, run, item)) return reject('INVALID_ACTION', '보여 줄 수 없는 물건이야.');
    const lines = show[who]!, said = Object.hasOwn(lines, item) ? lines[item]! : lines[''];
    if (!said) return reject('INVALID_ACTION', '보여 줄 수 없는 물건이야.');
    const answer = typeof said === 'function' ? said(run) : said;
    return typeof answer === 'string' ? { run: learn(answer) } : { run, reply: [answer] };
  }
  const fact = find(input.station);
  if (input.type !== 'operate' || !fact || fact.kind === 'show' || known(fact.id) || !known(fact.needs) || !Array.isArray(input.moves) || input.moves.length > 40)
    return reject('INVALID_ACTION', '지금 할 수 없는 행동이에요.');
  if (Object.hasOwn(judge, fact.id)) {
    const reply = judge[fact.id]!(run, input.moves, reject);
    if (reply) return { run, reply };
  } else if (input.moves.length) return reject('INVALID_ACTION', '지금 할 수 없는 행동이에요.');
  return { run: learn(fact.id) };
}
