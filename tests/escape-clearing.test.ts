import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { borrowed, facts, fill, knows, missing, stageOf, stages, weighed, withName, type Fact, type Line } from '../shared/case';
import type { EscapeRun, Names } from '../shared/escape';
import { asides, cast, chat, levelAt, looks, notes, opening, photos, praise, rules, talks, traces, type Has } from '../src/escape/house/ep03';
import { ground } from '../src/escape/house/walk';
import { shortestClear } from '../worker/escape-pace';
import { game } from './escape-player';

// The three, and three other names whose final sounds call for the other particles.
const three: Names = ['하린', '준호', '다온'], others: Names = ['지우', '서연', '미소'];
const cheeks = ['key', 'duck', 'opener'].map(id => missing.findIndex(m => m.id === id));
const save = (known: string[]) => ({ seed: 0, known, tips: {} }) as unknown as EscapeRun;
const after = (known: string): Has => ids => [...ids].every(id => known.includes(id));

describe('episode 3, on D1', () => {
  const { open, close, player } = game('103');
  beforeAll(open);
  afterAll(close);

  it('can be finished, and tells each secret only once it is earned', async () => {
    const p = player('doll');
    expect((await p.send({ type: 'start' })).pages).toEqual({});
    await p.learn('ACDEFGHI');
    expect((await p.read()).pages).toEqual({});
    expect((await p.send({ type: 'operate', station: 'J', moves: [] })).pages.J!.some(l => l.text.includes('202'))).toBe(true);
    expect((await p.send({ type: 'operate', station: 'K', moves: cheeks })).pages.K).toBeTruthy();
    expect((await p.show('dam', 'warm')).pages.L!.some(l => l.text.includes('본인 거'))).toBe(true);
    await expect(p.learn('N')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.learn('M');
    await expect(p.learn('P')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.learn('NRP');
    for (const [i, station] of ['S', 'T', 'U'].entries()) expect((await p.send({ type: 'operate', station, moves: [i] })).pages[station]).toBeTruthy();
    await expect(p.learn('W')).rejects.toMatchObject({ code: 'TOO_FAST' });
    p.wait(shortestClear(103));
    const end = await p.send({ type: 'operate', station: 'W', moves: [] });
    expect(end.run).toMatchObject({ finished: expect.any(Number), hints: 0 });
    expect(end.best).toMatchObject({ rank: 1 });
    expect(Object.keys((await p.read()).pages).sort()).toEqual([...'JKLMNPRSTUW']);
  });

  it('finds one set of things in the cheeks, and has a reason against every other', async () => {
    const p = player('cheeks');
    await p.send({ type: 'start' });
    await expect(p.send({ type: 'operate', station: 'K', moves: cheeks })).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.learn('ACDEFGHIJ');
    const saved = p.run().revision, reasons = new Map<string, number[]>(), right: number[][] = [];
    for (let set = 1; set < 2 ** missing.length; set++) {
      const moves = missing.map((_, i) => i).filter(i => set & 1 << i), grams = moves.reduce((sum, i) => sum + missing[i]!.g, 0);
      if (grams === weighed.after - weighed.before) { right.push(moves); continue; }
      const { reply, run } = await p.send({ type: 'operate', station: 'K', moves });
      expect(run!.known).not.toContain('K');
      reasons.set(reply![0]!.text, [...reasons.get(reply![0]!.text) ?? [], grams]);
    }
    expect(right).toEqual([cheeks]);
    expect(reasons.size).toBe(3);
    expect(p.run().revision).toBe(saved);
    for (const moves of [[], [0, 0, 1], [0, 1, 9], [0, 1, null], ['0', 1, 2], [-1], [.5]])
      await expect(p.send({ type: 'operate', station: 'K', moves }), JSON.stringify(moves)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.send({ type: 'operate', station: 'K', moves: [...cheeks].reverse() }); // In any order.
    expect(p.run().known).toContain('K');
  });

  it('takes a complaint only from the owner, and turns every other into praise', async () => {
    const p = player('stars');
    await p.send({ type: 'start' });
    await p.learn('ACDEFGHIJ'); await p.send({ type: 'operate', station: 'K', moves: cheeks }); await p.show('dam', 'warm'); await p.learn('MNRP');
    const praised = new Set<string>();
    for (const [i, station] of ['S', 'T', 'U'].entries()) {
      for (const moves of [[], [i, i], [9], [-1], [null], ['0']]) await expect(p.send({ type: 'operate', station, moves }), station + JSON.stringify(moves)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
      for (let item = i + 1; item < borrowed.length; item++) {
        const { reply, run } = await p.send({ type: 'operate', station, moves: [item] });
        expect(reply?.[0]?.who).toBe(praise[i]!.who);
        expect(run!.known).not.toContain(station);
        praised.add(reply![0]!.text);
      }
      for (let item = 0; item < i; item++) await expect(p.send({ type: 'operate', station, moves: [item] })).rejects.toMatchObject({ code: 'INVALID_ACTION' });
      await p.send({ type: 'operate', station, moves: [i] });
    }
    expect(praised.size).toBe(4 + 3 + 2);
    expect(p.run().known).toEqual(expect.arrayContaining(['S', 'T', 'U']));
  });

  it('has a word from everyone about everything in the bag, and none about what is not', async () => {
    const p = player('bag');
    await p.send({ type: 'start' });
    const everyone = ['dam', 'si', 'min', 'ye'];
    for (const item of ['snaps', 'list', 'key', 'wallet', 'papers', 'constructor']) await expect(p.show('si', item), item).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await expect(p.show('han', 'letter')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    expect((await p.show('dam', 'warm')).reply).toHaveLength(1); // Too early to be a swap.
    expect(p.run().known).not.toContain('L');
    expect((await p.show('dam', 'letter')).pages['1']!.at(-1)!.text).toContain('배송 중');
    await p.learn('ACDEFGHIJ');
    for (const who of everyone) for (const item of ['letter', 'warm', 'snaps', 'list']) expect((await p.show(who, item)).reply, who + item).toHaveLength(1);
    await p.send({ type: 'operate', station: 'K', moves: cheeks });
    await expect(p.show('si', 'snaps')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    await p.show('dam', 'warm');
    await expect(p.show('dam', 'warm')).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    for (const who of everyone) expect((await p.show(who, 'key')).reply).toHaveLength(1);
    await p.learn('MNRP');
    for (const who of everyone) expect((await p.show(who, 'wallet')).reply).toHaveLength(1);
  });

  it('gives three hints at every stage', async () => {
    const p = player('lost');
    await p.send({ type: 'start' });
    const seen = new Set<string>();
    for (const stage of stages[103]) {
      for (let i = 0; i < 3; i++) await p.send({ type: 'advice', station: 'next' });
      const tips = p.run().tips['next:' + stage]!.lines;
      expect(tips, stage).toHaveLength(3);
      for (const tip of tips) { seen.add(tip); for (const c of [three, others]) expect(fill(tip, c)).not.toMatch(/[{}]/); }
      if (stage === 'K') await p.send({ type: 'operate', station: 'K', moves: cheeks });
      else if (stage === 'L') await p.show('dam', 'warm');
      else if ('STU'.includes(stage)) await p.send({ type: 'operate', station: stage, moves: ['STU'.indexOf(stage)] });
      else if (stage !== 'W') await p.learn(stage);
    }
    expect(seen.size).toBe(stages[103].length * 3);
  });
});

describe('episode 3, without a server', () => {
  const list = facts[103];
  it('never leaves the player stuck, in any order', () => {
    for (let round = 0; round < 300; round++) {
      const done: string[] = [];
      while (!done.includes('W')) {
        const open: Fact[] = list.filter(f => !done.includes(f.id) && knows(save(done), f.needs));
        expect(open.length).toBeGreaterThan(0);
        done.push(open[Math.floor(Math.random() * open.length)]!.id);
        if (!done.includes('W')) expect(stages[103].some(s => !knows(save(done), s))).toBe(true);
      }
      for (const f of list) if (!f.extra) expect(done, f.id).toContain(f.id);
    }
    const done: string[] = [];
    while (!done.includes('W')) {
      const next = [...stageOf(103, save(done))].find(id => !done.includes(id))!;
      expect(knows(save(done), list.find(f => f.id === next)!.needs), next).toBe(true);
      done.push(next);
    }
    expect(new Set(list.map(f => f.id)).size).toBe(list.length);
    const things = photos.flatMap(p => p.things);
    const taught = [...Object.values(looks).map(l => l.fact), ...photos.map(p => p.fact), ...things.flatMap(t => t.fact ?? []), ...Object.values(talks).flatMap(t => t.topics.flatMap(x => x.fact ?? []))];
    for (const id of taught) expect(list.some(f => f.id === id), id).toBe(true);
    for (const t of Object.values(talks).flatMap(x => x.topics)) if (t.fact) expect(t.needs ?? '', t.id).toBe(list.find(f => f.id === t.fact)!.needs);
    for (const { id } of notes) expect(list.some(f => f.id === id), id).toBe(true);
    // Five things are gone, over the four photos, and each can be pressed without pressing its neighbour.
    expect(things.filter(t => t.gone)).toHaveLength(missing.length);
    for (const { things } of photos) for (const a of things) {
      const [x1, y1, x2, y2] = a.at;
      expect(x1 >= 0 && y1 >= 0 && x2 <= 800 && y2 <= 600 && x2 - x1 >= 80 && y2 - y1 >= 74, a.name).toBe(true);
      for (const b of things) if (a !== b) expect(x1 < b.at[2] && b.at[0] < x2 && y1 < b.at[3] && b.at[1] < y2, a.name + ' / ' + b.name).toBe(false);
    }
  });

  it('lets the walker reach everything that is open, at every stage of the clearing', () => {
    const attic = ['wall', 'size', 'memo', 'wallet', 'cushions'], front = ['mail', 'big', 'steps'];
    for (const known of ['', 'A', 'ACDEFGHIJ', 'ACDEFGHIJK', 'ACDEFGHIJKL', 'ACDEFGHIJKLM', 'ACDEFGHIJKLMNRP', 'ACDEFGHIJKLMNRPST', 'ACDEFGHIJKLMNRPSTU']) {
      const has = after(known), level = levelAt(has), land = ground(level.floor, Object.values(cast(has)));
      expect(new Set(level.places.map(p => p.id)).size).toBe(level.places.length);
      expect(new Set(level.places.map(p => p.name)).size).toBe(level.places.length);
      expect(land.free(...level.start) && land.free(...level.returned), known).toBe(true);
      for (const place of level.places) {
        const shut = attic.includes(place.id) && !has('M') || front.includes(place.id) && !has('U');
        const end = land.route(level.start, place.stand).at(-1);
        const reached = !!end && Math.hypot(end[0] - place.stand[0], end[1] - place.stand[1]) < 2;
        expect(reached, `${known || 'start'}: ${place.id}`).toBe(!shut);
        expect(level.rooms.some(r => r.id === place.room)).toBe(true);
      }
      for (const [who, at] of Object.entries(cast(has))) expect(level.places.find(p => p.who === who), who + at).toBeTruthy();
    }
    expect(levelAt(after('ACDEFGHIJKLMNRPSTU')).places.some(p => p.who === 'dam')).toBe(false);
  });

  it('says something about every single thing on the map', () => {
    const special = ['drawer', 'sink', 'basin', 'night', 'monitor', 'hatch', 'wall', 'size', 'memo', 'wallet'];
    for (const known of ['', 'JKL', 'JKLMPU']) for (const { id, who } of levelAt(after(known)).places)
      expect(!!who || special.includes(id) || id in looks || (asides as Record<string, unknown>)[id] !== undefined, id).toBe(true);
    expect(traces).toHaveLength(borrowed.length);
    expect(chat(after(''))).toHaveLength(3);
    expect(chat(after('JKLP')).filter(c => c.who === '고이모심').map(c => c.text.slice(0, 2))).toEqual(['곰 ', '출발', '신호', '골목', '현관']);
  });

  it('reads well whatever the three are called', () => {
    const states = ['', 'A', 'AK', 'AKL', 'AKLP', 'AKLPU'].map(after);
    const lines = [opening, Object.values(looks).flatMap(l => [...l.lines, ...l.again]), Object.values(asides).flat(),
      Object.values(talks).flatMap(t => [...states.map(t.hello), ...t.topics.flatMap(x => x.lines)])].flat() as Line[];
    for (const c of [three, others]) for (const text of [...lines.flatMap(l => [l.text, l.name ?? '']), ...notes.flatMap(n => [n.title, n.text]), ...rules.map(r => r[0]), ...praise.map(p => p.text), ...levelAt(after('')).places.map(p => p.name)])
      expect(fill(text, c)).not.toMatch(/[{}]/);
    expect(Object.keys(talks).sort()).toEqual(['dam', 'min', 'si', 'ye']);
    expect([withName('다담아 반장'), withName('미소'), withName('서연')]).toEqual(['다담아 반장이랑', '미소랑', '서연이랑']);
  });

  it('keeps every answer out of the files the browser downloads', async () => {
    const { outputFiles } = await build({ entryPoints: ['src/escape/EscapeGame.tsx'], bundle: true, write: false, format: 'esm', outdir: 'out', charset: 'utf8', loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' }, logLevel: 'silent' });
    const code = outputFiles.map(f => f.text).join('');
    expect(code).toContain('추억까지 깔끔하게'); // the bundle really holds this episode
    for (const secret of ['분실 방지예요', '사후에 받으신 건', '발소리가 셋이던데요', '맞긴 다 맞네', '그날 다른 약속 없음', '칭찬을 많이 하자', '그거 내 우산인데', '반품 운임 2천 원', '통풍이 잘되겠다', '82그램']) expect(code.includes(secret), secret).toBe(false);
  });
});
