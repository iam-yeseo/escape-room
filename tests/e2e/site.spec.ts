import { expect, test } from '@playwright/test';
import { button, firstApi, prologue, sign, state, talk } from './escape-steps';

// What the site does around the game: its one address, its files, and a file that fails to arrive.
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

test('every other address leads to the one page, and a missing file is simply missing', async ({ page, request, baseURL }) => {
  const home = new URL('/', baseURL).href;
  // The first is where the game was before it had a site of its own.
  for (const address of ['/escape/', '/escape', '/play/escape?from=old', '/index.html']) {
    await page.goto(address);
    await expect(page, address).toHaveURL(home);
    await expect(button(page, '빈소 들어가기')).toBeEnabled();
  }
  for (const file of ['/escape/art/nothing.webp', '/assets/nothing.js', '/favicon.ico', '/robots.txt']) {
    const response = await request.get(file, { maxRedirects: 0 });
    expect(response.status(), file).toBe(404);
    expect(response.headers()['cache-control'], file).toBe('no-store');
  }
  expect((await request.post('/', { maxRedirects: 0 })).status()).toBeGreaterThanOrEqual(400);
});

test('the page allows only its own files, and says how long each kind may be kept', async ({ page, request }) => {
  const front = await request.get('/');
  expect(front.headers()['content-type']).toContain('text/html');
  const policy = front.headers()['content-security-policy']!;
  for (const part of ["default-src 'self'", "script-src 'self'", "connect-src 'self'", "frame-ancestors 'none'"]) expect(policy).toContain(part);
  expect(front.headers()['x-content-type-options']).toBe('nosniff');
  expect(front.headers()['x-frame-options']).toBe('DENY');

  const kept = new Map<string, string>();
  page.on('response', response => { const { pathname } = new URL(response.url()); kept.set(pathname.split('/').slice(0, -1).join('/'), response.headers()['cache-control'] ?? ''); });
  const blocked: string[] = [];
  page.on('console', message => { if (/Content Security Policy/i.test(message.text())) blocked.push(message.text()); });
  await page.goto('/');
  await sign(page, '머리말손님');
  await expect(talk(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(kept.get('/assets')).toBe('public, max-age=31536000, immutable');
  for (const folder of ['/escape/art', '/escape/audio', '/fonts']) expect(kept.get(folder), folder).toBe('public, max-age=2592000');
  expect(kept.get('/api')).toBe('no-store');
  expect(blocked).toEqual([]);

  const health = await request.get('/api/health');
  expect([health.status(), await health.json()]).toEqual([200, { ok: true }]);
});

test('an episode whose file does not arrive says so, and a second try opens it', async ({ page }) => {
  let down = true;
  await page.route(/\/assets\/Episode1-[^/]+\.js$/, route => down ? route.abort() : route.continue());
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await sign(page, '빈손손님');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('화면을 불러오지 못했어요.');
  await expect(alert).toBeInViewport({ ratio: 1 });
  // A game begins when the episode's first words have been read, so no clock is running yet.
  expect((await state(page, firstApi)).run).toBeNull();
  down = false;
  await alert.getByRole('button', { name: '다시 시도' }).click();
  await sign(page, '빈손손님');
  await prologue(page);
  expect((await state(page, firstApi)).run!.name).toBe('빈손손님');
  expect(errors).toEqual([]);
});

test('the same when the door is used: it opens on the message, not on an empty room', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route(/\/assets\/Episode1-[^/]+\.js$/, route => route.abort());
  await page.goto('/');
  await sign(page, '문앞손님');
  await expect(page.locator('.eg-door')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('화면을 불러오지 못했어요.', { timeout: 15_000 });
  await expect(page.locator('.eg-door')).toHaveCount(0, { timeout: 15_000 });
  await expect(page.getByRole('alert').getByRole('button', { name: '다시 시도' })).toBeInViewport({ ratio: 1 });
});
