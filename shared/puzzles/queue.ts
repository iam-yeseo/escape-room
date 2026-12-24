/** Episode 4: the waiting line in front of window 4, and what its guarantor has to be. */
export type Spot = readonly [number, number];
/** The three buttons of the ticket machine. Only belts of the colour that is lit are rolled away. */
export const buttons = [{ id: 'a', name: '본인' }, { id: 'b', name: '대리인' }, { id: 'c', name: '고인' }] as const;
/** Six spots by four. Between two of them: a belt of one colour, '#' a rail that never opens, or '.' nothing. */
const right = ['cc#cb', 'abaaa', '.c.a.', 'b#aaa'], down = ['cc##ba', 'cca.c.', 'babc.b'];
export const queue = { cols: 6, rows: 4, enter: [0, 3] as Spot, desk: [3, 0] as Spot, chief: [5, 3] as Spot, right, down };
const same = (a: Spot, b: Spot) => a[0] === b[0] && a[1] === b[1];
/** The way through what is open now, both ends included. Empty when there is none. */
export function trail(from: Spot, to: Spot, lit: string): Spot[] {
  const came = new Map([[from.join(), null as Spot | null]]), todo = [from];
  for (const at of todo) {
    if (same(at, to)) { const way: Spot[] = []; for (let s: Spot | null = at; s; s = came.get(s.join())!) way.unshift(s); return way; }
    const [x, y] = at, sides: [number, number, string | undefined][] = [
      [x + 1, y, right[y]![x]], [x - 1, y, right[y]![x - 1]], [x, y + 1, down[y]?.[x]], [x, y - 1, down[y - 1]?.[x]]];
    for (const [nx, ny, belt] of sides) if (belt && (belt === '.' || belt === lit) && !came.has(nx + ',' + ny)) { came.set(nx + ',' + ny, at); todo.push([nx, ny]); }
  }
  return [];
}
/** Goi keeps to the line: he walks as near to window 4 as the open belts let him, and waits there. */
export function called(at: Spot, lit: string): Spot {
  const far = ([x, y]: Spot) => (Math.abs(x - queue.desk[0]) + Math.abs(y - queue.desk[1])) * 100 + y * 10 + x;
  let best = at;
  for (let y = 0; y < queue.rows; y++) for (let x = 0; x < queue.cols; x++) if (far([x, y]) < far(best) && trail(at, [x, y], lit).length) best = [x, y];
  return best;
}
/** Where he ends up after these buttons, one after another. */
export const calls = (presses: string[]) => presses.reduce<Spot>(called, queue.chief);
/** Who could sign for the walker. An answer is a number from this list. */
export const signers = ['si', 'min', 'ye', 'goi'] as const;
