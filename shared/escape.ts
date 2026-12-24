import type { Line } from './case';
import type { Episode } from './season';

/** What the browser and the server say to each other. Only the server names the cast and judges answers. */
export type Progress = Partial<Record<Episode, { active: boolean; best: number | null }>>;
export const HINT_MS = 30_000;
export type Names = [string, string, string];
export interface EscapeRun {
  id: string;
  revision: number;
  started: number;
  finished: number | null;
  name: string;
  hints: number;
  /** Chooses the puzzle layouts of this attempt. */
  seed: number;
  /** What has been found out so far: ids from `facts` in shared/case.ts. */
  known: string[];
  tips: Record<string, { lines: string[]; demo?: number[] }>;
}
export type EscapeAction =
  | { type: 'start'; name?: string }
  | { type: 'operate'; station: string; moves: number[] }
  | { type: 'advice'; station: string }
  | { type: 'show'; who: string; item: string };
export interface EscapeScore {
  name: string;
  ms: number;
  hints: number;
  mine: boolean;
}
export interface EscapeState {
  progress: Progress;
  now: number;
  names: Names;
  run: EscapeRun | null;
  top: EscapeScore[];
  best: { ms: number; rank: number } | null;
  /** Scenes this run has earned, by fact id. */
  pages: Record<string, Line[]>;
  /** What was said back to an action that changed nothing. */
  reply?: Line[];
}
export const elapsed = (run: EscapeRun, now: number) => Math.max(0, (run.finished ?? now) - run.started);
export const score = (run: EscapeRun, now: number) => elapsed(run, now) + run.hints * HINT_MS;
export function formatTime(ms: number) {
  const z = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return z(ms / 60000) + ':' + z(ms / 1000 % 60) + '.' + String(Math.floor(ms % 1000)).padStart(3, '0');
}
/** The clock shown while playing: whole seconds. Results and rankings use formatTime. */
export const formatClock = (ms: number) => formatTime(ms).split('.')[0]!;
export const guestName = /^[가-힣a-zA-Z0-9_]{1,12}$/;
