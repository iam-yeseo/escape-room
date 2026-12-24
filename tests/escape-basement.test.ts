import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { facts, fill, form, knows, stageOf, stages, type Fact, type Line } from '../shared/case';
import type { EscapeRun, Names } from '../shared/escape';
import { watchman } from '../src/escape/house/chief';
import { asides, backstage, beat, homes, lamps, level, looks, notes, opening, talks } from '../src/escape/house/ep02';
import { ground, type Point } from '../src/escape/house/walk';
import { shortestClear } from '../worker/escape-pace';
import { game } from './escape-player';

// The cast, and three other names whose final sounds call for the other particles.
const cast: Names = ['하린', '준호', '다온'], others: Names = ['지우', '서연', '미소'];
const answer = [2, 1, 1, 1];
const save = (known: string[]) => ({ seed: 0, known, tips: {} }) as unknown as EscapeRun;

describe('episode 2, on D1', () => {
  const { open, close, player } = game('102');
  beforeAll(open);
  afterAll(close);

  it('can be finished, and tells each secret only once it is earned', async () => {
    const p = player('parcel');
    expect((await p.send({ type: 'start' })).pages).toEqual({});
    await p.learn('ABCFG');
    expect((await p.read()).pages).toEqual({});
    expect((await p.send({ type: 'operate', station: 'I', moves: answer })).pages.I).toBeTruthy();
    expect((await p.show('si', 'form')).pages.J!.at(-1)!.text).toContain('딱 맞을');
    await p.learn('K');
    expect((await p.read()).pages.K!.some(l => l.text.includes('계란말이'))).toBe(true);
    await p.learn('LM');
    expect((await p.read()).pages.M!.filter(l => l.hold)).toHaveLength(3);
    await expect(p.learn('N')).rejects.toMatchObject({ code: 'TOO_FAST' });
    p.wait(shortestClear(102));
    const end = await p.send({ type: 'operate', station: 'N', moves: [] });
    expect(end.run).toMatchObject({ finished: expect.any(Number), hints: 0 });
    expect(end.best).toMatchObject({ rank: 1 });
    expect(Object.keys((await p.read()).pages)).toEqual(['I', 'J', 'K', 'M', 'N']);
  });

  it('accepts one form out of all of them, and gives a reason for refusing every other', async () => {
    const p = player('clerk');
    await p.send({ type: 'start' });
    await expect(p.send({ type: 'operate', station: 'I', moves: answer })).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.learn('ABCFG');
    const saved = p.run().revision, reasons = new Set<string>();
    const all = form.reduce<number[][]>((list, row) => list.flatMap(moves => row.choices.map((_, i) => [...moves, i])), [[]]);
    expect(all).toHaveLength(4 * 6 * 3 * 2);
    for (const moves of all) if (moves.join() !== answer.join()) {
      const { reply, run } = await p.send({ type: 'operate', station: 'I', moves });
      expect(reply?.[0]?.text, moves.join()).toBeTruthy();
      expect(run!.known).not.toContain('I');
      reasons.add(reply![0]!.text);
    }
    expect(reasons.size).toBe(3 + 5 + 2 + 1);
    expect(p.run().revision).toBe(saved);
    for (const moves of [[], [2, 1, 1], [2, 1, 1, 1, 0], [2, 1, 1, 9], [2, 1, 1, null], ['2', 1, 1, 1], [-1, 1, 1, 1]])
      await expect(p.send({ type: 'operate', station: 'I', moves }), JSON.stringify(moves)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.send({ type: 'operate', station: 'I', moves: answer });
    expect(p.run().known).toContain('I');
  });

  it('has a word from everyone about everything in the bag, and none about what is not', async () => {
    const p = player('shower');
    await p.send({ type: 'start' });
    for (const item of ['papers', 'blank', 'times', 'form', 'constructor', 'boots']) await expect(p.show('si', item), item).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await expect(p.show('goi', 'letter')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.learn('ABCFG');
    for (const who of ['si', 'min', 'ye']) for (const item of ['letter', 'papers', 'blank', 'times']) expect((await p.show(who, item)).reply).toHaveLength(1);
    expect((await p.show('han', 'letter')).pages.Q!.at(-1)!.text).toContain('서류에만요');
    expect((await p.show('han', 'letter')).reply).toHaveLength(1);
    await p.send({ type: 'operate', station: 'I', moves: answer });
    await expect(p.show('ye', 'blank')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    for (const who of ['han', 'min', 'ye']) expect((await p.show(who, 'form')).reply).toHaveLength(1);
    await p.show('si', 'form');
    for (const who of ['si', 'min', 'ye']) expect((await p.show(who, 'form')).reply).toHaveLength(1);
  });
});

describe('episode 2, without a server', () => {
  const list = facts[102];
  it('never leaves the player stuck, in any order', () => {
    for (let round = 0; round < 300; round++) {
      const done: string[] = [];
      while (!done.includes('N')) {
        const open: Fact[] = list.filter(f => !done.includes(f.id) && knows(save(done), f.needs));
        expect(open.length).toBeGreaterThan(0);
        done.push(open[Math.floor(Math.random() * open.length)]!.id);
        if (!done.includes('N')) expect(stages[102].some(s => !knows(save(done), s))).toBe(true);
      }
      for (const f of list) if (!f.extra) expect(done).toContain(f.id);
    }
    const done: string[] = [];
    while (!done.includes('N')) {
      const next = [...stageOf(102, save(done))].find(id => !done.includes(id))!;
      expect(knows(save(done), list.find(f => f.id === next)!.needs), next).toBe(true);
      done.push(next);
    }
    expect(new Set(list.map(f => f.id)).size).toBe(list.length);
    // Everything the screen can teach is something the server knows, and asks for the same things first.
    const taught = [...Object.values(looks).map(l => l.fact), ...Object.values(talks).flatMap(t => t.topics.flatMap(x => x.fact ?? []))];
    for (const id of taught) expect(list.some(f => f.id === id), id).toBe(true);
    for (const t of Object.values(talks).flatMap(x => x.topics)) if (t.fact) expect(t.needs ?? '').toBe(list.find(f => f.id === t.fact)!.needs);
    for (const { id } of notes) expect(list.some(f => f.id === id), id).toBe(true);
  });

  const before = ground(level.floor, Object.values(homes)), after = ground(level.floor, [homes.han, homes.si, homes.min, backstage]);
  it('lets the walker reach everything, and the chief walk his rounds', () => {
    for (const land of [before, after]) {
      for (const from of [level.start, level.returned]) {
        expect(land.free(...from)).toBe(true);
        for (const place of level.places) {
          const end = land.route(from, place.stand).at(-1)!;
          expect(Math.hypot(end[0] - place.stand[0], end[1] - place.stand[1]), place.id).toBeLessThan(2);
        }
      }
      for (const lamp of lamps) for (const point of beat.rounds[lamp]!) { expect(land.free(...point), lamp).toBe(true); expect(watchman(beat, [lamp]).lit(point)).toBe(lamp); }
      expect(land.free(...beat.home)).toBe(true);
    }
    for (const at of [...Object.values(homes), backstage]) expect(ground(level.floor).free(...at)).toBe(true);
  });

  const TICK = 1000 / 30, hidden: Point = [1110, 1040];
  it('sends the chief to the newest light, and leaves him standing in the dark', () => {
    for (const first of lamps) for (const second of lamps) if (first !== second) {
      const chief = watchman(beat, [first]);
      for (let t = 0; t < 15_000; t += TICK) chief.step(TICK, hidden, before);
      expect(chief.lit(chief.at)).toBe(first);
      chief.lights = [first, second];
      expect(chief.watches(second)).toBe(true);
      for (let t = 0; t < 12_000; t += TICK) chief.step(TICK, hidden, before);
      expect(chief.lit(chief.at), `${first} to ${second}`).toBe(second);
      expect(chief.watches(first)).toBe(false);
      chief.lights = [];
      const [x, y] = chief.at;
      for (let t = 0; t < 5_000; t += TICK) chief.step(TICK, hidden, before);
      expect(Math.hypot(chief.at[0] - x, chief.at[1] - y)).toBeLessThan(2);
    }
  });

  it('catches whoever stands in the light, never in the dark, and can be followed across', () => {
    const wait = (lights: string[], at: (chief: Point) => Point, ms: number) => {
      const chief = watchman(beat, lights);
      let polite = false;
      for (let t = 0; t < ms; t += TICK) { if (chief.step(TICK, at(chief.at), before).caught) return 'caught'; polite ||= chief.says === '실례합니다'; }
      return polite ? 'polite' : 'free';
    };
    expect(wait(['ring'], () => [400, 746], 40_000)).toBe('caught');
    expect(wait(['ring'], () => [475, 376], 40_000)).toBe('free'); // In the unlit doorway.
    expect(wait([], ([x, y]) => [x + 20, y], 20_000)).toBe('polite');
    const door: Point = [475, 376], machine: Point = [992, 850];
    const cross = (from: Point, to: Point, delay: number) => {
      const chief = watchman(beat, ['ring']), path = before.route(from, to), at: Point = [...from];
      for (let t = 0; t < delay; t += TICK) chief.step(TICK, from, before);
      while (path.length) {
        for (let reach = 205 * TICK / 1000; reach > 0 && path.length;) {
          const [x, y] = path[0]!, d = Math.hypot(x - at[0], y - at[1]);
          if (d <= reach) { [at[0], at[1]] = path.shift()!; reach -= d; } else { at[0] += (x - at[0]) / d * reach; at[1] += (y - at[1]) / d * reach; reach = 0; }
        }
        if (chief.step(TICK, at, before).caught) return false;
      }
      return true;
    };
    const share = (from: Point, to: Point) => Array.from({ length: 60 }, (_, i) => cross(from, to, i * 500)).filter(Boolean).length / 60;
    expect(cross(door, machine, 0)).toBe(true); // Right behind him, the first time and after every capture.
    for (const [from, to] of [[door, machine], [machine, door]] as const) { const s = share(from, to); expect(s).toBeGreaterThan(.35); expect(s).toBeLessThan(1); }
  });

  it('reads well whatever the three are called', () => {
    const states = ['', 'A', 'AC', 'AB', 'ABCFGI', 'ABCFGIJ', 'ABCFGIJK', 'ABCFGIJKL', 'ABCFGIJKLM'].map(known => (ids: string) => [...ids].every(id => known.includes(id)));
    const lines = [opening, Object.values(looks).flatMap(l => [...l.lines, ...l.again]), Object.values(asides).flat(),
      Object.values(talks).flatMap(t => [...states.map(t.hello), ...t.topics.flatMap(x => x.lines)])].flat() as Line[];
    for (const names of [cast, others]) for (const text of [...lines.flatMap(l => [l.text, l.name ?? '']), ...notes.flatMap(n => [n.title, n.text]), ...form.flatMap(r => r.choices), ...level.places.map(p => p.name)])
      expect(fill(text, names)).not.toMatch(/[{}]/);
    expect(Object.keys(talks).sort()).toEqual(['han', 'min', 'si', 'ye']);
  });

  it('keeps every answer out of the files the browser downloads', async () => {
    const { outputFiles } = await build({ entryPoints: ['src/escape/EscapeGame.tsx'], bundle: true, write: false, format: 'esm', outdir: 'out', charset: 'utf8', loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' }, logLevel: 'silent' });
    const code = outputFiles.map(f => f.text).join('');
    expect(code).toContain('이웃이 정말 조용해요'); // the bundle really holds this episode
    for (const secret of ['곰 인형 한 점, 고인 자택', '나는 지금부터 곰 인형이다', '사람은 꼭 여기서', '소리 못 지르게', '비우는 중인데', '향도 맡아', '발송실 켜고 하역장 켜', '이름 한 번 썼다가', '내일도 계란말이로']) expect(code).not.toContain(secret);
  });
});
