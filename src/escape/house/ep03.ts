import { n, say, type Friend, type Line } from '../../../shared/case';
import type { Topic } from './ep02';
import { place, type Level } from './level';
import type { Point, Rect } from './walk';

/** Episode 3, "유품 정리 중입니다". Coordinates are three quarters of public/escape/art/c3-map.webp: 1536 by 1152.
 * Rooms are sold and emptied as the night goes on, so the floor plan depends on what is known.
 * What must not reach the browser early (the cheeks, the attic, whose things were borrowed, every hint) is in worker/cases/103.ts. */
export type Has = (ids: string) => boolean;
export type Cast = Friend | 'dam';

/** What stands in each part of the house, and when it is carried out. */
const furniture: [until: string, ...Rect[]][] = [
  ['', [408, 218, 514, 302], [104, 250, 260, 298], [470, 152, 530, 216]], // attic: table, cushions, box
  ['L', [268, 420, 382, 548], [408, 482, 520, 558], [104, 466, 236, 676]], // bedroom: wardrobe, bedside table, bed
  ['M', [284, 330, 368, 522]], // the attic door behind the wardrobe
  ['U', [748, 300, 1008, 396], [634, 286, 706, 350], [704, 330, 748, 398], [850, 470, 906, 564], [998, 468, 1118, 564], [676, 560, 796, 616], [660, 660, 812, 722], [1036, 664, 1116, 754]], // living room
  ['K', [1226, 400, 1386, 490], [1390, 340, 1456, 488], [1278, 560, 1396, 652]], // kitchen
  ['J', [172, 860, 342, 976], [372, 860, 492, 934], [450, 1004, 498, 1046]], // bathroom
  ['U', [656, 852, 790, 926], [1058, 864, 1100, 932], [654, 1020, 740, 1066], [1118, 970, 1206, 1050]], // corridor, and the front door
  ['', [1364, 930, 1452, 1050], [1208, 1036, 1364, 1068]], // outside: the big box, the step
];
const walk: Rect[] = [
  [88, 170, 536, 330], [284, 320, 368, 530], // attic, its stairs
  [88, 520, 536, 740], [528, 626, 632, 712], // bedroom, its doorway
  [624, 300, 1136, 780], [1128, 600, 1228, 690], [1220, 420, 1460, 740], // living room, doorway, kitchen
  [838, 772, 922, 908], [640, 900, 1120, 1070], // the way to the corridor
  [512, 970, 648, 1050], [160, 900, 520, 1070], // doorway, bathroom
  [1112, 970, 1212, 1050], [1204, 900, 1464, 1070], // front door, outside
];
const rooms: Level['rooms'] = [
  { id: 'attic', name: '다락', at: [70, 50, 552, 420], pin: [312, 214] },
  { id: 'bed', name: '침실', at: [70, 400, 580, 760], pin: [384, 640] },
  { id: 'living', name: '거실', at: [608, 180, 1152, 790], pin: [880, 470] },
  { id: 'kitchen', name: '부엌', at: [1180, 300, 1480, 760], pin: [1340, 700] },
  { id: 'bath', name: '욕실', at: [150, 790, 560, 1090], pin: [340, 1010] },
  { id: 'hall', name: '복도', at: [560, 790, 1160, 1090], pin: [880, 1000] },
  { id: 'front', name: '집 앞', at: [1160, 790, 1480, 1090], pin: [1300, 1000] },
];
/** Rooms as painted, walls included: where the emptied house shows through, and the fact that empties each. */
export const cleared: { id: string; at: Rect; when: string }[] = [
  { id: 'bath', at: [136, 772, 545, 1086], when: 'J' }, { id: 'kitchen', at: [1196, 292, 1486, 752], when: 'K' }, { id: 'bed', at: [60, 392, 560, 756], when: 'L' },
  { id: 'living', at: [600, 176, 1158, 782], when: 'U' }, { id: 'hall', at: [640, 770, 1130, 1080], when: 'U' },
];
/** The narrow door where the wardrobe was. */
export const hatch: Rect = [272, 395, 380, 517];

const homes: Record<Cast, Point> = { dam: [1044, 430], si: [690, 500], min: [1056, 600], ye: [820, 372] };
/** Everybody gathers round the stage for the last item, and waits outside once it is over. */
const gathered: Record<Friend, Point> = { si: [796, 456], min: [704, 446], ye: [950, 520] };
const outside: Record<Friend, Point> = { si: [1240, 1000], min: [1332, 1012], ye: [1308, 930] };
export const cast = (has: Has): Partial<Record<Cast, Point>> => has('U') ? outside : has('P') ? { ...homes, ...gathered } : homes;

