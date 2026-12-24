import { expect, test, type Page } from '@playwright/test';
import { advance, button, firstApi, read, say, talk, visit, walker } from './escape-steps';

// What a phone player holds: battery while standing still, a screen on its side, and stray fingers.
test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

/** A player already standing on the map. */
async function arrive(page: Page, until: 'start' | 'chase' = 'start') {
  await page.goto('/');
  // By now the page has its cookie: a request beside it would be given another.
  await expect(button(page, '빈소 들어가기')).toBeEnabled();
  await advance(page, firstApi, until, '한손');
  await page.reload();
  await resume(page);
}
async function resume(page: Page) {
  await button(page, '이어하기').click();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
}
type Finger = { x: number; y: number; id: number };
async function fingers(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  // Chromium lifts the listed fingers; an empty list lifts all that are left.
  return (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Finger[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
}
async function middle(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('the map draws little on a phone, and nothing at all behind an open sheet', async ({ page }) => {
  await arrive(page);
  const motions = () => page.locator('.hs-view').evaluate(view => view.getAnimations({ subtree: true })
    .filter(a => a.effect!.getComputedTiming().iterations === Infinity)
    .map(a => ({ state: a.playState, moves: (a.effect as KeyframeEffect).getKeyframes().flatMap(k => Object.keys(k)) })));
  const running = await motions();
  // Three breathing friends, and the mark on whatever is close by.
  expect(running.length).toBeGreaterThanOrEqual(3);
  expect(running.length).toBeLessThan(6);
  expect(new Set(running.map(a => a.state))).toEqual(new Set(['running']));
  // Anything else would lay out or paint the map on every frame.
  expect(running.flatMap(a => a.moves).filter(k => !['transform', 'translate', 'scale', 'opacity', 'offset', 'computedOffset', 'easing', 'composite'].includes(k))).toEqual([]);

  // The clock shows whole seconds and changes once per second.
  const clock = page.locator('.eg-time');
  await expect(clock).toHaveText(/^\d{2}:\d{2}$/);
  const changes = await clock.evaluate(node => new Promise<number>(resolve => {
    let n = 0;
    new MutationObserver(list => { n += list.length; }).observe(node, { characterData: true, childList: true, subtree: true });
    setTimeout(() => resolve(n), 3000);
  }));
  expect(changes).toBeGreaterThanOrEqual(2);
  expect(changes).toBeLessThanOrEqual(4);

  for (const name of ['가방', '힌트', '설정 및 나가기']) {
    await button(page, name).tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(new Set((await motions()).map(a => a.state)), name).toEqual(new Set(['paused']));
    await button(page, '닫기').tap();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(new Set((await motions()).map(a => a.state)), name).toEqual(new Set(['running']));
  }
});

test('a second finger on the joystick does not stop the walk', async ({ page }) => {
  await arrive(page);
  const touch = await fingers(page), { x, y } = await middle(page, '.eg-stick');
  // From the entrance the hall lies to the left.
  const a = { x: x - 40, y, id: 1 }, b = { x, y: y + 20, id: 2 };
  await touch('touchStart', [{ ...a, x }]);
  await touch('touchMove', [a]);
  await touch('touchStart', [a, b]);
  await touch('touchEnd', [b]);
  const before = (await walker(page)).x;
  await expect.poll(async () => before - (await walker(page)).x).toBeGreaterThan(4);
  await touch('touchEnd', []);
  await page.waitForTimeout(100);
  const stopped = (await walker(page)).x;
  await page.waitForTimeout(300);
  expect((await walker(page)).x).toBeCloseTo(stopped, 3);
});

test('the joystick comes to rest when a talk opens over it, and works again even if its finger was never reported gone', async ({ page }) => {
  // An iPhone may say nothing at all about a finger that leaves a control while it is hidden.
  await page.addInitScript(() => {
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'touchend', 'touchcancel'])
      window.addEventListener(type, e => { if (document.documentElement.dataset.deaf) e.stopImmediatePropagation(); }, true);
  });
  const deaf = (on: boolean) => page.evaluate(on => { if (on) document.documentElement.dataset.deaf = '1'; else delete document.documentElement.dataset.deaf; }, on);
  await arrive(page);
  const touch = await fingers(page), knob = page.locator('.eg-stick > div');
  const push = async (dx: number) => {
    const { x, y } = await middle(page, '.eg-stick'), from = (await walker(page)).x;
    await touch('touchStart', [{ x, y, id: 1 }]);
    await touch('touchMove', [{ x: x + dx, y, id: 1 }]);
    await expect.poll(async () => ((await walker(page)).x - from) * Math.sign(dx)).toBeGreaterThan(4);
  };
  const resting = async () => {
    expect(await knob.evaluate(e => (e as HTMLElement).style.transform)).toBe('');
    const at = await walker(page);
    await page.waitForTimeout(300);
    const now = await walker(page);
    expect(Math.hypot(now.x - at.x, now.y - at.y)).toBeLessThan(.01);
  };

  // One thumb walks while the other opens a talk, and both leave the glass behind it.
  await push(-40);
  await deaf(true);
  await page.locator('.eg-near').evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible();
  await touch('touchEnd', []);
  await deaf(false);
  await read(page);
  if (await talk(page).count()) await say(page, '그만');
  await expect(talk(page)).toHaveCount(0);
  await resting();

  // Lost in the middle of a walk, the next press takes the joystick over.
  await push(-40);
  await deaf(true);
  await touch('touchEnd', []);
  await deaf(false);
  await push(40);
  await touch('touchEnd', []);
  await resting();
});

test('nobody is cut in half: the walker stands in front of a desk beside them, and a speaker is whole when the choices come', async ({ page }) => {
  await arrive(page);
  // Left of the reception desk, where its corner used to be painted over them.
  // The old page notes the place once more as it leaves, so the new one is told before it looks.
  await page.addInitScript(() => {
    const saved = JSON.parse(sessionStorage.getItem('escape.house') ?? 'null');
    if (saved) sessionStorage.setItem('escape.house', JSON.stringify({ ...saved, x: 490, y: 458 }));
  });
  await page.reload();
  await resume(page);
  expect((await walker(page)).x).toBeCloseTo(490 / 1280 * 100, 0);
  const height = (selector: string) => page.locator(selector).first().evaluate(e => Number(getComputedStyle(e).zIndex));
  expect(await height('.eg-courier')).toBeGreaterThan(await height('.hs-front'));
  // Whoever sits behind it is still behind it.
  expect(await height('.hs-person.min')).toBeLessThan(await height('.hs-front'));

  await page.locator('.hs-mark.talk').nth(1).evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible({ timeout: 15_000 });
  await read(page);
  await expect(page.locator('.hs-choices')).toBeVisible();
  const face = (await page.locator('.hs-face').boundingBox())!, card = (await page.locator('.hs-box').boundingBox())!;
  // The feet rest on the edge of the card, wherever that edge has moved.
  expect(face.y + face.height - card.y).toBeCloseTo(16, 0);
  // A finished layer moves as it is. Painted with the card, half of it stayed behind on iPhones.
  await expect(page.locator('.hs-face')).toHaveCSS('will-change', 'transform');
});

test('walking moves finished layers only, and the walker keeps its place when the phone turns', async ({ page }) => {
  await arrive(page);
  const touch = await fingers(page), { x, y } = await middle(page, '.eg-stick');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const layouts = async () => (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'LayoutCount')!.value;
  const from = await walker(page), count = await layouts();
  await touch('touchStart', [{ x, y, id: 1 }]);
  await touch('touchMove', [{ x: x - 40, y, id: 1 }]);
  await expect.poll(async () => from.x - (await walker(page)).x).toBeGreaterThan(12);
  // Laying out the map on every frame would take one for each of the 40 frames or more.
  expect(await layouts() - count).toBeLessThan(20);
  await touch('touchEnd', []);
  await page.waitForTimeout(200);

  const there = await walker(page);
  for (const [width, height] of [[740, 360], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await expect.poll(async () => {
      const now = await walker(page);
      return Math.hypot(now.x - there.x, now.y - there.y);
    }).toBeLessThan(.5);
    await expect(page.locator('.eg-courier')).toBeInViewport({ ratio: 1 });
  }
});

test('every button is in reach on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await expect(button(page, '빈소 들어가기')).toBeInViewport({ ratio: 1 });
  await arrive(page);
  for (const [width, height] of [[740, 360], [568, 320]] as const) {
    await page.setViewportSize({ width, height });
    for (const selector of ['.eg-stick', '.eg-near', '.eg-time', '.eg-tools', '.eg-objective'])
      await expect(page.locator(selector), selector + ' at ' + width).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await visit(page, '현관문');
  await visit(page, '배전반');
  await expect(page.locator('.hs-wires')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('dialog').getByRole('button', { name: /막혔어, 도와줘/ })).toBeInViewport({ ratio: 1 });
});

test('a line told to hurry stays whole, and what can be answered stays with it', async ({ page }) => {
  await arrive(page);
  await page.locator('.hs-mark.talk').nth(1).evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible({ timeout: 15_000 });
  // Pressed while the letters are still coming, then watched on every frame for as long as they would have taken.
  const seen = await page.evaluate(async () => {
    const waiting = () => document.querySelector('.hs-wait')!.textContent!.length, states = new Set<string>(), before = waiting();
    document.querySelector<HTMLElement>('.hs-next')!.click();
    for (const end = performance.now() + 700; performance.now() < end;) {
      await new Promise(requestAnimationFrame);
      states.add(`${waiting()} letters waiting, ${document.querySelectorAll('.hs-choices').length} list`);
    }
    return { before, states: [...states] };
  });
  expect(seen.before).toBeGreaterThan(0);
  expect(seen.states).toEqual(['0 letters waiting, 1 list']);
});
