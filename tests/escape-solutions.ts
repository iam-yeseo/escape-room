import { exits, guards } from '../shared/puzzles/farewell';
import { pad } from '../shared/puzzles/line';
import { evidence } from '../shared/puzzles/office';
import { packed } from '../shared/puzzles/stacks';
import { asBuilt } from '../shared/puzzles/showroom';
import { dropped, type Posts } from '../shared/puzzles/office';
import { bags, facts, stages, type Guest } from '../shared/case';
import type { Episode } from '../shared/season';
import type { Has, Tale } from '../src/escape/house/story';
import type { Level } from '../src/escape/house/level';
import type { Point } from '../src/escape/house/walk';
import * as ep04 from '../src/escape/house/ep04';
import * as ep05 from '../src/escape/house/ep05';
import * as ep06 from '../src/escape/house/ep06';
import * as ep07 from '../src/escape/house/ep07';
import * as ep08 from '../src/escape/house/ep08';
import * as ep09 from '../src/escape/house/ep09';
import * as ep10 from '../src/escape/house/ep10';

/** Episodes 4 to 10 share one frame, so one set of tests plays them all. This is what differs. */
export interface Played {
  episode: Episode; tale: Tale; opening: typeof ep04.opening; notes: readonly { id: string; title: string; text: string }[];
  /** The answer to every fact that needs one. */
  answers: Record<string, number[]>;
  /** Facts proved by showing something to somebody. */
  shown: Record<string, [Guest, string]>;
  /** Every shape the floor can be in at this point, with whoever stands on it. */
  rooms: (has: Has) => { level: Level; people: Point[]; from?: Point }[];
  /** Things that are really out of reach at this point. */
  shut?: (id: string, has: Has) => boolean;
}
const colours = ['a', 'b', 'c'] as const;
const index = (list: readonly string[], ids: string[]) => ids.map(id => list.indexOf(id));
const all = (cast: Partial<Record<string, Point>>) => Object.values(cast) as Point[];
const together = (s: 1 | 2 | 3): Posts => ({ moru: s, si: s, min: s, ye: s });
export const played: Played[] = [
  { ...ep04, episode: 104, answers: { M: [2], Q: [3], R: [1, 2, 1, 2] }, shown: { 1: ['mun', 'letter'] },
    rooms: has => (has('K') ? [null] : colours).map(lit => {
      const { goi, ...others } = ep04.homes;
      return { level: ep04.levelAt(has, lit), people: has('R') || !has('Q') ? [...all(others), goi] : all(others) };
    }),
    shut: (id, has) => id === 'mun' /* behind the counter */ || id === 'w4' && !has('K') },
  { ...ep05, episode: 105, answers: { E: [0, 2, 1, 1, 0, 2, 2, 1, 0], F: [2], I: [2, 5, 4, 1, 3, 0], K: [1, 5, 6, 5, 1, 5, 6] }, shown: { 1: ['goi', 'letter'] },
    rooms: has => [{ level: ep05.levelAt(has), people: all(ep05.cast(has)) }] },
  { ...ep06, episode: 106, answers: { I: index(pad, ['*', '9']), K: [1, 0, 7, 1, 4, 2], L: [1, 0, 1] }, shown: { 1: ['han', 'letter'] },
    rooms: has => [{ level: ep06.levelAt(has), people: all(ep06.cast(has)) }] },
  { ...ep07, episode: 107, answers: { E: [0, 7, 1, 8] }, shown: { F: ['si', 'umbrella'], 1: ['bit', 'letter'] },
    rooms: has => [{ level: ep07.levelAt(has, packed), people: all(ep07.cast(has)) }],
    // The shelves as they stood on arrival. Which way they can be pushed is a test of its own.
    shut: (id, has) => ['books', 'desk'].includes(id) || !has('E') && ['cabinet', 'push1-3'].includes(id) },
  { ...ep08, episode: 108, answers: { E: [3], F: [0, 0, 0, 0, 1, 0, 1] }, shown: { 1: ['nam', 'letter'] },
    rooms: has => [{ level: ep08.levelAt(has, has('F') ? [0, 0, 0, 0, 1, 0] : asBuilt), people: all(ep08.cast(has)) }],
    shut: (id, has) => has('F') ? id === 'cheap' /* behind the wall that shuts Goi in */ : ['niche', 'mine', 'cheap', 'sun', 'mirror', 'lift'].includes(id) },
  { ...ep09, episode: 109, answers: Object.fromEntries(Object.entries({ G: 'C', H: 'E', I: 'B', J: 'D' }).map(([id, proof]) => [id, [evidence.findIndex(e => e.id === proof)]])), shown: { 1: ['goi', 'letter'] },
    rooms: has => has('F') ? [{ level: ep09.levelAt(has, together(3)), people: all(ep09.cast(has, together(3))), from: ep09.landing[3] }]
      : [dropped, ...([1, 2, 3] as const).map(together)].flatMap(at => ([1, 2, 3] as const).map(s => ({ level: ep09.levelAt(has, at), people: all(ep09.cast(has, at)), from: ep09.landing[s] }))) },
  { ...ep10, episode: 110, answers: { E: [2], F: [1, 2, 0], J: exits.map(e => guards.indexOf(({ front: 'ahn', lounge: 'nam', office: 'mun', stairs: 'han', kitchen: 'bit', shoes: 'dam' } as const)[e.id])), V: [0, 0] }, shown: { K: ['goi', 'letter'] },
    rooms: has => [0, 1, 2, 3].map(away => {
      // Nobody stands in the way here: the walker goes up to people themselves.
      const level = ep10.levelAt(has, away), cast = ep10.cast(has, away);
      return { level: { ...level, places: level.places.map(p => p.who ? { ...p, stand: [cast[p.who][0] - 34, cast[p.who][1]] as Point } : p) }, people: [] };
    }) },
];
/** The facts of the main story, in the order hints follow. */
export const order = (episode: Episode) => stages[episode].flatMap(ids => [...ids]);
export const extras = (episode: Episode) => facts[episode].filter(f => f.extra).map(f => f.id);
export const items = (episode: Episode) => Object.keys(bags[episode]);
export const after = (known: string): Has => ids => [...ids].every(id => known.includes(id));
/** Every moment of the main story: nothing known, then one fact more each time. */
export const moments = (episode: Episode) => ['', ...order(episode).map((_, i, list) => list.slice(0, i + 1).join(''))].slice(0, -1);