export function levelAt(has: Has): Level {
  const at = cast(has), room = has('U') ? 'front' : 'living';
  /** In the room until it is sold, then nothing but a mark on the floor. */
  const until = (sold: string, list: Level['places'], left: Level['places'][number]) => has(sold) ? [left] : list;
  return {
    art: 'c3-', rooms, hall: 'living', start: [886, 430], returned: [886, 430], waiting: '상자를 여는 중…',
    floor: { size: [1536, 1152], walk, block: furniture.flatMap(([gone, ...rects]) => gone && has(gone) ? [] : rects) },
    front: has('U') ? [] : [
      [660, [[643.4, 680], [643.4, 646], [647, 633], [654, 625.6], [662, 622.6], [673, 625.6], [675.6, 633], [680, 629.6], [790, 629.6], [793.6, 633], [797, 625.6], [806, 622.6], [816, 625.6], [822, 633], [825.4, 646], // sofa
        [825.4, 680], [822, 702], [811, 715], [804, 718], [797, 724], [790, 722], [678, 722], [672, 724], [665, 718], [660, 715], [649, 702]]],
      [1020, [[671.4, 1000], [671.4, 967], [674, 965], [721, 965], [724, 968], [724, 998], [736, 997.5], [740, 1002], [740.5, 1064], [654.6, 1064], [654.6, 1003], [658, 998]]], // boxes
    ],
    dark: { attic: [70, 50, 552, 356], front: [1186, 778, 1480, 1092] },
    tall: { dam: 84, si: 90, min: 92, ye: 98 },
    places: [
      ...(has('U') ? [] : [place('dam', '다담아 반장', room, homes.dam, [980, 440], 'dam')]),
      place('si', '{si}', room, at.si!, has('U') ? [1240, 1024] : has('P') ? [838, 446] : [760, 500], 'si'),
      place('min', '{min}', room, at.min!, has('U') ? [1288, 1014] : has('P') ? [704, 476] : [1000, 620], 'min'),
      place('ye', '{ye}', room, at.ye!, has('U') ? [1308, 958] : has('P') ? [950, 550] : [820, 416], 'ye'),
      ...until('U', [
        place('drawer', '거실 서랍장', 'living', [690, 268], [672, 372]),
        place('phones', '휴대폰 열 대', 'living', [736, 578], [828, 590]),
        place('monitor', '방송 모니터', 'living', [1076, 258], [1090, 330]),
        place('basket', '하자 바구니', 'living', [1076, 690], [1010, 716]),
        place('stage', '판매 무대', 'living', [930, 330], [930, 420]),
      ], place('bare-living', '무대가 있던 자리', 'living', [880, 340], [880, 380])),
      ...until('K', [
        place('sink', '싱크대', 'kitchen', [1290, 420], [1300, 512]),
        place('fridge', '냉장고', 'kitchen', [1424, 400], [1424, 504]),
        place('table', '식탁', 'kitchen', [1336, 590], [1336, 680]),
      ], place('bare-kitchen', '냉장고 자국', 'kitchen', [1424, 430], [1424, 504])),
      ...until('J', [
        place('basin', '세면대', 'bath', [412, 860], [412, 946]),
        place('tub', '욕조', 'bath', [256, 900], [256, 992]),
        place('scale', '체중계', 'bath', [474, 1010], [424, 1026]),
      ], place('bare-bath', '욕조 자국', 'bath', [256, 930], [256, 992])),
      ...until('L', [
        place('night', '머리맡 탁자', 'bed', [464, 500], [464, 574]),
        place('closet', '옷장', 'bed', [324, 470], [324, 562]),
        place('bed', '침대', 'bed', [170, 560], [258, 620]),
      ], place('bare-bed', '침대 자국', 'bed', [170, 590], [196, 620])),
      ...(has('L') && !has('M') ? [place('hatch', '다락문', 'bed', [325, 455], [325, 548])] : []),
      place('roster', '출근부', 'hall', [1000, 830], [1000, 910]),
      ...(has('U') ? [] : [
        place('shoes', '신발장', 'hall', [722, 876], [722, 942]),
        place('boxes', '이사 상자', 'hall', [696, 1000], [762, 1000]),
        place('door', '현관문', 'hall', [1120, 1000], [1094, 1010]),
      ]),
      place('wall', '벽의 사진', 'attic', [170, 130], [170, 196]),
      place('size', '파란 종이', 'attic', [274, 130], [274, 196]),
      place('memo', '벽의 쪽지', 'attic', [446, 118], [420, 198]),
      place('wallet', '다락 탁자', 'attic', [462, 240], [390, 264]),
      place('cushions', '방석 세 개', 'attic', [182, 262], [182, 230]),
      place('mail', '우편함', 'front', [1250, 860], [1244, 926]),
      place('big', '특대 상자', 'front', [1408, 970], [1346, 972]),
      place('steps', '돌계단', 'front', [1286, 1050], [1286, 1024]),
    ],
  };
}

