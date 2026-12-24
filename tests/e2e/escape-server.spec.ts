import { expect, test } from '@playwright/test';
import { HINT_MS } from '../../shared/escape';
import { chapters } from '../../shared/season';
import { advance, button, clean, escape, firstApi, investigate, prologue, say, sign, state, talk, visit } from './escape-steps';

// Episode 1 from the first page to the board, against the real server.
test.setTimeout(100_000);
const cast = ['하린', '준호', '다온'] as const;

test('a player goes on in a second tab, takes a place on the board, and the first tab catches up', async ({ page, context }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.eg-season-head')).toContainText('모루 씨, 사망하셨습니다');
  await expect(page.locator('.eg-shelf button')).toHaveCount(10);
  await expect(page.locator('.eg-shelf button').first()).toHaveAttribute('aria-label', /^EP.01 고인 오셨어요\?/);
  await expect(page.locator('.eg-shelf .eg-empty')).toHaveCount(0);
  await expect(page.locator('.eg-shelf button').last()).toHaveAttribute('aria-label', /^EP.10 발인/);
  // The episode last looked at is the one shown next time. A note that names no episode is not followed.
  const cover = (title: string) => page.getByRole('region', { name: title, exact: true });
  await page.locator('.eg-shelf button').nth(1).click();
  await expect(cover(chapters[1].title)).toBeVisible();
  await page.reload();
  await expect(cover(chapters[1].title)).toBeVisible();
  await page.evaluate(() => localStorage.setItem('escape.last', '10'));
  await page.reload();
  await expect(cover(chapters[0].title)).toBeVisible();

  await sign(page, '두탭손님');
  await prologue(page);
  await investigate(page, cast);
  await expect.poll(async () => (await state(page, firstApi)).run!.known.length).toBe(9);

  const other = await context.newPage();
  await other.setViewportSize({ width: 1280, height: 800 });
  await other.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  other.on('pageerror', e => errors.push(e.message));
  other.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status()); });
  await other.goto('/');
  await expect(other.locator('.eg-shelf small')).toHaveText('진행 중');
  await button(other, '이어하기').click();
  await escape(other, cast[0], (await state(other, firstApi)).run!.seed);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await button(other, '기록 복사').click();
  await expect(other.getByRole('status')).toHaveText('기록을 복사했어요.');
  expect(await other.evaluate(() => navigator.clipboard.readText())).toMatch(/^방탈출 · 고인 오셨어요\? \| \d\d:\d\d\.\d{3} \| 힌트 0회$/);
  await button(other, '랭킹 보기').click();
  await expect(other.getByRole('dialog').locator('.mine')).toContainText('두탭손님');
  await button(other, '닫기').click();
  await expect(other.locator('.eg-finale')).toContainText('안치실에서는 조용히');
  await button(other, '첫 화면으로').click();
  await expect(other.locator('.eg-shelf small')).toHaveText('완료');
  await expect(other.getByRole('button', { name: /^시간 랭킹/ })).toContainText('내 최고');
  expect((await state(other, firstApi)).best!.rank).toBeGreaterThan(0);
  expect(errors).toEqual([]);

  // The first tab still shows the game that has ended in the other: it says so, and recovers.
  await page.bringToFront(); // A tab behind another does not draw, so its courier would never arrive.
  await visit(page, cast[0]); await say(page, '물건 보여'); await page.locator('.hs-things button', { hasText: '장화 사진' }).click();
  await page.getByRole('alert').getByRole('button', { name: '다시 불러오기' }).click();
  await expect(page.getByRole('heading', { name: '발인 거부 성공!' })).toBeVisible();
  await button(page, '첫 화면으로').click();
  await expect(button(page, '다시 도전')).toBeEnabled();
  await other.close();
});

