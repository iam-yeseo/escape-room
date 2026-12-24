import { expect, test, type Page } from '@playwright/test';
import { buttons, queue, type Spot } from '../../shared/puzzles/queue';
import type { Episode } from '../../shared/season';
import { chapterOf } from '../../shared/season';
import { api, ask, button, clean, go, read, solve, state, talk, walker } from './escape-steps';

// Episodes 4 to 10. Requests lead up to what is special about each one; from there it is played to the end by hand.
test.use({ serviceWorkers: 'block', hasTouch: true });
test.setTimeout(120_000);
const sizes = { phone: { width: 390, height: 844 }, wide: { width: 844, height: 390 }, desk: { width: 1280, height: 800 } };

/** Begins the episode, skips to `until`, and stands at `at` with whatever this device remembers. */
async function begin(page: Page, episode: Episode, until: string, size: keyof typeof sizes, at?: [number, number], remembered?: [key: string, value: object]) {
  const errors: string[] = [], { title, enter } = chapterOf(episode);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname + ' ' + r.status()); });
  await page.setViewportSize(sizes[size]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.eg-shelf').getByRole('button', { name: new RegExp(`^EP.${String(episode - 100).padStart(2, '0')} ${title.replace('?', '\\?')}`) }).tap();
  await button(page, enter).tap();
  await page.getByRole('textbox').fill('손님' + episode);
  await button(page, '시작하기').tap();
  await button(page, '이야기 건너뛰기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  const { id } = await solve(page, episode, until);
  await page.evaluate(([id, at, remembered]) => {
    if (at) sessionStorage.setItem('escape.house', JSON.stringify({ id, x: at[0], y: at[1] }));
    if (remembered) sessionStorage.setItem(remembered[0], JSON.stringify({ id, ...remembered[1] }));
  }, [id, at, remembered] as const);
  // The page being left would write down where its own walker stands.
  await page.addInitScript(([id, at]) => { if (at && !sessionStorage.getItem('stood')) { sessionStorage.setItem('stood', '1'); sessionStorage.setItem('escape.house', JSON.stringify({ id, x: at[0], y: at[1] })); } }, [id, at] as const);
  await page.reload();
  await button(page, '이어하기').tap();
  await expect(page.locator('.eg-courier')).toBeVisible();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
  const known = async () => (await state(page, api(episode))).run!.known.join('');
  return {
    known,
    /** The last words, then the board. */
    async finish(heading: string) {
      await expect(async () => { await page.locator('.hs-next').click({ timeout: 500 }).catch(() => {}); await expect(page.getByRole('heading', { name: heading })).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 30_000 });
      expect((await state(page, api(episode))).top.filter(row => row.mine)).toMatchObject([{ name: '손님' + episode, hints: 0 }]);
      await clean(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    },
  };
}
const visit = async (page: Page, name: string) => { await go(page, name); await read(page); };
/** Presses the button that hands in an answer, and reads what is said to it. */
async function hand(page: Page, name: string | RegExp) {
  await page.getByRole('button', { name, exact: typeof name === 'string' }).click();
  await expect(talk(page)).toBeVisible();
  await read(page);
}
const sheet = (page: Page) => expect(page.locator('.eg-modal[open]')).toBeVisible();

test('episode 4: a line that opens one colour at a time, first for the walker and then for Goi', async ({ page }) => {
  const { known, finish } = await begin(page, 104, 'I', 'desk', [600, 640]);
  await page.locator('.hs-mark[aria-label="4번 창구"]').evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible(); await read(page); // No way there yet, and he says so.
  expect(await known()).not.toContain('K');
  const step = async ([x, y]: Spot) => {
    const box = async () => (await page.locator('.hs-world').boundingBox())!;
    await expect.poll(async () => { const was = await box(); await page.waitForTimeout(120); const now = await box(); return Math.hypot(now.x - was.x, now.y - was.y); }).toBe(0); // The view has caught up with him.
    const world = await box(), k = world.width / 1536;
    const to = [560 + 80 * (x + .5), 298 + 76 * (y + .5) + 2] as const;
    await page.mouse.click(world.x + to[0] * k, world.y + to[1] * k);
    await expect.poll(async () => { const at = await walker(page); return Math.hypot(at.x * 15.36 - to[0], at.y * 11.52 - to[1]); }, { timeout: 10_000 }).toBeLessThan(14);
  };
  await step(queue.enter);
  for (const [lit, to] of [['b', [0, 2]], ['c', [3, 1]], ['a', [5, 0]], ['b', [4, 0]]] as [string, Spot][]) { await button(page, buttons.find(b => b.id === lit)!.name).click(); await step(to); }
  await button(page, '고인').click();
  await visit(page, '4번 창구');
  expect(await known()).toContain('K');

  await solve(page, 104, 'P'); await page.reload(); await button(page, '이어하기').tap();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
  await go(page, '4번 창구'); await read(page); await sheet(page);
  await page.locator('.c4-signers button', { hasText: '다온' }).click(); await hand(page, '이분이 서명하실 거예요'); await sheet(page);
  await page.locator('.c4-signers button', { hasText: '고이 실장' }).click(); await hand(page, '이분이 서명하실 거예요');
  for (const name of ['대리인', '고인', '대리인', '고인']) { await expect(button(page, name)).toBeEnabled(); await button(page, name).click(); }
  await expect(talk(page)).toBeVisible({ timeout: 15_000 }); await read(page);
  for (const name of ['2번 생존 확인 창구', '1번 신분증 창구', '5번 사망 취소 창구']) await visit(page, name);
  await go(page, '첫차');
  await finish('접수 완료!');
});

test('episode 5: where everybody was, a copy that slipped, six sayings and four cups each', async ({ page }) => {
  const { known, finish } = await begin(page, 105, 'M', 'phone', [1510, 700]);
  await go(page, '안쪽 탁자');
  const cells = page.locator('.c5-board button'), was = ['사진관', '행사 창구', '빵집', '빵집', '사진관', '행사 창구', '행사 창구', '빵집', '사진관'];
  await expect(button(page, '이렇게 움직였지?')).toBeDisabled();
  for (const [i, shop] of was.entries()) for (let k = 0; k < 4 && await cells.nth(i).innerText() !== shop; k++) await cells.nth(i).tap();
  await hand(page, '이렇게 움직였지?'); await sheet(page);
  await hand(page, '원래 이 자리였어'); await sheet(page); // As it is, every tick is on somebody's funeral.
  await button(page, '복사본 올리기').tap(); await hand(page, '원래 이 자리였어');
  expect(await known()).toContain('F');
  await visit(page, '특대 상자'); await go(page, '특대 상자');
  for (const thing of ['케이크 칼', '리본', '고깔모자', '파티 피리', '크림 얼굴', '초']) await page.locator('.hs-guess').getByRole('button', { name: thing, exact: true }).tap();
  await hand(page, '그 말이 이거였어');
  await go(page, '커피 주전자');
  for (const [from, to] of [[0, 1], [1, 2], [2, 0], [1, 2], [0, 1], [1, 2], [2, 0]]) { await page.locator('.c5-pots button').nth(from!).tap(); await page.locator('.c5-pots button').nth(to!).tap(); }
  await expect(talk(page)).toBeVisible(); await read(page);
  await go(page, '첫차에 타기');
  await finish('화해 완료!');
});

test('episode 6: a telephone that calls Goi away, and three friends at three desks', async ({ page }) => {
  const { known, finish } = await begin(page, 106, 'H', 'wide', [1330, 920]);
  const key = (id: string) => page.locator('.eg-modal .c6-pad button').filter({ has: page.locator('b', { hasText: new RegExp(`^${id.replace('*', '\\*')}$`) }) });
  await button(page, '전화 걸기').tap(); await key('1').tap(); await expect(talk(page)).toBeVisible(); await read(page);
  await go(page, '교환대'); await key('*').tap(); await key('2').tap(); await hand(page, '선 꽂기'); await sheet(page); // Eleven seconds, and he hangs up.
  if (await key('*').getAttribute('aria-pressed') !== 'true') await key('*').tap();
  await key('9').tap(); await hand(page, '선 꽂기');
  expect(await known()).toContain('I');
  await go(page, '교환대');
  for (const [desk, who] of [['2', '하린'], ['8', '준호'], ['5', '다온']]) { await key(desk!).tap(); await page.locator('.c6-staff button', { hasText: who }).tap(); }
  await hand(page, '다들 앉아! 전화 걸게'); await sheet(page);
  for (const answer of ['맞습니다', '아닙니다', '맞습니다']) await button(page, answer).tap();
  await expect(talk(page)).toBeVisible(); await read(page);
  expect(await known()).toContain('L');
  await go(page, '승강기');
  await finish('해지 접수 완료!');
});

test('episode 7: shelves that slide, a number signed by hand, and a contract made into soup', async ({ page }) => {
  const { known, finish } = await begin(page, 107, 'A', 'desk');
  const shelves = () => page.locator('.hs-prop').evaluateAll(all => all.map(e => (e as HTMLElement).style.left).join());
  await page.locator('.hs-mark[aria-label="결재 서류함"]').evaluate(e => (e as HTMLElement).click());
  await expect(talk(page)).toBeVisible(); await read(page); // Not reachable, and it is said.
  const was = await shelves();
  await page.locator('.hs-mark[aria-label="책장 왼쪽으로 밀기"]').first().evaluate(e => (e as HTMLElement).click());
  await expect.poll(shelves).not.toBe(was);
  await button(page, '책장 처음으로').tap();
  await expect.poll(shelves).toBe(was);

  await solve(page, 107, 'D'); await page.reload(); await button(page, '이어하기').tap();
  await expect(page.locator('.eg-loading')).toHaveCount(0);
  await go(page, '금고');
  const up = async (at: number, by: number) => { for (let i = 0; i < by; i++) await button(page, `${at}번째 자리 올리기`).tap(); };
  await up(2, 7); await up(3, 5); await up(4, 1); await hand(page, '손잡이 돌리기'); await sheet(page); // A machine signed that one.
  for (let i = 0; i < 4; i++) await button(page, '3번째 자리 내리기').tap();
  await up(4, 7); await hand(page, '손잡이 돌리기');
  expect(await known()).toContain('E');
  await visit(page, '하린'); await page.locator('.hs-choices button', { hasText: '물건 보여 주기' }).tap();
  await page.locator('.hs-things button', { hasText: '우산' }).tap();
  await expect(talk(page)).toBeVisible(); await read(page);
  await visit(page, '한입만 대리'); await ask(page, '울어요'); await ask(page, '그만');
  await go(page, '승강기');
  await finish('오늘 야식은 취소!');
});

test('episode 8: walls that turn with their model, a question without an end, and light around the corner', async ({ page }) => {
  const { known, finish } = await begin(page, 108, 'B', 'phone', [446, 800]);
  const walls = async (want: string) => {
    await button(page, '모형 보기').tap();
    for (const [i, up] of [...want].entries()) { const wall = page.locator('.turn').nth(i); if ((await wall.getAttribute('aria-label'))!.includes('세로') !== (up === '1')) await wall.tap(); }
    await page.keyboard.press('Escape');
    await expect(page.locator('.eg-modal[open]')).toHaveCount(0);
  };
  await walls('011010');
  await visit(page, '로열층 1호');
  await expect.poll(known).toContain('D');
  await visit(page, '안내문 꽂이');
  await visit(page, '다온'); await page.locator('.hs-choices button', { hasText: '물어봐 줘' }).tap(); await sheet(page);
  await hand(page, '“화장실은 어디예요?”'); await sheet(page);
  await hand(page, '“35년 원리금 균등 상환이 뭐예요?”');
  expect(await known()).toContain('E');
  await walls('000010');
  await page.locator('.hs-mark[aria-label="거울 돌리기"]').evaluate(e => (e as HTMLElement).click());
  await expect(page.locator('.hs-prop[src*="c8-mirror"]:not(.flip)')).toHaveCount(1, { timeout: 20_000 });
  await visit(page, '금색 승강기');
  await expect.poll(known).toContain('F');
  await go(page, '금색 승강기');
  await finish('햇빛 인증 완료');
});

test('episode 9: a lift for one, no floor left dark, and four things that cannot be explained away', async ({ page }) => {
  const { known, finish } = await begin(page, 109, 'A', 'wide');
  const send = async (who: string, floor: number) => {
    if (!await page.locator('.eg-modal[open]').count()) await button(page, '승강기 태우기').tap();
    await page.locator(`.who[aria-label^="${who},"]`).tap();
    await page.locator(`.to[aria-label="${floor}층으로 보내기"]`).tap();
    if (who === '모루') await expect(page.locator('.eg-modal[open]')).toHaveCount(0); // He is in it himself.
    else await expect(talk(page).or(page.locator(`.who[aria-label^="${who}, ${floor}층"]`)).first()).toBeVisible();
    await read(page);
  };
  for (const [who, floor] of [['하린', 2], ['하린', 1], ['준호', 2], ['다온', 3]] as const) await send(who, floor);
  await expect.poll(known).toBe('ACDE');
  await send('모루', 2);
  await visit(page, '서명 기계');
  await send('모루', 3);
  await visit(page, '대표님 의자');
  await expect.poll(known).toContain('F');
  await visit(page, '고이 실장'); await page.locator('.hs-choices button', { hasText: '증거 내밀기' }).tap();
  for (const proof of ['잉크', '운행 장부', '녹음 원본', '잉크', '왕진']) { await sheet(page); await page.locator('.hs-things button', { hasText: proof }).tap(); await expect(talk(page)).toBeVisible(); await read(page); }
  expect(await known()).toBe('ACDEBFGHIJ');
  await go(page, '승강기');
  await finish('처음으로 돌아왔다');
});

test('episode 10: the right face over the altar, six doors, and a letter seven years late', async ({ page }) => {
  const { known, finish } = await begin(page, 110, 'D', 'phone');
  await go(page, '방명록'); await hand(page, /오지마/); await sheet(page); await hand(page, /오래오/);
  await go(page, '방명록');
  for (const part of ['대표가 손으로 한 서명', '7년 전 7월 31일에', '모두 무효다.']) await page.getByRole('button', { name: part }).tap();
  await hand(page, '이대로 제출하기');
  await visit(page, '하린'); await ask(page, '그 완장'); await ask(page, '그만');
  await visit(page, '표창장'); await visit(page, '영정');
  for (let i = 0; i < 2; i++) await visit(page, '고이 실장'); // He excuses himself, twice.
  expect(await known()).toBe('ABCDEFGHI');
  await button(page, '작전 짜기').tap(); await sheet(page);
  const put = async (who: string, exit: string) => { await page.locator(`.c10-guards button[aria-label="${who}"]`).tap(); await page.locator(`.c10-exits button[aria-label^="${exit}"]`).tap(); };
  for (const [who, exit] of [['안서둘 기사', '현관문'], ['남향이 팀장', '휴게실'], ['문서팔 주임', '사무실'], ['오한기', '식당'], ['한입만 대리', '지하 계단'], ['다담아 반장', '신발장']]) await put(who!, exit!);
  await hand(page, '이대로 막기'); await sheet(page);
  await put('오한기', '지하 계단'); await put('한입만 대리', '식당'); await hand(page, '이대로 막기');
  await visit(page, '고이 실장'); await page.locator('.hs-choices button', { hasText: '물건 보여 주기' }).tap();
  await page.locator('.hs-things button', { hasText: '주인을 찾은 편지' }).tap();
  await expect(talk(page)).toBeVisible(); await read(page);
  await go(page, '벽시계');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: '시 되돌리기' }).tap();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: '분 앞으로' }).tap();
  await page.getByRole('button', { name: '이 시각으로 맞추기' }).tap();
  await finish('배달 완료');
  await expect(page.locator('.eg')).toContainText('모루는 오늘 휴가예요');
});