/** The four photos taken before the clearing. Boxes are on the picture's own scale, 800 by 600. */
export interface Thing { name: string; at: Rect; /** Not in the room any more. */ gone?: true; fact?: string; says: string }
export const photos: { room: string; fact: string; things: Thing[] }[] = [
  { room: '거실', fact: 'C', things: [
    { name: '벽 고리', at: [468, 146, 566, 274], gone: true, says: '다락 열쇠가 없다. 고리만 남았다.' },
    { name: '액자', at: [110, 15, 365, 310], fact: '2', says: '빈 액자는 그대로다. 그런데 정리 전 사진에서도 비어 있다. 내 사진은 누가 먼저 가져갔다.' },
    { name: '전화기', at: [418, 283, 615, 400], says: '전화기는 그대로다. 걸려 온 전화가 없는 것도 그대로다.' },
    { name: '스탠드', at: [625, 200, 780, 398], says: '스탠드는 그대로다. 값표만 새로 생겼다.' },
    { name: '꽃병', at: [75, 315, 215, 440], says: '꽃병은 그대로다. 서류상으로는 꽃이 나보다 오래 살았다.' },
    { name: '꽃 그림', at: [700, 20, 800, 190], says: '꽃 그림은 그대로다. 아직 살 사람이 없나 보다.' },
  ] },
  { room: '부엌', fact: 'D', things: [
    { name: '벽의 병따개', at: [580, 135, 680, 300], gone: true, says: '병따개가 없다. 자석 자국만 동그랗게 남았다.' },
    { name: '컵 세 개', at: [410, 350, 645, 455], fact: '3', says: '컵 세 개는 그대로다. 그런데 나는 혼자 산다. 컵은 셋 다 방금 씻은 것처럼 젖어 있다.' },
    { name: '주전자', at: [40, 272, 205, 450], says: '주전자는 그대로다. 아직 미지근하다. 나는 오늘 물을 끓인 적이 없는데.' },
    { name: '화분', at: [650, 310, 800, 450], says: '화분은 그대로다. 유품 중에 유일하게 자라고 있다.' },
    { name: '양념통', at: [110, 30, 300, 140], says: '양념통은 그대로다. 소금은 끝까지 짜게 군다.' },
    { name: '접시와 도마', at: [305, 0, 450, 140], says: '접시와 도마는 그대로다. 칼은 원래 없었나?' },
  ] },
  { room: '욕실', fact: 'E', things: [
    { name: '고무 오리', at: [82, 205, 204, 325], gone: true, says: '고무 오리가 없다. 목욕할 때 유일하게 맞장구쳐 주던 친구다.' },
    { name: '분홍 접시', at: [622, 345, 775, 425], gone: true, says: '손톱깎이가 없다. 분홍 접시만 남았다.' },
    { name: '칫솔', at: [500, 215, 592, 355], says: '칫솔은 그대로다. 이건 정말 다행이다.' },
    { name: '거울', at: [312, 0, 580, 205], says: '거울은 그대로다. 비친 얼굴도 그대로다. 아직은 곰 인형이 아니다.' },
    { name: '수건', at: [610, 110, 745, 195], says: '수건은 그대로다. “〈영영상조〉 개업 기념”도 그대로다. 언제 받았더라.' },
  ] },
  { room: '침실', fact: 'F', things: [
    { name: '알람 시계', at: [226, 160, 400, 392], gone: true, says: '알람 시계가 없다. 덕분에 오늘은 지각할 일도 없다.' },
    { name: '물컵', at: [404, 280, 488, 392], says: '물컵은 그대로다. 먼지도 그대로다.' },
    { name: '책', at: [492, 293, 702, 387], says: '책은 그대로다. 23쪽에 꽂힌 책갈피도 작년부터 그대로다.' },
    { name: '커튼', at: [340, 0, 510, 155], says: '커튼은 그대로다. 떼다가 말았는지 고리 하나가 빠져 있다.' },
    { name: '달', at: [620, 20, 730, 120], says: '달은 그대로다. 달은 못 떼 간다.' },
  ] },
];

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const pic = (name: string, lines: Line[]) => lines.map(line => ({ ...line, pic: name }));

