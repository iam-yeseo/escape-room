import { expect, test, type Page } from '@playwright/test';
import { basementApi, button, clean, prologue, read, say, state, talk } from './escape-steps';

// Episode 2: lights, a chief who follows them, a form to fill in, and a scene won by touching nothing.
test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test.setTimeout(120_000);

/** Go somewhere past the chief: whoever is caught sets out again, a little later each time. */
async function sneak(page: Page, name: string, nth = 0) {
  for (let i = 0; i < 12; i++) {
    const mark = page.locator(`.hs-mark[aria-label="${name}"]`).nth(nth);
    await expect(mark).toBeEnabled();
    await mark.evaluate(e => (e as HTMLElement).click());
    const open = page.locator('.hs-talk, .eg-modal[open]');
    await expect(open).toBeVisible({ timeout: 20_000 });
    const text = await talk(page).count() ? await page.locator('.hs-line').textContent() : '';
    const caught = text!.includes('어머, 찾았네요');
    if (!caught && !text!.includes('유리 정원 건너편에서')) return;
    await read(page);
    if (caught) await page.waitForTimeout(700 * (i + 1));
  }
  throw new Error('never reached ' + name);
}
/** A choice the server answers: the old choices stay until it has. */
async function ask(page: Page, text: string) {
  await page.locator('.hs-choices button', { hasText: text }).click();
  await expect(page.locator('.hs-choices')).toHaveCount(0);
  await read(page);
}
const room = (page: Page, name: string, on: boolean) => page.locator('.hs-lamps').getByRole('button', { name: `${name} 불 ${on ? '켜기' : '끄기'}` });
/** Exactly these lights, in this order. */
async function light(page: Page, ...rooms: string[]) {
  const lit = page.locator('.hs-lamps button[aria-pressed=true]');
  while (await lit.count()) await lit.first().tap();
  for (const name of rooms) await room(page, name, true).tap();
}
const fillIn = async (page: Page, ...words: string[]) => { for (const word of words) await page.locator('.hs-slip').getByRole('button', { name: word, exact: true }).tap(); };

test('a guest gets out as a parcel, with the lights, the form and the art of doing nothing', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status()); });
  const known = async () => (await state(page, basementApi)).run!.known;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.eg-shelf').getByRole('button', { name: /^EP.02 안치실에서는 조용히/ }).tap();
  await button(page, '지하로 내려가기').tap();
  await page.getByRole('textbox').fill('곰인형');
  await button(page, '시작하기').tap();
  await prologue(page);

  await sneak(page, '오한기'); await read(page);
  await say(page, '나가는 길'); await say(page, '세 번이나'); await say(page, '그만');
  await sneak(page, '벽 전화'); await expect(talk(page)).toBeVisible(); await read(page); // Nobody at the breakers yet.
  await sneak(page, '배전반'); await read(page);

  // Two lights at a time, and the choice survives a reload.
  await light(page, '발송실', '하역장');
  await room(page, '안치실', true).tap();
  await expect(page.locator('.hs-status')).toContainText('세 개째는 안 돼');
  await expect(room(page, '안치실', true)).toHaveAttribute('aria-pressed', 'false');
  await button(page, '다 됐어').tap();
  await expect.poll(known).toEqual(expect.arrayContaining(['A', 'B', 'C']));
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(page.locator('.eg-loading')).toHaveCount(0);

  await sneak(page, '반출증 용지'); await read(page);
  await sneak(page, '트럭 시간표'); await read(page);
  await sneak(page, '접수 저울'); await read(page);
  const scale = button(page, '저울에 올리기');
  await expect(scale).toBeDisabled();
  await fillIn(page, '배달부', '오한기', '고인 자택', '착불');
  await scale.tap();
  await expect(talk(page)).toContainText('반려합니다'); await read(page);
  // What was written stays, apart from what is changed.
  await fillIn(page, '곰 인형', '하린');
  await scale.tap();
  await expect(talk(page)).toBeVisible(); await read(page);
  expect(await known()).toContain('I');

  // The signature needs light in the cold room, and the chief somewhere else.
  await sneak(page, '하린'); await read(page); await say(page, '여기 서명');
  expect(await known()).not.toContain('J');
  await say(page, '그만');
  await sneak(page, '벽 전화'); await expect(page.getByRole('dialog', { name: '벽 전화' })).toBeVisible();
  await light(page, '안치실', '하역장'); await button(page, '전화 끊기').tap();
  await sneak(page, '하린'); await read(page); await ask(page, '여기 서명');
  await say(page, '뒤에 숨기'); await ask(page, '18호 서랍에 숨기');
  expect(await known()).toEqual(expect.arrayContaining(['J', 'K']));

  await sneak(page, '다온'); await read(page); await say(page, '곰 인형 연기'); await say(page, '그만');
  await sneak(page, '벽 전화', 3); await light(page, '발송실', '하역장'); await button(page, '전화 끊기').tap();
  await sneak(page, '컨베이어');
  const still = page.locator('.hs-still');
  const quietly = async () => { await expect(async () => { if (!await still.count()) await page.locator('.hs-foot:not(.hs-still) .hs-next').click({ timeout: 500 }).catch(() => {}); expect(await still.count()).toBe(1); }).toPass({ timeout: 15_000 }); };
  await quietly();
  await expect(talk(page)).toContainText('혹시, 사람이십니까?');
  await page.waitForTimeout(600); await still.getByRole('button').tap(); // An answer. Dolls do not give those.
  await expect(talk(page)).toContainText('대답하시는 곰');
  const seen: string[] = [];
  for (let i = 0; i < 3; i++) {
    await quietly();
    const line = (await page.locator('.hs-line').textContent())!;
    seen.push(line);
    await expect(page.locator('.hs-line')).not.toHaveText(line, { timeout: 6_000 }); // Left alone, it passes.
  }
  expect(new Set(seen).size).toBe(3);
  await expect(async () => { await page.locator('.hs-foot:not(.hs-still) .hs-next').click({ timeout: 500 }).catch(() => {}); await expect(page.getByRole('heading', { name: '반출 성공!' })).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 20_000 });

  const final = await state(page, basementApi);
  expect(final.top.filter(row => row.mine)).toMatchObject([{ name: '곰인형', hints: 0 }]);
  await clean(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await button(page, '첫 화면으로').tap();
  await expect(page.locator('.eg-shelf small')).toHaveText('완료');
  expect(errors).toEqual([]);
});

test('standing in the light gets the courier put back in the drawer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.eg-shelf').getByRole('button', { name: /^EP.02/ }).tap();
  await button(page, '지하로 내려가기').tap();
  await page.getByRole('textbox').fill('들킨손님');
  await button(page, '시작하기').tap();
  await prologue(page);
  const garden = page.locator('.hs-mark[aria-label="유리 정원"]'), line = page.locator('.hs-line');
  await garden.evaluate(e => (e as HTMLElement).click());
  await expect(line).toContainText('유리 정원 건너편', { timeout: 20_000 }); // The bow through the glass, at the door.
  await read(page);
  await garden.evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible({ timeout: 20_000 });
  if (!(await line.textContent())!.includes('어머, 찾았네요')) await read(page); // Reading in the middle of the lit corridor, then staying there.
  await expect(line).toContainText('어머, 찾았네요', { timeout: 45_000 });
  await read(page);
  await expect(page.locator('.eg-place')).toContainText('안치실');
  expect((await state(page, basementApi)).run!.finished).toBeNull();
});
