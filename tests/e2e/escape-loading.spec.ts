import { expect, test } from '@playwright/test';
import { chapters } from '../../shared/season';
import { button, firstApi, prologue, read, sign, state, talk, visit } from './escape-steps';

// A phone on a poor connection: slow pictures, dropped pictures and a silent server.
test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test.setTimeout(60_000);
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

test('the front page asks for one full cover and no rooms, and each later file is fetched once', async ({ page }) => {
  const files: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (/^\/(escape\/(art|audio)|fonts)\//.test(url.pathname)) files.push(url.pathname.split('/').pop()! + (url.search ? '?' : ''));
  });
  const map = (name: string) => /^(c\d+-(?!cover|gate|i-)|courier[1-8])/.test(name);
  // Hold the map back: the front page and the prologue may not wait for it.
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.pathname.endsWith('/c1-map.webp'), async route => { await held; await route.continue(); });
  await page.goto('/');
  await expect(button(page, '빈소 들어가기')).toBeEnabled();
  await page.waitForLoadState('networkidle');
  expect(files.filter(name => /cover/.test(name)).sort()).toEqual([...chapters.map(c => c.cover + '-thumb.webp?'), 'c1-cover.webp?'].sort());
  expect(files.filter(map)).toEqual([]);
  expect(files.filter(name => name.endsWith('.mp3?')).length).toBeLessThanOrEqual(2);
  expect(files.filter(name => /woff2/.test(name) && !/^tmoney-\w+-core\./.test(name))).toEqual([]);

  await sign(page, '느린손님');
  await expect(talk(page)).toBeVisible();
  await read(page);
  await expect(page.locator('.eg-loading')).toBeVisible();
  await expect(button(page, '설정 및 나가기')).toBeEnabled();
  release();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
  await visit(page, '현관문');
  for (const name of ['c1-map.webp?', 'c1-open.webp?', 'c1-door.webp?', 'wake.mp3?']) await expect.poll(() => files.filter(f => f === name).length, name).toBe(1);
  await page.waitForLoadState('networkidle');
  // Holding a request switches the browser's cache off, so the one picture shared by
  // the tab, the speaker and the walker is asked for by each of them here.
  expect(files.filter((name, i) => files.indexOf(name) !== i && name !== 'courier0.webp?')).toEqual([]);
  const art = await page.request.get('/escape/art/c1-map.webp');
  expect(art.headers()['cache-control']).toBe('public, max-age=2592000');
});

test('a dropped picture is fetched again, and a lost map can be retried in place', async ({ page }) => {
  const dropped = new Map<string, number>();
  let down = true, documents = 0;
  await page.route('**/escape/art/*.webp*', async route => {
    const name = new URL(route.request().url()).pathname.split('/').pop()!;
    if (name === 'c1-si0.webp' && !dropped.has(name)) { dropped.set(name, 1); return route.abort(); }
    if (name === 'c1-map.webp' && down) { dropped.set(name, (dropped.get(name) ?? 0) + 1); return route.abort(); }
    return route.continue();
  });
  page.on('request', request => { if (request.resourceType() === 'document') documents++; });
  await page.goto('/');
  await sign(page, '끊긴손님');
  await expect(talk(page)).toBeVisible();
  await read(page);
  const cover = page.locator('.eg-loading');
  await expect(cover).toContainText('그림을 받지 못했어요', { timeout: 15_000 });
  expect(dropped.get('c1-map.webp')).toBeGreaterThanOrEqual(3);
  await expect(page.locator('.hs-mark[aria-label="현관문"]')).toBeDisabled();
  down = false;
  await cover.getByRole('button', { name: '다시 시도' }).tap();
  await expect(cover).toHaveCount(0);
  await visit(page, '현관문');
  expect(documents).toBe(1);

  // The same after coming back to a saved game.
  down = true;
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(cover).toContainText('그림을 받지 못했어요', { timeout: 15_000 });
  down = false;
  await cover.getByRole('button', { name: '다시 시도' }).tap();
  await expect(cover).toHaveCount(0);
  await visit(page, '신발장');
});

test('a write nobody answers gives the screen back and resumes the saved game', async ({ page }) => {
  await page.goto('/');
  let silent = true;
  // The server receives the write, but its answer never reaches the phone.
  await page.route('**' + firstApi, async route => {
    if (!silent || route.request().method() !== 'POST') return route.continue();
    await route.fetch();
  });
  await sign(page, '멈춘손님');
  await expect(talk(page)).toBeVisible();
  await button(page, '이야기 건너뛰기').tap();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('저장 여부를 확인할 수 없어요', { timeout: 16_000 });
  silent = false;
  await alert.getByRole('button', { name: '다시 불러오기' }).tap();
  // The start did go through, so the front page offers to go on.
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  expect((await state(page, firstApi)).run?.name).toBe('멈춘손님');

  // The same in the middle of a game: what was found is still there afterwards.
  silent = true;
  await visit(page, '현관문');
  await expect(alert).toContainText('저장 여부를 확인할 수 없어요', { timeout: 16_000 });
  silent = false;
  await alert.getByRole('button', { name: '다시 불러오기' }).tap();
  await expect(alert).toHaveCount(0);
  await expect(page.locator('.eg-objective')).toContainText('벽시계');
  expect((await state(page, firstApi)).run?.known).toEqual(['A']);
});

test('a start that never reached the server returns to the front page, and works the second time', async ({ page }) => {
  await page.goto('/');
  await page.route('**' + firstApi, route => route.request().method() === 'POST' ? route.abort() : route.continue());
  await sign(page, '두번손님');
  await expect(talk(page)).toBeVisible();
  await button(page, '이야기 건너뛰기').tap();
  await page.getByRole('alert').getByRole('button', { name: '다시 불러오기' }).tap();
  await expect(button(page, '빈소 들어가기')).toBeEnabled();
  await page.unroute('**' + firstApi);
  await sign(page, '두번손님');
  await prologue(page);
  expect((await state(page, firstApi)).run?.name).toBe('두번손님');
});

test('invented cookies cannot start a game', async ({ request, baseURL }) => {
  const start = (cookie: string) => request.post(firstApi, {
    headers: { Origin: new URL(baseURL!).origin, Cookie: cookie },
    data: { type: 'start', name: '가짜손님', id: null, revision: 0 },
  });
  for (const value of ['a'.repeat(64), 'a'.repeat(64) + '.' + 'b'.repeat(64)]) {
    const response = await start('escape_guest=' + value);
    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({ error: { code: 'NO_GUEST' } });
  }
  const lobby = await request.get(firstApi);
  const cookie = lobby.headers()['set-cookie'].split(';')[0]!;
  expect(cookie).toMatch(/^escape_guest=[a-f0-9]{64}\.[a-f0-9]{64}$/);
  expect((await start(cookie)).status()).toBe(200);
});