export const opening: Line[] = [
  ...pic('open', [
    n('새벽 1시 10분, 모루의 집. 상자 뚜껑이 열리자 조명이 얼굴로 쏟아졌다.', { sound: 'door' }),
    say('ye', '여러분, 방금 도착했어요! 오늘의 마지막 상품, 고인을 꼭 닮은 곰 인형!', 2),
    moru('…여기 우리 집인데.'),
    say('dam', '화면 밖에서는 말씀하셔도 돼요. 화면에 잡히시면 인형이시고요.'),
    say('dam', '〈싹다정리〉 반장 다담아입니다. 추억까지 깔끔하게.', 2),
    say('min', '착불 운임 3만 원. 받는 분이 곰 인형이라 못 냈어. 그래서 업체 상품이 됐어. 규정이야.'),
    say('si', '우리는 너 구하러 왔는데, 알바로 뽑혔어. 흐어엉, 시급이 좋아.'),
  ]),
  n('집은 통째로 팔리는 중이고, 마지막 순서는 모루다. 그 전에 지갑을 찾아야 한다. 살아 있다고 우기려면 신분증이 필요하다.', { pic: 'cover' }),
];

/** First look, then what a second look says. */
export const looks: Record<string, { fact: string; pic?: string; lines: Line[]; again: Line[] }> = {
  roster: { fact: 'G', pic: 'roster', lines: [
    n('“다담아 · 출근 23:00 · 120g.”', { name: '출근부' }),
    n('“퇴근 몸무게는 출근 몸무게와 같아야 합니다. 저희는 빈손으로 왔다 빈손으로 갑니다.”', { name: '출근부' }),
    moru('인생관인 줄 알았는데 근무 규정이네.'),
    n('그 밑에 세 줄이 더 있다. “{si} · 알바.” “{min} · 알바.” “{ye} · 알바(메인).” 직함은 본인이 적은 것 같다.'),
  ], again: [n('“다담아 · 출근 23:00 · 120g. 퇴근 몸무게는 출근 몸무게와 같아야 합니다.”', { name: '출근부' })] },
  scale: { fact: 'I', lines: [
    n('욕실 체중계다. 1그램도 안 봐줘서 구석에 두고 살았다.'),
    n('방송 순서표가 붙어 있다. “다음 상품: 체중계. 시연자: 미정.”'),
    moru('볼이 유난히 묵직한 분을 한 분 아는데.'),
  ], again: [n('“시연자: 미정.” 진행자는 {ye}. 시연은 진행자가 시키면 된다.')] },
  basket: { fact: 'Q', pic: 'basket', lines: [
    n('“하자 상품. 빌린 물건은 유품이 아닙니다. 주인이 찾아가지 않으면 덤으로 드립니다.”'),
    n('하늘색 우산, 만두 찜기, 마이크, 도서관 책, 옆집 화분. 전부 빌려 놓고 안 돌려준 것들이다.'),
    n('우산 손잡이에 얇은 양파 껍질이 붙어 있다. 찜기에는 3,800원 딱지, 마이크에는 큐 카드 반쪽이 붙어 있다.'),
    moru('내가 이런 사람이었구나. 유품을 정리하면 인격이 나온다더니.'),
  ], again: [n('우산에는 양파 껍질, 찜기에는 3,800원 딱지, 마이크에는 큐 카드 반쪽. 책은 도서관, 화분은 옆집 것이다.')] },
  big: { fact: 'Z', lines: [
    n('지하에서 본 특대 상자가 집 앞까지 따라왔다. “음식 아님. 진짜 아님.” 글씨가 세 가지다.'),
    moru('안 물어봤는데.'),
    n('귀를 대 봤다. 아무 소리도 안 난다. 달콤한 냄새는 조금 난다.'),
  ], again: [n('“음식 아님. 진짜 아님.” 두 번 말하면 더 궁금해진다.')] },
};

