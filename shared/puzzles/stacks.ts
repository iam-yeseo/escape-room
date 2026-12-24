/** Episode 7: three rows of rail shelves with one gap each, and six approvals whose signatures can be laid over one another. */
export const SLOTS = 6;
/** Where a pillar cuts an aisle, counted in slots. The first aisle is the one by the lift. */
export const pillars: readonly (readonly number[])[] = [[], [4], [1, 4], []];
export type Gaps = readonly [number, number, number];
export const packed: Gaps = [0, 3, 3];
/** Which part of an aisle a slot belongs to. */
export const part = (aisle: number, slot: number) => pillars[aisle]!.filter(cut => cut <= slot).length;
/** Pushes that whoever stands in this part of an aisle can make: the row, and where its gap goes. */
export const pushes = (aisle: number, at: number, gaps: Gaps): [row: number, to: number][] => [aisle - 1, aisle].filter(row => row >= 0 && row < 3)
  .flatMap(row => [gaps[row]! - 1, gaps[row]! + 1].filter(to => to >= 0 && to < SLOTS && part(aisle, to) === at).map((to): [number, number] => [row, to]));
export const pushed = (gaps: Gaps, row: number, to: number) => gaps.map((g, i) => i === row ? to : g) as unknown as Gaps;

type Point = [number, number];
/** The approvals: a number, how long ago, what it allows, and how its paper lay when it was signed. */
export interface Paper { no: string; when: string; title: string; dx: number; /** Where the pen went. */ line: Point[] }
/** One hand, or what copies it. */
const hand: Point[] = [[0, 40], [16, 12], [30, 44], [44, 18], [60, 46], [74, 26], [92, 40], [112, 14], [122, 42], [140, 32], [166, 38], [190, 24]];
const drift = (by: number[]): Point[] => hand.map(([x, y], i) => [x + by[i * 2 % by.length]!, y + by[(i * 2 + 1) % by.length]!]);
export const papers: Paper[] = [
  { no: '0412', when: '8년 전 5월', title: '직원 식당 반찬 하나 늘리기', dx: 6, line: drift([-4, 6, 5, -7, 3, 8, -6]) },
  { no: '0544', when: '8년 전 12월', title: '눈 오는 날 늦게 출근하기', dx: -4, line: drift([5, 3, -7, 6, 4, -5, -4, 7]) },
  { no: '0690', when: '7년 전 5월', title: '비 오는 날 우산 빌려주기', dx: -14, line: drift([4, -5, -6, 3, 7]) },
  { no: '0718', when: '7년 전 7월', title: '여름휴가 하루 늘리기', dx: 12, line: drift([3, 4, -4, -5, 5, 2, -3, 6, -6]) },
  { no: '0751', when: '7년 전 8월', title: '대표실 정숙', dx: -8, line: hand },
  { no: '1126', when: '5년 전 12월', title: '반찬 하나 줄이기', dx: 16, line: hand },
  { no: '2003', when: '지난달', title: '심야 합동 장례 할인', dx: -18, line: hand },
];
/** How much of two signatures lies on the other, when the upper paper is moved sideways. */
export function overlap(a: Paper, b: Paper, shift: number) {
  const off = b.dx + shift - a.dx;
  const far = a.line.reduce((sum, [x, y], i) => sum + Math.hypot(b.line[i]![0] + off - x, b.line[i]![1] - y), 0) / a.line.length;
  return Math.max(0, Math.round(100 - far * 5));
}
