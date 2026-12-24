/** Episode 5: last evening, a form copied one line too low, six frightening things, and eight cups of coffee. */
export const friends = ['si', 'min', 'ye'] as const;
export const hours = ['저녁 7시', '저녁 8시', '저녁 9시'] as const;
/** Where each of them went. An answer is nine numbers from this list: friend by friend, hour by hour. */
export const shops = ['사진관', '빵집', '행사 창구'] as const;

/** The form for weddings and funerals. A title has no box. */
export const sheet: { text: string; title?: true }[] = [
  { text: '1. 행사 종류', title: true }, { text: '결혼' }, { text: '생일' }, { text: '장례' },
  { text: '2. 본인에게는', title: true }, { text: '비밀로 합니다' }, { text: '알릴 방법이 없습니다' },
  { text: '3. 준비물', title: true }, { text: '초 (나이만큼)' }, { text: '향 (넉넉히)' },
  { text: '4. 끝나면', title: true }, { text: '뒷정리까지 부탁합니다' }, { text: '유품 정리까지 부탁합니다' },
];
/** The lines the copy is ticked on, as the company received it. */
export const ticks = [3, 6, 9, 12];
/** How far the copy can be pushed up or down. An answer is one of these, by number. */
export const pushes = [-3, -2, -1, 0, 1] as const;

/** What was overheard, episode by episode, and what lies in the big box. An answer gives each saying a thing. */
export const sayings = ['칼은 내가 챙길게.', '묶는 건 {si이} 해. 끈은 분홍.', '머리둘레 52. 꼭 씌울 것.', '넷 다 입에 물려. 소리 나게.', '흔들지 마. 얼굴이 한쪽으로 쏠려.', '나이만큼 꽂아. 어차피 한 번에 다 꺼.'] as const;
export const party = [
  { id: 'candles', name: '초' }, { id: 'pipe', name: '파티 피리' }, { id: 'knife', name: '케이크 칼' },
  { id: 'cake', name: '크림 얼굴' }, { id: 'hat', name: '고깔모자' }, { id: 'ribbon', name: '리본' },
] as const;

/** Three pots without a mark on them. A move is 3 × the pot that pours + the pot that is filled. */
export const pots = [8, 5, 3] as const;
export const full = [8, 0, 0];
export function pour(now: readonly number[], move: number): number[] {
  const from = Math.floor(move / 3), to = move % 3, amount = from === to ? 0 : Math.min(now[from]!, pots[to]! - now[to]!);
  return now.map((n, i) => i === from ? n - amount : i === to ? n + amount : n);
}
/** Four for the driver, four for Goi, and none left over. */
export const even = (now: readonly number[]) => now[0] === 4 && now[1] === 4;