const bareAll = (text: string, reply: string) => [n(text), moru(reply)];
export const asides = {
  letter: pic('c1-letter', [n('“오●● 귀하.” 아직 못 전한 봉투다. 이 집에서 유일하게 값표가 안 붙은 종이다.')]),
  warm: [n('고이 실장이 상자에 넣어 준 손난로. 35그램. 아직 따뜻하다.'), moru('죽은 다음에 받은 첫 선물이네.')],
  snaps: [n('정리 전에 찍은 사진 네 장. 거실, 부엌, 욕실, 침실이다. 그 방에 가서 나란히 놓고 봐야 한다.')],
  list: pic('table', [n('다락 열쇠 35g · 고무 오리 28g · 병따개 19g\n알람 시계 46g · 손톱깎이 12g', { name: '감정표' }), n('여백에 작은 글씨. “추억은 무게가 없어서 0원.”')]),
  key: [n('다락 열쇠. 오래 물고 계셨는지 이 자국이 살짝 났다.')],
  wallet: pic('wallet', [n('모루의 지갑이다. 신분증은 아직 안 펴 봤다. 현금 칸은 확인했다. 확인할 것이 없었다.')]),
  early: [n('뭔가 허전하다. 그런데 뭐가 없어졌는지 생각이 안 난다. 매일 봐서 안 봤나 보다.'), moru('정리하기 전 사진이라도 있으면 좋겠는데.')],
  five: [moru('없어진 건 작은 것 다섯 개. 반장님 조끼에는 주머니가 하나뿐이던데.'), moru('그리고 요즘 다락에서 발소리가 났지. 쥐인 줄 알았는데, 쥐는 컵을 안 쓰잖아.')],
  phones: [n('휴대폰 열 대가 같은 방송을 보며 같은 하트를 누르고 있다.'), say('si', '바람잡이용이야. 손가락이 열 개라 열 대까지 맡았어. 발가락은 양심상 안 썼어.', 2)],
  phonesNine: pic('phones', [n('아홉 대. 빈자리 하나는 지금 모루의 등 뒤에 있다.')]),
  stage: [n('창가에 판매 무대가 생겼다. 원래는 빨래를 널던 자리다.'), n('“마지막 상품: 곰 인형. 고인 닮음. 교환·환불은 하자 세 건부터.”')],
  fridge: [n('냉장고 위에 빈 도시락통이 있다. “낱개 판매.” 냉장고 안에는 김치와 각오만 있었는데, 김치는 벌써 팔렸다.')],
  table: [n('식탁에 접시가 하나 나와 있다. 혼자 사는 집다운 식탁인데, 의자 밑에 과자 부스러기가 세 군데로 나뉘어 있다.')],
  tub: [n('욕조에 물이 받아져 있다. “시연용입니다. 들어가지 마세요.”'), moru('내 욕조인데 나만 못 들어가네.')],
  closet: [n('옷장이다. 혼자서는 한 번도 못 밀어 봤다. 뒤쪽 벽에서 찬 바람이 조금 새어 나온다.')],
  bed: [n('이불에 값표가 붙어 있다. “사용감 많음. 과자 부스러기는 덤.”'), moru('덤까지 세어 주시다니.')],
  shoes: [n('신발장이 비었다. 남은 한 켤레는 지금 신고 있다. 그래서 아직 안 팔렸다.')],
  boxes: [n('이사 상자 두 개. “추억 1”, “추억 2.” 무게 칸에는 둘 다 0원이라고 적혀 있다.'), moru('무게 칸에 왜 원을 쓰지.')],
  door: [n('현관문에 안내문이 붙어 있다. “상품은 배송으로만 나갑니다. 걸어 나가시면 도난으로 처리됩니다.”'), moru('내가 나를 훔치는 거네.')],
  cushions: [n('방석 세 개가 전부 엉덩이 모양으로 꺼져 있다. 하나는 축축하고 양파 냄새가 난다. 하나에는 100원이 떨어져 있다.'), moru('하나는 무대 쪽으로 돌아앉아 있고.')],
  mail: [n('우편함에 “부재중” 쪽지가 석 장.'), moru('내가 붙이던 건데, 내 집에 붙은 건 처음 보네.')],
  'bare-bath': bareAll('욕조가 있던 자리만 하얗다. 타일 사이 물때는 안 팔렸다.', '이 집에서 제일 오래 남을 게 물때라니.'),
  'bare-kitchen': bareAll('벽에 냉장고 모양이 남았다. 냉장고보다 자국이 더 크다.', '저 뒤가 저렇게 더러웠구나.'),
  'bare-bed': bareAll('침대가 있던 바닥에 양말 한 짝. 작년에 찾다가 포기한 것이다.', '여기 있었네. 나머지 한 짝은 버렸는데.'),
  'bare-living': bareAll('무대도 소파도 없다. 말을 하면 소리가 돌아온다.', '돌아온 건 소리뿐이네.'),
  walletLater: [n('탁자 위에 뭐가 있다. 그 전에 벽부터 봐야겠다. 벽이 자꾸 말을 거는 것 같다.')],
  attic: [n('벽에 사진과 쪽지가 빼곡하다. 전부 아는 사람 이야기다. 정확히는, 모루 이야기다.')],
  steps: [n('넷이 앉기에 딱 맞는 돌계단이다.')],
} satisfies Record<string, Line | Line[]>;

/** Between the cheers. In the order the three come up to praise the toy. */
export const praise: { who: Friend; text: string }[] = [
  { who: 'si', text: '이 곰은요, 비가 오면 자기가 맞고 저를 씌워 줘요!' },
  { who: 'min', text: '밥값을 1원 단위까지 나눠 내는 곰이야. 가점.' },
  { who: 'ye', text: '무대 체질이에요, 여러분! 아까부터 미동도 없어요!' },
];
/** What can be read off each borrowed thing, in the order of `borrowed`. */
export const traces = ['손잡이에 양파 껍질', '3,800원 딱지가 그대로', '큐 카드 반쪽이 붙어 있음', '반납일이 3년 전', '옆집 문패가 꽂혀 있음'];

