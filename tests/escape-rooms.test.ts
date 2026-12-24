import { describe, expect, it } from 'vitest';
import type { EscapeRun } from '../shared/escape';
import { party, pots, shops } from '../shared/puzzles/rest';
import { mayLeave, ride, dropped, crew, type Posts, type Storey } from '../shared/puzzles/office';
import { buttons, called, calls, queue, trail, type Spot } from '../shared/puzzles/queue';
import { asBuilt, door, glass, lift, niche, reach, sunny, SIZE } from '../shared/puzzles/showroom';
import { overlap, packed, papers, part, pushed, pushes, SLOTS, type Gaps } from '../shared/puzzles/stacks';
import { CALL_MS, clerk, keeper } from '../src/escape/house/chief';
import * as ep04 from '../src/escape/house/ep04';
import * as ep06 from '../src/escape/house/ep06';
import * as ep07 from '../src/escape/house/ep07';
import * as ep08 from '../src/escape/house/ep08';
import * as ep10 from '../src/escape/house/ep10';
import { ground, type Ground, type Point } from '../src/escape/house/walk';
import type { Case } from '../worker/case';
import { four } from '../worker/cases/104';
import { five } from '../worker/cases/105';
import { six } from '../worker/cases/106';
import { seven } from '../worker/cases/107';
import { eight } from '../worker/cases/108';
import { nine } from '../worker/cases/109';
import { ten } from '../worker/cases/110';
import { after, played } from './escape-solutions';

const nothing = after(''), reaches = (land: Ground, from: Point, to: Point) => { const end = land.route(from, to).at(-1); return !!end && Math.hypot(end[0] - to[0], end[1] - to[1]) < 8; };
/** Every row of `count` numbers below `below`. */
const rows = (count: number, below: number): number[][] => count ? rows(count - 1, below).flatMap(row => Array.from({ length: below }, (_, i) => [...row, i])) : [[]];

