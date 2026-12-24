import { expect, test, type Page } from '@playwright/test';
import { ask, button, clean, clearingApi, go, prologue, read, state, talk } from './escape-steps';

// Episode 3: a house sold room by room, photos to compare, two full cheeks, and one star for oneself.
test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test.setTimeout(180_000);

const visit = async (page: Page, name: string) => { await go(page, name); await read(page); };
const press = (page: Page, sheet: string, ...names: string[]) => (async () => { for (const name of names) await page.locator(sheet).getByRole('button', { name }).tap(); })();

test('a guest is sold, praised, and sent back with one star', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status()); });
  const known = async () => (await state(page, clearingApi)).run!.known;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.eg-shelf').getByRole('button', { name: /^EP.03 유품 정리 중입니다/ }).tap();
  await button(page, '상자 열기').tap();
  await page.getByRole('textbox').fill('곰인형');
  await button(page, '시작하기').tap();
  await prologue(page);

  await visit(page, '싱크대'); await expect(talk(page)).toHaveCount(0); // Nothing to compare with yet.
  await visit(page, '다담아 반장'); await ask(page, '여기 제 집인데요'); await ask(page, '그만');
  const photos: [string, string[], string[]][] = [['거실 서랍장', ['액자'], ['벽 고리']], ['싱크대', ['컵 세 개'], ['벽의 병따개']], ['세면대', ['칫솔'], ['고무 오리', '분홍 접시']], ['머리맡 탁자', [], ['알람 시계']]];
  for (const [place, same, gone] of photos) {
    await go(page, place);
    await press(page, '.hs-photos', ...same, ...gone);
    await expect(page.locator('.hs-photos i')).toHaveCount(gone.length);
    await button(page, '다 찾았다').tap();
    await read(page);
  }
  await expect.poll(known).toEqual(expect.arrayContaining([...'ACDEF23']));
  await visit(page, '출근부');
  await visit(page, '체중계');
  await visit(page, '하린'); await ask(page, '그만');
  await visit(page, '준호'); await ask(page, '감정표 좀'); await ask(page, '그만');
  await visit(page, '다온'); await ask(page, '체중계 시연');
  expect(await known()).toContain('J');
  await expect(page.locator('.hs-mark[aria-label="욕조"]')).toHaveCount(0);

  // The rooms that are gone stay gone after a reload.
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
  await visit(page, '욕조 자국');

  await visit(page, '다담아 반장'); await page.locator('.hs-choices button', { hasText: '맞혀 볼까요' }).tap();
  const cheeks = button(page, '이게 볼에 들었죠?');
  await expect(cheeks).toBeDisabled();
  await press(page, '.hs-guess', '다락 열쇠', '알람 시계');
  await cheeks.tap();
  await expect(talk(page)).toContainText('1그램 모자라요'); await read(page);
  await press(page, '.hs-guess', '알람 시계', '고무 오리', '병따개');
  await expect(page.locator('.hs-sum')).toContainText('82g');
  await cheeks.tap(); await expect(talk(page)).toBeVisible(); await read(page);
  expect(await known()).toContain('K');

  await visit(page, '다담아 반장'); await page.locator('.hs-choices button', { hasText: '물건 보여' }).tap();
  await page.locator('.hs-things button', { hasText: '손난로' }).tap();
  await expect(talk(page)).toBeVisible(); await read(page);
  expect(await known()).toContain('L');
  await visit(page, '다락문');
  await go(page, '벽의 사진'); await expect(talk(page)).toContainText('빼곡하다'); await read(page); // At the top of the stairs. Then on to the wall.
  await expect(talk(page)).toContainText('뒷모습', { timeout: 15_000 }); await read(page);
  await visit(page, '벽의 쪽지'); await visit(page, '파란 종이');
  await visit(page, '다락 탁자');

  const post = button(page, '별점 1점 달기');
  await expect(page.locator('.hs-price')).toContainText('60,000원');
  await press(page, '.hs-lent', '도서관 책'); await post.tap();
  await expect(talk(page)).toContainText('정독하는 곰'); await read(page);
  await expect(page.locator('.hs-price')).toContainText('120,000원');
  // Put away, the phone is still there on the stage.
  await button(page, '닫기').tap();
  await go(page, '판매 무대');
  for (const thing of ['하늘색 우산', '만두 찜기', '마이크']) { await press(page, '.hs-lent', thing); await post.tap(); await expect(talk(page)).toBeVisible(); await read(page); }
  expect(await known()).toEqual(expect.arrayContaining(['S', 'T', 'U']));
  await expect(page.locator('.hs-mark[aria-label="다담아 반장"]')).toHaveCount(0);

  await go(page, '돌계단');
  await expect(async () => { await page.locator('.hs-next').click({ timeout: 500 }).catch(() => {}); await expect(page.getByRole('heading', { name: '반품 성공!' })).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 20_000 });
  const final = await state(page, clearingApi);
  expect(final.top.filter(row => row.mine)).toMatchObject([{ name: '곰인형', hints: 0 }]);
  await clean(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await button(page, '첫 화면으로').tap();
  await expect(page.locator('.eg-shelf small')).toHaveText('완료');
  expect(errors).toEqual([]);
});

test('an episode is entered by its door, which a tap hurries along, and nobody speaks until it opens', async ({ page }) => {
  await page.goto('/');
  await page.locator('.eg-shelf').getByRole('button', { name: /^EP.03/ }).tap();
  await button(page, '상자 열기').tap();
  await page.getByRole('textbox').fill('문지기');
  // The door is worth a short wait on a slow connection.
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/escape/art/c3-gate.webp*', async route => { await held; await route.continue(); });
  await button(page, '시작하기').tap();
  const door = page.locator('.eg-door');
  await expect(door.getByRole('status')).toHaveText('01:10모루의 집');
  await expect(talk(page)).toHaveCount(0);
  await door.tap();
  release();
  await expect(talk(page)).toBeVisible();
  await expect(door).toHaveCount(0);
  await button(page, '이야기 건너뛰기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();

  // Coming back to a story already begun, only the lights go on.
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(door).toHaveCount(0);
  await expect(page.locator('.eg-veil')).toHaveCount(0);
});