/** The show's own chat, longer the further the night goes. */
const chatter: [after: string, who: string, text: string][] = [
  ['', '잠안와요', '새벽 1시에 유품 방송이라니. 잠이 더 안 와요.'], ['', '17호입주민', '전기장판도 파시나요. 방이 좀 추워서요.'], ['', '고이모심', '곰 인형은 예약 가능합니까?'],
  ['J', '잠안와요', '반장님 볼에서 꽥 소리 났는데 저만 들었나요.'], ['J', '고이모심', '출발했습니다.'],
  ['K', '17호입주민', '냉장고 샀어요. 둘 데는 없어요.'], ['K', '고이모심', '신호에 걸렸습니다. 신호는 지킵니다.'],
  ['L', '잠안와요', '옷장 뒤에 문 있는 거 보신 분?'], ['L', '고이모심', '골목입니다.'],
  ['P', '잠안와요', '인형이 왜 땀을 흘려요?'], ['P', '고이모심', '현관 앞입니다. 신발부터 정리하고 있습니다.'],
];
export const chat = (has: Has) => chatter.filter(([after]) => has(after)).map(([, who, text]) => ({ who, text }));

export const talks: Record<Cast, { hello: (has: Has) => Line; topics: Topic[] }> = {
  dam: {
    hello: has => has('P') ? say('dam', '방송 중이에요, 상품님. 상품은 말이 없으셔야 비싸져요.', 1)
      : has('L') ? say('dam', '볼이 따뜻하니까 일이 잘되네요. 다락은 안 올라가요. 발소리가 세 쌍이라서요.', 2)
        : has('K') ? say('dam', '열쇠는 여기 잘 있어요. 같은 무게만 주시면 돼요. 유품 말고요.')
          : has('A') ? say('dam', '더 구경하세요. 구경은 무료예요. 만지시면 상담으로 넘어가고요.', 2)
            : say('dam', '어서 오세요, 상품님. 추억까지 깔끔하게, 〈싹다정리〉입니다.', 2),
    topics: [
      { id: 'home', ask: '저기, 여기 제 집인데요', fact: 'A', lines: [
        say('dam', '집이었죠. 고인은 소유권이 없으세요. 구경은 되시고요.', 2),
        moru('제 지갑도 구경할 수 있을까요?'),
        say('dam', '지갑은 목록에 없어요. 저희는 유품에 절대 손 안 댑니다. …꽥.', 1, { sound: 'quack' }),
        moru('방금 꽥이라고 하셨어요?'),
        say('dam', '기침이에요. 여기, 정리 전에 찍은 사진 네 장이요. 사진이랑 다르면 말씀하세요.', 1),
        say('dam', '다를 리가 없지만요. …짤랑.', 1),
        n('정리 전 사진 네 장을 받았다. 거실, 부엌, 욕실, 침실.', { sound: 'pickup' })] },
      { id: 'cheek', ask: '볼이 많이 부으셨네요', needs: 'A', until: 'K', lines: [
        say('dam', '체질이에요. 일이 많으면 붓고, 퇴근하면 빠져요.', 1),
        moru('퇴근하면요?'),
        say('dam', '퇴근 몸무게가 출근 때랑 같아야 하거든요. 회사 규정이에요. 출근부는 현관 쪽 벽에 있고요.')] },
      { id: 'defect', ask: '저 바구니는 뭐예요?', needs: 'A', lines: [
        say('dam', '빌리신 물건이요. 빌린 물건은 유품이 아니거든요. 업계에서는 ‘하자’라고 불러요.'),
        moru('하자가 있으면 어떻게 돼요?'),
        say('dam', '써 보신 분이 인정하면 접수돼요. 세 건이면 반품이고요. 개업하고 한 번도 없었어요.', 2)] },
      { id: 'swap', ask: '열쇠, 그냥 주시면 안 돼요?', needs: 'K', until: 'L', lines: [
        say('dam', '한쪽만 비면 넘어진다니까요. 보세요, 지금도 살짝 기울었죠.', 1),
        say('dam', '열쇠랑 똑같은 무게로 주세요. 유품은 저희 거니까 안 되고, 돌아가신 뒤에 받으신 거면 돼요.'),
        moru('죽은 다음에 뭘 받은 사람이 있겠어요?'),
        say('dam', '그러니까요. 저도 처음 말해 보는 조건이에요.', 2)] },
      { id: 'night', ask: '이런 일을 왜 새벽에 하세요?', until: 'P', lines: [
        say('dam', '새벽에는 다들 외로워서 뭐든 사세요. 저는 야행성이고요. 서로 좋은 거죠.', 2),
        moru('유족은 안 기다리세요?'),
        say('dam', '유족 동의서는 받았어요. 세 분이 서명하셨는데요. 한 분은 우시느라 번졌고요.')] },
    ],
  },
  si: {
    hello: has => has('U') ? say('si', '나 2만 7천 원 있는 사람이야. 뭐 먹고 싶어? 2만 7천 원 안에서.', 2)
      : has('P') ? say('si', '모루야, 걱정 마! 내가 칭찬 많이 해 줄게! 진짜 많이!', 2)
        : say('si', '모루야! 살아서 왔구나! 아니, 배송돼서 왔구나! 흐어엉.', 0),
    topics: [
      { id: 'umbrella', ask: '뭐 잃어버린 거 있어?', fact: 'B', until: 'S', lines: [
        say('si', '우산. 하늘색이고, 손잡이에서… 향이 나. 눈물 나는 향.', 1),
        moru('누구한테 빌려줬는데?'),
        say('si', '그게 기억이 안 나. 그래서 장마 내내 맞고 다녔어. 괜찮아, 비인지 눈물인지 아무도 몰랐어.', 0)] },
      { id: 'job', ask: '알바는 할 만해?', until: 'P', lines: [
        say('si', '하트를 눌러. 계속 눌러. 손가락이 열 개라 열 대 맡았어.', 2),
        moru('구하러 왔다며.'),
        say('si', '구하려고 돈을 모으는 거야. 너 지금 3만 원이잖아. 나 2천 원 있고.', 1)] },
      { id: 'buy', ask: '나 좀 사 주면 안 돼?', needs: 'A', until: 'P', lines: [
        say('si', '사고 싶어! 근데 잔액이 2천 원이야.', 0),
        moru('3만 원은 비싼 것도 아니잖아.'),
        say('si', '방금 고이모심 님이 문의하셨어. 너 이제 비싸질 거야. 축하해. 흐어엉.', 0)] },
    ],
  },
  min: {
    hello: has => has('U') ? say('min', '정산 끝. 너는 반품 1건, 집은 완판. 축하할 일인지는 계산이 안 돼.', 2)
      : has('P') ? say('min', '칭찬은 값을 올려. 하자는 값을 내려. 너는 지금 칭찬이 너무 많아.', 1)
        : say('min', '왔네. 감정 중이야. 물건 감정. 네 감정은 아니고.'),
    topics: [
      { id: 'list', ask: '감정표 좀 보여 줘', fact: 'H', needs: 'A', lines: [
        ...pic('table', [
          n('다락 열쇠 35g · 고무 오리 28g · 병따개 19g\n알람 시계 46g · 손톱깎이 12g', { name: '감정표' }),
          say('min', '그 밖에 412줄 더 있어. 추억은 무게가 안 나가서 0원이고.'),
          moru('내 추억이 0원이야?'),
          say('min', '부가세 별도.', 2),
        ]),
        moru('이 손난로는 표에 없네?'),
        say('min', '그건 네가 죽은 다음에 받았잖아. 고인 것이 아니라 네 거야. 35그램.'),
        say('min', '사본 줄게. 한 장에… 아니야. 이번 한 번만 무료.', 1, { sound: 'pickup' })] },
      { id: 'steamer', ask: '뭐 잃어버린 거 있어?', fact: 'V', until: 'T', lines: [
        say('min', '만두 찜기. 3,800원. 딱지도 안 뗐어.', 1),
        moru('누구한테 빌려줬는데?'),
        say('min', '기록이 없어. 작년 가계부에 딱 한 줄이 비어. 그 한 줄 때문에 아직도 새벽에 깨.', 1)] },
      { id: 'own', ask: '왜 내 집을 네가 감정해?', until: 'P', lines: [
        say('min', '남이 하면 싸게 쳐.', 0),
        moru('…고마운 거야, 이거?'),
        say('min', '고마우면 100원.', 2)] },
    ],
  },
  ye: {
    hello: has => has('U') ? say('ye', '오늘 방송 레전드였어. 주인공이 반품되는 결말은 처음이야!', 2)
      : has('P') ? say('ye', '지금이 클라이맥스야! 모루야, 표정 좋아! 아무 표정도 없어!', 2)
        : say('ye', '오늘의 진행을 맡은 저예요! 원래 하시던 분은 자기 물건을 사고 그만두셨대.', 2),
    topics: [
      { id: 'mic', ask: '뭐 잃어버린 거 있어?', fact: 'X', until: 'U', lines: [
        say('ye', '마이크! 내 보라색 마이크! 작년 그날 이후로 없어.', 0),
        moru('그날?'),
        say('ye', '아니, 그냥… 어떤 날. 큐 카드도 반쪽만 남았어. 누구한테 빌려줬는지 기억이 안 나.', 1)] },
      { id: 'next', ask: '다음 상품은 뭐야?', until: 'J', lines: [
        say('ye', '욕실의 꽃, 체중계! 올라가면 진실만 말하는 상품이지!', 2),
        moru('누가 올라가는데?'),
        say('ye', '시연자는 아직 못 구했어. 욕실 사진이랑 체중계 한번 보고 와. 무대는 알고 서야지.')] },
      { id: 'voice', ask: '마이크도 없이 진행해?', until: 'P', lines: [
        say('ye', '배에서 나오는 소리로 하는 거야. 5층까지 들려.', 2),
        moru('새벽 1시인데?'),
        say('ye', '그래서 시청자가 느는 거야. 다들 깼거든.', 1)] },
    ],
  },
};

