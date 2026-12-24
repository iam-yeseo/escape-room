/** Episode 9: four of them, three floors, and a lift for one. A floor with nobody on it goes dark. */
export const crew = ['moru', 'si', 'min', 'ye'] as const;
export type Crew = typeof crew[number];
export type Storey = 1 | 2 | 3;
export type Posts = Readonly<Record<Crew, Storey>>;
/** Where the lift put them out, one by one. */
export const dropped: Posts = { moru: 3, si: 3, min: 1, ye: 2 };
/** Whether a floor would still have somebody on it. */
export const mayLeave = (posts: Posts, who: Crew) => crew.some(id => id !== who && posts[id] === posts[who]);
export const ride = (posts: Posts, who: Crew, to: Storey): Posts => to === posts[who] || !mayLeave(posts, who) ? posts : { ...posts, [who]: to };
/** What Goi says, in this order, and the fact that takes each one away. */
export const claims = [
  { id: 'G', text: '대표님은 매일 출근하십니다. 하루도 거르신 적이 없습니다.' },
  { id: 'H', text: '라디오 인사도 매주 새로 녹음하십니다. 목소리를 들으셨지요.' },
  { id: 'I', text: '결재는 대표님께서 직접 하십니다. 한 장 한 장, 손수 서명하십니다.' },
  { id: 'J', text: '…대표님은 지금 주무시고 계십니다. 깨우지 말아 주십시오.' },
] as const;
/** What can be held out against them, by the fact that found it. */
export const evidence = [
  { id: 'X', name: '도시락 일곱 개', icon: 'c9-i-lunches', note: '손도 안 댔다' },
  { id: 'D', name: '왕진 기록', icon: 'c9-i-visit', note: '7년 전 7월' },
  { id: 'B', name: '서명 기계의 잉크', icon: 'c9-i-ink', note: '한 달에 한 병' },
  { id: 'Z', name: '안 뜯은 화환', icon: 'c9-i-wreath', note: '쾌유를 빕니다' },
  { id: 'C', name: '승강기 운행 장부', icon: 'c9-i-log', note: '빈칸이 많다' },
  { id: 'Y', name: '멈춘 달력', icon: 'c9-i-calendar', note: '7년 전 7월' },
  { id: 'E', name: '녹음 원본', icon: 'c9-i-reel', note: '테이프 한 통' },
] as const;