it('has one answer to every question of the season, and words for every other', () => {
  const everything = { known: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ1'] } as unknown as EscapeRun;
  const right = (episode: Case, id: string, tries: number[][]) => tries.filter(moves => {
    const reply = episode.judge[id]!(everything, moves, (_, message) => { throw Error(id + moves + message); });
    if (reply) expect(reply.length > 0 && reply.every(l => !!l.text), id + moves).toBe(true);
    return !reply;
  });
  const orders = (count: number, below: number) => rows(count, below).filter(row => new Set(row).size === count);
  const answer = (episode: number, id: string) => played.find(p => p.episode === episode)!.answers[id]!;
  for (const [episode, number, id, tries] of [
    [four, 104, 'M', rows(1, 3)], [four, 104, 'Q', rows(1, 4)], [five, 105, 'E', rows(9, shops.length)], [five, 105, 'F', rows(1, 5)], [five, 105, 'I', orders(party.length, party.length)],
    [six, 106, 'I', orders(2, 12)], [six, 106, 'L', rows(3, 2)], [six, 106, 'K', orders(3, 12).flatMap(desks => orders(3, 3).map(who => desks.flatMap((d, i) => [d, who[i]!])))],
    [seven, 107, 'E', rows(4, 10)], [eight, 108, 'E', rows(1, 5)], ...['G', 'H', 'I', 'J'].map(id => [nine, 109, id, rows(1, 7)] as const),
    [ten, 110, 'E', rows(1, 4)], [ten, 110, 'F', rows(3, 3)], [ten, 110, 'J', orders(6, 6)],
  ] as const) expect(right(episode, id, tries as number[][]), number + id).toEqual([answer(number, id)]);
  // Pouring has many ways, and none is shorter than the one the last hint counts on.
  expect(pots).toEqual([8, 5, 3]);
});

describe('episode 4, the line', () => {
  it('leads to window 4 from every spot, whatever is lit', () => {
    const spots = Array.from({ length: queue.cols * queue.rows }, (_, i): Spot => [i % queue.cols, Math.floor(i / queue.cols)]);
    const key = (at: Spot, lit: string) => at.join() + lit, next = (at: Spot, lit: string) => spots.filter(to => trail(at, to, lit).length).flatMap(to => buttons.map((b): [Spot, string] => [to, b.id]));
    const from = (start: [Spot, string]) => { const seen = new Map([[key(...start), start]]); for (const [at, lit] of seen.values()) for (const state of next(at, lit)) seen.set(key(...state), state); return seen; };
    const open = from([queue.enter, 'a']);
    expect(trail(queue.enter, queue.desk, 'a').length + trail(queue.enter, queue.desk, 'b').length + trail(queue.enter, queue.desk, 'c').length).toBe(0); // No single colour is enough.
    for (const state of open.values()) expect([...from(state).values()].some(([at]) => at.join() === queue.desk.join()), key(...state)).toBe(true);
  });
  it('is drawn on the floor exactly as it is counted', () => {
    for (const { id: lit } of buttons) {
      const land = ground(ep04.levelAt(after('I'), lit).floor, []);
      for (const from of [queue.enter, [2, 1], [5, 3]] as Spot[]) for (let y = 0; y < queue.rows; y++) for (let x = 0; x < queue.cols; x++)
        expect(reaches(land, ep04.spotAt(from), ep04.spotAt([x, y])), `${lit} ${from} ${x},${y}`).toBe(trail(from, [x, y], lit).length > 0);
    }
  });
  it('brings Goi to the window in four presses, and in no fewer', () => {
    const won = (presses: string[]) => calls(presses).join() === queue.desk.join();
    expect(won(['b', 'c', 'b', 'c'])).toBe(true);
    for (let count = 1; count < 4; count++) for (const presses of rows(count, 3)) expect(won(presses.map(i => buttons[i]!.id))).toBe(false);
    expect(called(queue.desk, 'a')).toEqual(queue.desk);
  });
});

describe('episode 6, Goi among the desks', () => {
  const land = ground(ep06.levelAt(nothing).floor, Object.values(ep06.cast(nothing)) as Point[]), STEP = 32;
  const run = (goi: ReturnType<typeof clerk>, hero: Point, ms: number, until: () => boolean = () => false) => { for (let t = 0; t < ms; t += STEP) { if (goi.step(STEP, hero, land).caught) return 'caught'; if (until()) return t; } return 'done'; };
  it('answers every telephone, and stays on the line for eleven seconds', () => {
    for (const desk of Object.keys(ep06.beat.desks)) {
      const goi = clerk(ep06.beat); goi.reset(); run(goi, [146, 744], 6_000);
      goi.ring(desk);
      expect(run(goi, [146, 744], 20_000, () => goi.talking), desk).toEqual(expect.any(Number));
      expect(Math.hypot(goi.at[0] - ep06.beat.desks[desk]![0], goi.at[1] - ep06.beat.desks[desk]![1]), desk).toBeLessThan(desk === '#' ? 45 : 5); // Somebody sits at that one.
      const talked = run(goi, [146, 744], CALL_MS * 2, () => !goi.talking) as number;
      expect(Math.abs(talked - CALL_MS), desk).toBeLessThan(100);
    }
  });
  it('never catches anyone in the lobby or in a side room he has not been led to, but sees who stands in his way', () => {
    for (const [name, at] of [['lobby', [146, 744]], ['pantry', [1360, 330]], ['exchange', [1323, 812]]] as [string, Point][]) { const goi = clerk(ep06.beat); goi.reset(); expect(run(goi, at, 90_000), name).toBe('done'); }
    const goi = clerk(ep06.beat); goi.reset();
    expect(run(goi, [634, 590], 90_000)).toBe('caught');
  });
});

describe('episode 7, the shelves', () => {
  type State = { aisle: number; at: number; gaps: Gaps };
  const key = ({ aisle, at, gaps }: State) => `${aisle}${at}:${gaps}`;
  const next = ({ aisle, at, gaps }: State): State[] => [
    ...pushes(aisle, at, gaps).map(([row, to]) => ({ aisle, at, gaps: pushed(gaps, row, to) })),
    ...[[aisle - 1, aisle - 1], [aisle, aisle + 1]].filter(([row, to]) => row! >= 0 && row! < 3 && to! >= 0 && part(aisle, gaps[row!]!) === at).map(([row, to]) => ({ aisle: to!, at: part(to!, gaps[row!]!), gaps })),
  ];
  const from = (start: State) => { const seen = new Map([[key(start), start]]); for (const state of seen.values()) for (const s of next(state)) if (!seen.has(key(s))) seen.set(key(s), s); return seen; };
  const start: State = { aisle: 0, at: 0, gaps: packed }, open = from(start);
  const doors = { vault: [3, 0], reading: [2, part(2, 0)], papers: [1, part(1, SLOTS - 1)], lift: [0, 0] } as const;
  it('can always be pushed open again, and never opens by itself', () => {
    // Backwards from each door: who can still get there.
    const back = new Map<string, string[]>();
    for (const state of open.values()) for (const s of next(state)) back.set(key(s), [...back.get(key(s)) ?? [], key(state)]);
    for (const [name, [aisle, at]] of Object.entries(doors)) {
      const good = new Set([...open.values()].filter(s => s.aisle === aisle && s.at === at).map(key));
      for (const id of good) for (const before of back.get(id) ?? []) good.add(before);
      expect(good.size, name).toBe(open.size);
    }
    const still = new Map([[key(start), start]]);
    for (const state of still.values()) for (const s of next(state)) if (s.gaps.join() === packed.join()) still.set(key(s), s);
    for (const name of ['reading', 'papers'] as const) expect([...still.values()].some(s => s.aisle === doors[name][0] && s.at === doors[name][1]), name).toBe(false);
  });
  it('lets the walker push exactly what the plan says, from every aisle', () => {
    const states = [...open.values()], y = [890, 668, 456, 268], goals = { safe: 'vault', books: 'reading', cabinet: 'papers' } as const;
    for (let i = 0; i < states.length; i += Math.ceil(states.length / 60)) {
      const { aisle, at, gaps } = states[i]!, level = ep07.levelAt(nothing, gaps), land = ground(level.floor, Object.values(ep07.cast(nothing)) as Point[]);
      const slot = Array.from({ length: SLOTS }, (_, s) => s).find(s => part(aisle, s) === at)!, feet: Point = [412 + slot * 118 + 59, y[aisle]!];
      const within = (state: State) => { const seen = new Map([[key(state), state]]); for (const s of seen.values()) for (const to of next(s)) if (to.gaps.join() === gaps.join() && !seen.has(key(to))) seen.set(key(to), to); return [...seen.values()]; };
      const here = within(states[i]!);
      expect(land.free(...feet), key(states[i]!)).toBe(true);
      const real = level.places.filter(p => p.id.startsWith('push') && [p.stand, p.also!].some(to => reaches(land, feet, to))).map(p => `${p.id[4]}${p.sign}`).sort();
      const plan = [...new Set(here.flatMap(s => pushes(s.aisle, s.at, gaps)).map(([row, to]) => `${row}${to < gaps[row]! ? '→' : '←'}`))].sort();
      expect(real, key(states[i]!)).toEqual(plan);
      for (const [thing, room] of Object.entries(goals)) expect(reaches(land, feet, level.places.find(p => p.id === thing)!.stand), key(states[i]!) + thing).toBe(here.some(s => s.aisle === doors[room][0] && s.at === doors[room][1]));
    }
  });
  it('shows which signatures a machine made', () => {
    const best = (a: number, b: number) => Math.max(...Array.from({ length: 81 }, (_, i) => overlap(papers[a]!, papers[b]!, i - 40)));
    const made = papers.map((_, i) => i >= 4);
    for (let a = 0; a < papers.length; a++) for (let b = a + 1; b < papers.length; b++) if (made[a] && made[b]) expect(best(a, b)).toBe(100); else expect(best(a, b), `${a}${b}`).toBeLessThan(90);
  });
});

describe('episode 8, the showroom', () => {
  const middle = ([c, r]: readonly [number, number]): Point => [(ep08.gx[c]! + ep08.gx[c + 1]!) / 2, (ep08.gy[r]! + ep08.gy[r + 1]!) / 2];
  const toNiche = [0, 1, 1, 0, 1, 0], toLift = [0, 0, 0, 0, 1, 0];
  it('opens on the floor what it opens in the model', () => {
    for (const walls of rows(6, 2)) {
      const land = ground(ep08.levelAt(nothing, walls).floor, []), open = reach(walls, door);
      for (const cell of [niche, lift, [0, 0], [2, 2], [3, 3]] as const) expect(reaches(land, [446, 800], middle(cell)), walls.join('') + cell).toBe(open.has(cell.join()));
    }
    expect(reach(asBuilt, door).has(niche.join()) || reach(asBuilt, door).has(lift.join())).toBe(false);
    expect(reach(toNiche, door).has(niche.join())).toBe(true);
  });
  it('never opens the niche, the light and the lift all at once', () => {
    const answers = rows(6, 2).filter(walls => sunny(walls, 1) && reach(walls, door).has(lift.join()));
    expect(answers).toContainEqual(toLift);
    expect(sunny(toLift, 0)).toBe(false);
    expect(reach(toLift, door).has(glass.join())).toBe(true); // The mirror can be walked to.
    expect(reach(toLift, door).has(niche.join())).toBe(false); // And Goi cannot follow.
    expect(SIZE).toBe(5);
  });
  it('keeps Goi with his flowers until somebody he can walk to comes in', () => {
    const goi = keeper(ep08.shrine, ep08.showroom), STEP = 32;
    const run = (walls: number[], hero: Point, ms: number) => { const land = ground(ep08.levelAt(nothing, walls).floor, []); for (let t = 0; t < ms; t += STEP) if (goi.step(STEP, hero, land).caught) return true; return false; };
    const home = () => Math.hypot(goi.at[0] - ep08.shrine[0], goi.at[1] - ep08.shrine[1]);
    expect(run(toNiche, [446, 800], 10_000)).toBe(false); expect(home()).toBeLessThan(1); // In the office.
    expect(run(toLift, middle(lift), 20_000)).toBe(false); expect(home()).toBeLessThan(1); // Behind a wall.
    expect(run(toNiche, [832, 900], 60_000)).toBe(true);
    goi.reset(); expect(home()).toBe(0);
    run(toNiche, [832, 900], 5_000); expect(home()).toBeGreaterThan(100);
    expect(run(toNiche, [446, 800], 20_000)).toBe(false); expect(home()).toBeLessThan(7); // He goes back.
  });
});

it('episode 9: everybody can always be brought to the right floor, one at a time', () => {
  const key = (p: Posts) => crew.map(id => p[id]).join(''), floors: Storey[] = [1, 2, 3];
  const next = (p: Posts) => crew.flatMap(id => floors.map(to => ride(p, id, to)));
  const from = (start: Posts) => { const seen = new Map([[key(start), start]]); for (const p of seen.values()) for (const q of next(p)) if (!seen.has(key(q))) seen.set(key(q), q); return seen; };
  const open = from(dropped);
  for (const p of open.values()) {
    const on = [...from(p).values()];
    for (const [id, floor] of [['si', 1], ['min', 2], ['ye', 3], ['moru', 2], ['moru', 3]] as const) expect(on.some(q => q[id] === floor), key(p) + id).toBe(true);
    for (const id of crew) if (!mayLeave(p, id)) for (const to of floors) expect(ride(p, id, to)).toBe(p); // Nobody leaves a floor dark.
  }
});

it('episode 10: Goi always excuses himself to somewhere he can be followed to', () => {
  for (const { at, stand, room } of ep10.retreats) {
    const level = ep10.levelAt(after('AI'), 0), land = ground(level.floor, []);
    expect(land.free(...at), room).toBe(true);
    expect(reaches(land, level.start, stand), room).toBe(true);
    expect(level.rooms.some(r => r.id === room)).toBe(true);
  }
  expect(new Set(ep10.retreats.map(r => r.room)).size).toBe(ep10.retreats.length);
});