/** The notebook. What people said on one side, what things say on the other. */
export const notes: { id: string; from: 'talk' | 'thing'; title: string; text: string }[] = [
  { id: 'A', from: 'talk', title: '다담아 반장', text: '유품에는 절대 손 안 댄다고 한다. 말하다가 꽥, 짤랑 소리가 난다. 지갑은 목록에 없다.' },
  { id: 'H', from: 'talk', title: '{min}의 감정표', text: '다락 열쇠 35g, 고무 오리 28g, 병따개 19g, 알람 시계 46g, 손톱깎이 12g. 손난로는 35g이고 내 것이다.' },
  { id: 'K', from: 'talk', title: '맞바꾸기', text: '다락 열쇠 35g을 돌려받으려면 같은 무게를 줘야 한다. 유품은 안 되고, 죽은 뒤에 받은 것만 된다.' },
  { id: 'B', from: 'talk', title: '{si}의 우산', text: '하늘색. 손잡이에서 눈물 나는 향이 난다. 누구한테 빌려줬는지 기억이 안 난다.' },
  { id: 'V', from: 'talk', title: '{min}의 찜기', text: '3,800원. 딱지도 안 뗐다. 작년 가계부에 딱 한 줄 비어 있다.' },
  { id: 'X', from: 'talk', title: '{ye}의 마이크', text: '작년 ‘그날’ 이후로 없다. 큐 카드가 반쪽만 남았다.' },
  { id: '1', from: 'talk', title: '번진 봉투', text: '유품이 아니라 배송 중인 물건이다. 받을 분이 받아야 끝난다.' },
  { id: 'C', from: 'thing', title: '거실 사진', text: '다락 열쇠가 없어졌다.' },
  { id: 'D', from: 'thing', title: '부엌 사진', text: '병따개가 없어졌다.' },
  { id: 'E', from: 'thing', title: '욕실 사진', text: '고무 오리와 손톱깎이가 없어졌다.' },
  { id: 'F', from: 'thing', title: '침실 사진', text: '알람 시계가 없어졌다.' },
  { id: '2', from: 'thing', title: '빈 액자', text: '정리하기 전부터 비어 있었다. 내 사진을 누가 먼저 가져갔다.' },
  { id: '3', from: 'thing', title: '컵 세 개', text: '혼자 사는 집인데 컵 세 개가 방금 씻은 듯 젖어 있다.' },
  { id: 'G', from: 'thing', title: '출근부', text: '다담아 반장은 출근할 때 120g. 퇴근할 때도 같아야 한다.' },
  { id: 'J', from: 'thing', title: '체중계 시연', text: '다담아 반장은 지금 202g.' },
  { id: 'Q', from: 'thing', title: '하자 바구니', text: '우산에 양파 껍질, 찜기에 3,800원 딱지, 마이크에 큐 카드 반쪽. 책은 도서관, 화분은 옆집 것.' },
  { id: 'N', from: 'thing', title: '벽의 사진', text: '전부 내 뒷모습이다. “동선 확인 완료.” 분홍색 끈이 달려 있다.' },
  { id: 'O', from: 'thing', title: '파란 종이', text: '머리 52, 키 118, 발 24. 뾰족한 모자는 “꼭 씌울 것.”' },
  { id: 'R', from: 'thing', title: '벽의 쪽지', text: '12시에 불부터 끈다. 칼은 누가 챙긴다. {si이} 묶는다. 끝나면 흔적 없이 치운다. 서명이 셋이다.' },
  { id: 'P', from: 'thing', title: '지갑', text: '“본인 확인용”이라고 적힌 종이 위에 있었다.' },
  { id: 'Z', from: 'thing', title: '특대 상자', text: '음식 아님. 진짜 아님. 달콤한 냄새가 난다.' },
];
export const rules: [string, string][] = [
  ['고인은 소유권이 없다. 구경은 된다', 'A'], ['빌린 물건은 유품이 아니라 ‘하자’다', 'Q'], ['죽은 뒤에 받은 것은 본인 것이다', 'H'], ['하자는 써 본 사람이 인정해야 접수된다. 세 건이면 반품', 'P'],
];
