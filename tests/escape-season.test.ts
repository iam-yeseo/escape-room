import { existsSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { facts, fill, holds, knows, stageOf, stages, type Fact, type Line } from '../shared/case';
import type { EscapeRun, Names } from '../shared/escape';
import { ground } from '../src/escape/house/walk';
import type { Case } from '../worker/case';
import { four } from '../worker/cases/104';
import { five } from '../worker/cases/105';
import { six } from '../worker/cases/106';
import { seven } from '../worker/cases/107';
import { eight } from '../worker/cases/108';
import { nine } from '../worker/cases/109';
import { ten } from '../worker/cases/110';
import { shortestClear } from '../worker/escape-pace';
import { game } from './escape-player';
import { after, extras, items, moments, order, played } from './escape-solutions';

const casts: Names[] = [['지우', '서연', '미소'], ['하린', '준호', '다온']];
const cases: Partial<Record<number, Case>> = { 104: four, 105: five, 106: six, 107: seven, 108: eight, 109: nine, 110: ten };
const screen = (episode: number) => readFileSync(new URL(`../src/escape/house/Episode${episode - 100}.tsx`, import.meta.url), 'utf8');
const save = (known: string[]) => ({ seed: 0, known, tips: {} }) as unknown as EscapeRun;
const clean = (text: string, where: string) => { for (const cast of casts) expect(fill(text, cast), where).not.toMatch(/[{}]|undefined/); };

describe.each(played)('episode $episode, on D1', ({ episode, answers, shown }) => {
  const { open, close, player } = game(String(episode)), { show, guide, pages } = cases[episode]!;
  beforeAll(open);
  afterAll(close);

  it('can be finished with three hints at every stage, and everybody has a word about everything in the bag', async () => {
    const p = player('through' + episode), known = () => p.run().known, seen = new Set<string>();
    const solve = async (id: string) => {
      if (known().includes(id)) return;
      if (shown[id]) await p.show(...shown[id]); else await p.send({ type: 'operate', station: id, moves: answers[id] ?? [] });
      expect(known(), id).toContain(id);
      if (pages[id]) expect(p.run() && (await p.read()).pages[id]!.length, id).toBeGreaterThan(0);
    };
    const pass = async () => {
      for (const item of items(episode)) for (const who of Object.keys(show)) {
        if (!holds(episode, p.run(), item)) { await expect(p.show(who, item), who + item).rejects.toMatchObject({ code: 'INVALID_ACTION' }); continue; }
        const before = known().length, { reply } = await p.show(who, item);
        expect(reply?.length === 1 || known().length > before, `${who} ${item} at ${known().join('')}`).toBe(true);
        if (reply) clean(reply[0]!.text, who + item);
      }
      for (const [who, item] of [['nobody', 'letter'], ['constructor', 'letter'], ['si', 'constructor'], ['si', '']]) await expect(p.show(who!, item!)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
    };
    expect((await p.send({ type: 'start' })).pages).toEqual({});
    const last = order(episode).at(-1)!;
    for (const stage of stages[episode]) {
      await pass();
      if (stageOf(episode, p.run()) !== stage) continue; // Showing things has already led further.
      for (let i = 0; i < 3; i++) await p.send({ type: 'advice', station: 'next' });
      const tips = p.run().tips['next:' + stage]!.lines;
      expect(tips).toEqual(guide[stage]);
      for (const tip of tips) { seen.add(tip); clean(tip, stage); }
      if (stage !== last) for (const id of stage) await solve(id);
    }
    for (const id of extras(episode)) await solve(id);
    await expect(p.send({ type: 'operate', station: last, moves: answers[last] ?? [] })).rejects.toMatchObject({ code: 'TOO_FAST' });
    p.wait(shortestClear(episode));
    const end = await p.send({ type: 'operate', station: last, moves: answers[last] ?? [] });
    expect(end.run!.finished).toEqual(expect.any(Number));
    expect(Object.keys(end.pages).sort()).toEqual(Object.keys(pages).sort());
    expect(Object.keys(guide).sort()).toEqual([...stages[episode]].sort());
    expect(seen.size % 3).toBe(0);
  });

  it('takes no step before its time, no nonsense, and keeps every wrong answer free of charge', async () => {
    const p = player('early' + episode);
    await p.send({ type: 'start' });
    for (const id of order(episode)) {
      const fact = facts[episode].find(f => f.id === id)!;
      if (shown[id]) { await expect(p.send({ type: 'operate', station: id, moves: [] }), id).rejects.toMatchObject({ code: 'INVALID_ACTION' }); await p.show(...shown[id]); continue; }
      const later = facts[episode].find(f => !knows(p.run(), f.needs) && f.kind !== 'show');
      if (later) await expect(p.send({ type: 'operate', station: later.id, moves: answers[later.id] ?? [] }), later.id).rejects.toMatchObject({ code: 'INVALID_ACTION' });
      const revision = p.run().revision;
      if (answers[id]) for (const moves of [[-1], ['0'], [null], [.5], [99], Array(41).fill(0)]) await expect(p.send({ type: 'operate', station: id, moves }), id + JSON.stringify(moves)).rejects.toMatchObject({ code: 'INVALID_ACTION' });
      else await expect(p.send({ type: 'operate', station: id, moves: [0] }), id).rejects.toMatchObject({ code: 'INVALID_ACTION' });
      expect(p.run().revision).toBe(revision);
      if (id === order(episode).at(-1)) p.wait(shortestClear(episode));
      await p.send({ type: 'operate', station: id, moves: answers[id] ?? [] });
      expect(knows(p.run(), id) && knows(p.run(), fact.needs), id).toBe(true);
    }
    expect(p.run()).toMatchObject({ finished: expect.any(Number), hints: 0 });
  });
});

describe.each(played)('episode $episode, without a server', ({ episode, tale, opening, notes, shown, rooms, shut }) => {
  const list = facts[episode], source = screen(episode), { pages, show } = cases[episode]!;

  it('never leaves the player stuck, in any order', () => {
    const last = order(episode).at(-1)!;
    for (let round = 0; round < 200; round++) {
      const done: string[] = [];
      while (!done.includes(last)) {
        const open: Fact[] = list.filter(f => !done.includes(f.id) && knows(save(done), f.needs));
        expect(open.length).toBeGreaterThan(0);
        done.push(open[Math.floor(Math.random() * open.length)]!.id);
      }
      for (const f of list) if (!f.extra) expect(done, f.id).toContain(f.id);
    }
    const done: string[] = [];
    for (const id of order(episode)) { expect(knows(save(done), list.find(f => f.id === id)!.needs), id).toBe(true); done.push(id); }
    expect(new Set(list.map(f => f.id)).size).toBe(list.length);
    expect(done.length + extras(episode).length).toBe(list.length);
  });

  it('teaches only what exists, and asks no question before it makes sense', () => {
    /** Some people only turn up once enough is known. */
    const met = (who: string) => moments(episode).find(known => rooms(after(known)).every(({ level }) => level.places.some(p => p.who === who))) ?? '';
    const topics = Object.entries(tale.talks).flatMap(([who, t]) => t.topics.map(x => ({ ...x, met: met(who) })));
    for (const { fact, needs, id, lines, met } of topics) {
      if (!fact) { expect(lines, id).toBeTruthy(); continue; }
      const f = list.find(f => f.id === fact)!;
      expect(knows(save([...needs ?? '', ...met]), f.needs), id).toBe(true);
      expect(!!lines || !!pages[fact], id).toBe(true); // Said here, or kept by the server.
    }
    for (const [id, look] of Object.entries(tale.looks)) {
      const f = list.find(f => f.id === look.fact)!;
      expect(f, id).toBeTruthy();
      expect(!!look.lines || !!pages[look.fact], id).toBe(true);
      if (f.needs) expect(look.needs ? knows(save([...look.needs]), f.needs) : source.includes(`${id}:`), id).toBe(true);
      if (look.needs) expect(!!look.early || id in tale.asides || source.includes(`${id}: ()`), id).toBe(true);
    }
    for (const { id } of notes) expect(list.some(f => f.id === id), id).toBe(true);
    for (const who of Object.keys(tale.talks)) expect(show, who).toHaveProperty(who);
    for (const [who, item] of Object.values(shown)) expect(items(episode).includes(item) && who in show).toBe(true);
  });

  it('has words and pictures for everything its screen asks for', () => {
    const said = [...source.matchAll(/tale\.asides\.(\w+)/g), ...source.matchAll(/\bnote\('(\w+)'\)/g)].map(m => m[1]!);
    for (const id of said) expect(tale.asides[id], id).toBeTruthy();
    for (const [, id] of source.matchAll(/s\.look\('(\w+)'[,)]/g)) expect(tale.looks[id!], id).toBeTruthy();
    const bag = source.match(/const things: Thing\[\] = \[[\s\S]*?\n  \];/)![0];
    for (const item of items(episode)) expect(bag.includes(`'${item}'`), item).toBe(true);
    const lines = [opening, Object.values(tale.looks).flatMap(l => [l.lines ?? [], l.again ?? [], l.early ?? []].flat()), Object.values(tale.asides).flat(), Object.values(pages).flat(),
      Object.values(show).flatMap(v => Object.values(v).flatMap(l => typeof l === 'function' ? [] : [l])), moments(episode).flatMap(known => Object.values(tale.talks).flatMap(t => t.hello(after(known)))),
      Object.values(tale.talks).flatMap(t => t.topics.flatMap(x => x.lines ?? []))].flat() as Line[];
    const names = Object.values(tale.talks).flatMap(t => t.topics.map(x => x.ask));
    for (const text of [...lines.flatMap(l => [l.text, l.name ?? '']), ...names, ...notes.flatMap(n => [n.title, n.text])]) clean(text, text);
    const series = `c${episode - 100}-`, art = (pic: string) => /^c\d+-/.test(pic) ? pic : series + pic;
    const pictures = new Set([...lines.flatMap(l => l.pic ? [art(l.pic)] : []), ...Object.values(tale.looks).flatMap(l => l.pic ? [art(l.pic)] : []), ...[...source.matchAll(/'(c\d+-[\w-]*\w)'(?! \+)/g)].map(m => m[1]!)]);
    const drawn = (pic: string) => existsSync(new URL(`../public/escape/art/${pic}.webp`, import.meta.url));
    for (const pic of pictures) expect(drawn(pic) || drawn(pic + '1'), pic).toBe(true); // Faces are named without their number.
    expect(pictures.size).toBeGreaterThan(15);
  });

  it('lets the walker reach everything that is open, at every moment of the story', () => {
    for (const known of moments(episode)) {
      const has = after(known);
      for (const { level, people, from = level.start } of rooms(has)) {
        const land = ground(level.floor, people), where = known || 'start';
        expect(land.free(...level.start) && land.free(...level.returned) && land.free(...from), where).toBe(true);
        expect(new Set(level.places.map(p => p.id)).size, where).toBe(level.places.length);
        for (const { id, who, room, stand, also } of level.places) {
          expect(level.rooms.some(r => r.id === room), id + room).toBe(true);
          if (who && !(who in level.tall)) throw Error('no height for ' + who);
          expect(!!who || id in tale.looks || id in tale.asides || new RegExp(`\\b${id.replace(/\W/g, '\\$&')}:|push|'d'|lift\\d`).test(source), id).toBe(true);
          if (episode === 109 && Math.abs(stand[1] - from[1]) > 170) continue; // On another floor.
          const near = [stand, ...also ? [also] : []].some(to => { const end = land.route(from, to).at(-1); return !!end && Math.hypot(end[0] - to[0], end[1] - to[1]) < (who ? 60 : 16); }); // As close as one speaks from.
          expect(near, `${where}: ${id}`).toBe(!shut?.(id, has));
        }
      }
    }
  });
});

it('keeps every answer of the season out of the files the browser downloads', async () => {
  const { outputFiles } = await build({ entryPoints: ['src/escape/EscapeGame.tsx'], bundle: true, write: false, format: 'esm', outdir: 'out', charset: 'utf8', loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' }, logLevel: 'silent' });
  const code = outputFiles.map(f => f.text).join('');
  for (const { episode, opening } of played) {
    expect(code.includes(opening[0]!.text.split('"')[0]!), 'episode ' + episode).toBe(true); // The bundle really holds it.
    const { pages, guide, show } = cases[episode]!;
    const secrets = [...Object.values(pages).flat().map(l => l.text), ...Object.values(guide).flat(), ...Object.values(show).flatMap(v => Object.values(v).flatMap(l => typeof l === 'function' ? [] : [l.text]))];
    expect(secrets.filter(text => text.length > 14 && code.includes(text)), 'episode ' + episode).toEqual([]);
  }
}, 30_000);
