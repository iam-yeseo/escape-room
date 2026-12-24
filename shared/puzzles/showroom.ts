/** Episode 8: a room of five by five squares whose walls turn on their middles, and a sun that must reach the lift. */
export const SIZE = 5;
type Cell = readonly [c: number, r: number];
/** The corner each wall turns on: between columns c-1 and c, rows r-1 and r. A turning wall is two squares long. */
export const pivots: readonly Cell[] = [[3, 1], [1, 1], [4, 2], [2, 2], [4, 4], [2, 4]];
/** Walls that never move: `R` stands to the right of a square, `D` below it. */
export const fixed: readonly (readonly ['R' | 'D', number, number])[] = [['R', 1, 0], ['D', 0, 2], ['D', 1, 2], ['R', 0, 3]];
export const door: Cell = [0, 4], niche: Cell = [1, 0], lift: Cell = [4, 0], glass: Cell = [4, 1];
/** Which way a wall lies: 0 across, 1 up and down. */
export type Walls = readonly number[];
/** How the model stood on arrival. */
export const asBuilt: Walls = [1, 1, 0, 1, 0, 1];
export function edges(walls: Walls) {
  const shut = new Set(fixed.map(e => e.join()));
  pivots.forEach(([c, r], i) => (walls[i] ? [['R', c - 1, r - 1], ['R', c - 1, r]] : [['D', c - 1, r - 1], ['D', c, r - 1]]).forEach(e => shut.add(e.join())));
  return shut;
}
export function reach(walls: Walls, from: Cell) {
  const shut = edges(walls), seen = new Set([from.join()]), queue: Cell[] = [from];
  for (const [c, r] of queue) for (const [dc, dr, edge] of [[1, 0, ['R', c, r]], [-1, 0, ['R', c - 1, r]], [0, 1, ['D', c, r]], [0, -1, ['D', c, r - 1]]] as const) {
    const to: Cell = [c + dc, r + dr];
    if (to[0] < 0 || to[1] < 0 || to[0] >= SIZE || to[1] >= SIZE || shut.has(edge.join()) || seen.has(to.join())) continue;
    seen.add(to.join()); queue.push(to);
  }
  return seen;
}
/** Sunlight comes in at the left end of the second row. `mirror` 1 sends it up. The squares it crosses, in order. */
export function sunlight(walls: Walls, mirror: number): Cell[] {
  const shut = edges(walls), path: Cell[] = [];
  let c = 0, r = glass[1];
  while (path.push([c, r]) && c < glass[0]) { if (shut.has(['R', c, r].join())) return path; c += 1; }
  if (mirror) { while (r > 0 && !shut.has(['D', c, r - 1].join())) path.push([c, --r]); } else while (r < SIZE - 1 && !shut.has(['D', c, r].join())) path.push([c, ++r]);
  return path;
}
export const sunny = (walls: Walls, mirror: number) => sunlight(walls, mirror).some(([c, r]) => c === lift[0] && r === lift[1]);
/** What one can ask the man from sales. */
export const questions = ['화장실은 어디예요?', '제일 싼 자리는 얼마예요?', '남향이면 채광은 누가 느끼나요?', '35년 원리금 균등 상환이 뭐예요?', '역에서 몇 분 거리예요?'] as const;
