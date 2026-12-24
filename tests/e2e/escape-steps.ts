import { expect, test, type Page } from '@playwright/test';
import type { EscapeState } from '../../shared/escape';
import { pack, stages } from '../../shared/case';
import type { Episode } from '../../shared/season';
import { wiring } from '../../worker/cases/101';
import { played } from '../escape-solutions';

/** What the browser tests share: getting in, reading on, and walking through episode 1. */
export const api = (episode: Episode) => '/api/escape?episode=' + episode;
export const firstApi = api(101), basementApi = api(102), clearingApi = api(103);
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
export const origin = () => new URL(test.info().project.use.baseURL!).origin;
export const state = async (page: Page, path: string) => (await page.request.get(path)).json() as Promise<EscapeState>;

export const talk = (page: Page) => page.locator('.hs-talk');
/** Read on until there is something to choose, or nothing left to read. */
export async function read(page: Page) {
  for (let i = 0; i < 80 && await talk(page).count() && !await page.locator('.hs-choices').count(); i++)
    await page.locator('.hs-foot:not(.hs-still) .hs-next').click({ timeout: 2_000 }).catch(() => {}); // Never the button that is there to be left alone.
}
export async function say(page: Page, text: string) { await page.locator('.hs-choices button', { hasText: text }).first().click(); await read(page); }
/** Anything on the map can be pressed from anywhere: the courier walks there first. */
export async function visit(page: Page, name: string) {
  const mark = page.locator(`.hs-mark[aria-label="${name}"]`);
  await expect(mark).toBeEnabled(); // Not while the map is still being fetched.
  await mark.evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible({ timeout: 15_000 });
  await read(page);
}

/** Go up to something: either it speaks, or a sheet opens. */
export async function go(page: Page, name: string) {
  const mark = page.locator(`.hs-mark[aria-label="${name}"]`).first();
  await expect(mark).toBeEnabled();
  await mark.evaluate(e => (e as HTMLElement).click());
  await expect(page.locator('.hs-talk, .eg-modal[open]').first()).toBeVisible({ timeout: 20_000 });
}
export async function ask(page: Page, text: string) {
  const choice = page.locator('.hs-choices button', { hasText: text });
  await choice.click();
  await expect(choice).toHaveCount(0); // A choice the server answers stays until it has.
  await read(page);
}

/** From the prologue to the map. */
export async function prologue(page: Page) {
  await expect(talk(page)).toBeVisible();
  await read(page);
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
}
/** A guest at the front page, with this name written in the guest book. */
export async function sign(page: Page, name: string) {
  await page.getByRole('button', { name: /^(빈소 들어가기|다시 도전)$/ }).click();
  await page.getByRole('textbox').fill(name);
  await button(page, '시작하기').click();
}

/** The first half: everything there is to ask, find and pay for. */
export async function investigate(page: Page, [si, min, ye]: readonly [string, string, string]) {
  for (const thing of ['현관문', '소파', '라디오', '벽시계']) await visit(page, thing);
  for (const who of [si, min, ye]) { await visit(page, who); await say(page, '누가 제일 먼저'); await say(page, '그만'); }
  await visit(page, min); await say(page, '상주가 되면'); await say(page, '그만');
  await visit(page, '방명록'); await say(page, '500원 내기');
  await visit(page, '신발장');
}
/** The second half: the lie, the wires, the clock and the run for the stairs. */
export async function escape(page: Page, si: string, seed: number) {
  await visit(page, si);
  await page.locator('.hs-choices button', { hasText: '물건 보여' }).click();
  await page.locator('.hs-things button', { hasText: '장화 사진' }).click();
  await expect(talk(page)).toContainText('11시 20분');
  await read(page); await say(page, '그만');

  await visit(page, '배전반');
  const box = (await page.locator('.hs-wires').boundingBox())!;
  const at = (cell: number) => [box.x + (cell % 5 + .5) * box.width / 5, box.y + (Math.floor(cell / 5) + .5) * box.height / 5] as const;
  for (const wire of wiring(seed)) {
    await page.mouse.move(...at(wire[0]!)); await page.mouse.down();
    for (const cell of wire.slice(1)) await page.mouse.move(...at(cell), { steps: 3 });
    await page.mouse.up();
  }
  await expect(talk(page)).toBeVisible(); await read(page);

  await visit(page, '벽시계');
  const set = button(page, '이 시각으로 맞추기');
  await set.click(); await expect(talk(page)).toBeVisible(); await read(page); // Midnight is not the answer.
  await expect(set).toBeVisible();
  for (let i = 0; i < 6; i++) await button(page, '시 앞으로').click();
  await set.click(); await expect(talk(page)).toBeVisible(); await read(page);
  await visit(page, '현관문');
  await visit(page, '지하 계단');
  await expect(page.getByRole('heading', { name: '발인 거부 성공!' })).toBeVisible();
}

/** The same steps as plain requests, for tests about something else. Returns the save as it then stands. */
export async function advance(page: Page, path: string, until: 'start' | 'chase' | 'end', name: string) {
  let { run } = await state(page, path);
  const send = async (action: object) => {
    const response = await page.request.post(path, { headers: { Origin: origin() }, data: { ...action, id: run?.id ?? null, revision: run?.revision ?? 0 } });
    expect(response.status()).toBe(200);
    run = (await response.json() as EscapeState).run;
  };
  const step = (station: string, moves: number[] = []) => send({ type: 'operate', station, moves });
  await send({ type: 'start', name });
  if (until === 'start') return run!;
  for (const id of 'AFCDEGHI') await step(id);
  await send({ type: 'show', who: 'si', item: 'boots' });
  await step('K', pack(wiring(run!.seed)));
  await step('L', [6, 0]); await step('M');
  if (until === 'end') await step('N');
  return run!;
}

/** Episodes 4 to 10: the main story up to and including one fact, as plain requests. */
export async function solve(page: Page, episode: Episode, until: string) {
  const path = api(episode), { answers, shown } = played.find(p => p.episode === episode)!;
  let { run } = await state(page, path);
  for (const id of stages[episode].join('')) {
    if (!run!.known.includes(id)) {
      const step = shown[id] ? { type: 'show', who: shown[id][0], item: shown[id][1] } : { type: 'operate', station: id, moves: answers[id] ?? [] };
      const response = await page.request.post(path, { headers: { Origin: origin() }, data: { ...step, id: run!.id, revision: run!.revision } });
      expect(response.status(), id).toBe(200);
      run = (await response.json() as EscapeState).run;
    }
    if (id === until) return run!;
  }
  throw Error('no fact ' + until);
}

/** No page may hold the name this site does not use (CLAUDE.md), in either spelling. It is put
 *  together from code points, so that this file does not hold it either. */
const unused = new RegExp([[0xC608, 0xAD7C], [0x79, 0x65, 0x67, 0x6F, 0x6F, 0x6D]]
  .map(points => String.fromCodePoint(...points)).join('|'), 'i');
export async function clean(page: Page) { expect(await page.content()).not.toMatch(unused); }

/** Where the walker's feet are, on the map's own scale. */
export const walker = (page: Page) => page.locator('.eg-courier').evaluate(node => {
  const hero = node.getBoundingClientRect(), world = node.parentElement!.getBoundingClientRect();
  return { x: (hero.x + hero.width / 2 - world.x) / world.width * 100, y: (hero.y + hero.height * .98 - world.y) / world.height * 100 };
});