test('a player signs the book, pays once per hint, resumes and finishes on a phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const errors: string[] = [], paths = new Set<string>();
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status()); });
  page.on('request', req => { const url = new URL(req.url()); if (url.pathname.startsWith('/api/')) paths.add(url.pathname + url.search); });
  await page.goto('/');
  await expect(page).toHaveTitle('방탈출 · 모루 씨, 사망하셨습니다');
  await expect(page.locator('.eg .game-toolbar h1')).toHaveText('방탈출');
  await expect(page.getByRole('region', { name: '방탈출', exact: true })).toBeVisible();
  await clean(page);

  await button(page, '빈소 들어가기').tap();
  const start = button(page, '시작하기');
  await expect(start).toBeDisabled();
  await page.getByRole('textbox').fill('달밤 손님!');
  await expect(start).toBeDisabled();
  await page.getByRole('textbox').fill('달밤손님');
  await start.tap();
  await prologue(page);
  await button(page, '힌트').tap();
  await page.getByRole('button', { name: /친구들에게 물어보기/ }).tap();
  await expect(page.locator('.hs-tip')).toHaveCount(1);
  await button(page, '닫기').tap(); await button(page, '힌트').tap();
  await expect(page.locator('.hs-tip')).toHaveCount(1);
  await button(page, '닫기').tap();
  await investigate(page, cast);
  await button(page, '가방').tap(); await page.getByRole('tab', { name: '수첩' }).tap();
  await expect(page.getByRole('dialog')).toContainText(cast[0]);
  await clean(page);
  await button(page, '닫기').tap();
  await expect.poll(async () => (await state(page, firstApi)).run!.known.length).toBe(9);
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await escape(page, cast[0], (await state(page, firstApi)).run!.seed);
  await clean(page);
  const final = await state(page, firstApi);
  expect(final.top.filter(row => row.mine)).toEqual([{ mine: true, name: '달밤손님', ms: final.run!.finished! - final.run!.started + HINT_MS, hints: 1 }]);
  expect(final.names).toEqual(cast);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // Playing again keeps the name and goes straight to the prologue.
  await button(page, '다시 도전').tap();
  await prologue(page);
  const again = await state(page, firstApi);
  expect(again.run).toMatchObject({ name: '달밤손님', hints: 0, known: [], finished: null });
  expect(again.best).toEqual(final.best);
  // Starting over from the front page asks first.
  await button(page, '설정 및 나가기').tap();
  await button(page, '첫 화면으로').tap();
  await button(page, '처음부터 시작').tap();
  await expect(page.getByRole('dialog')).toContainText('최고 기록은 그대로');
  await page.getByRole('dialog').getByRole('button', { name: '처음부터 시작' }).tap();
  await prologue(page);
  expect((await state(page, firstApi)).run!.id).not.toBe(again.run!.id);
  // The page talks to one address and to nothing else.
  expect([...paths]).toEqual([firstApi]);
  expect(errors).toEqual([]);
  await page.close();
});

test('a finished player comes back to their own row on the board, and another browser sees it as somebody else\'s', async ({ page, browser }) => {
  await page.goto('/');
  // By now the page has its cookie: a request beside it would be given another.
  await expect(button(page, '빈소 들어가기')).toBeEnabled();
  await advance(page, firstApi, 'end', '같은기기');
  await page.reload();
  await expect(button(page, '다시 도전')).toBeEnabled();
  await page.getByRole('button', { name: /^시간 랭킹/ }).click();
  await expect(page.getByRole('dialog').locator('.mine')).toContainText('같은기기');
  await expect(talk(page)).toHaveCount(0);

  const stranger = await browser.newPage();
  await stranger.goto('/');
  await expect(button(stranger, '빈소 들어가기')).toBeEnabled();
  await stranger.getByRole('button', { name: /^시간 랭킹/ }).click();
  await expect(stranger.getByRole('dialog')).toContainText('같은기기');
  await expect(stranger.getByRole('dialog').locator('.mine')).toHaveCount(0);
  await stranger.close();
});
