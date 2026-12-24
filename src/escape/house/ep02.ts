import { n, say, type Friend, type Line } from '../../../shared/case';
import type { Beat } from './chief';
import { place, type Level } from './level';
import type { Floor, Point, Rect } from './walk';

/** Episode 2, "안치실에서는 조용히". Coordinates are three quarters of public/escape/art/c2-map.webp: 1536 by 1152.
 * What must not reach the browser early (the form that passes, what is overheard, every hint) is in worker/cases/102.ts. */
const floor: Floor = {
  size: [1536, 1152],
  walk: [
    [72, 170, 555, 366], [437, 350, 513, 500], // cold room, its doorway
    [630, 168, 1014, 366], [743, 350, 824, 500], // dispatch, its doorway
    [1096, 194, 1464, 366], [1115, 350, 1194, 500], // dock, its doorway
    [333, 472, 1203, 772], // the corridor around the garden
    [504, 760, 574, 920], [168, 900, 660, 1058], // wreath store
    [955, 760, 1028, 920], [873, 900, 1368, 1058], // machine room
  ],
  block: [
    [322, 133, 380, 207], [73, 216, 133, 309], [86, 309, 201, 368], [481, 62, 554, 218],
    [639, 100, 755, 217], [635, 262, 701, 368], [886, 174, 1285, 265],
    [1096, 296, 1153, 376], [1326, 310, 1381, 368], [1387, 262, 1460, 368],
    [333, 471, 402, 528], [585, 440, 703, 497], [870, 440, 991, 497], [1148, 471, 1204, 532], [446, 560, 1091, 722],
    [168, 895, 465, 918], [602, 880, 648, 918], [172, 936, 246, 1060], [300, 988, 370, 1052], [545, 944, 654, 1062],
    [873, 895, 941, 915], [876, 962, 941, 1058], [939, 998, 986, 1060], [1178, 895, 1364, 962],
  ],
};
/** Rooms with a lamp, in the order they stand on the breaker panel. The other two rooms have none. */
export const lamps = ['cold', 'ship', 'dock', 'ring'] as const;
export type Lamp = typeof lamps[number];
/** Everything drawn as indoors, so the night falls only there. */
export const shell: Record<string, Rect> = {
  cold: [58, 48, 570, 392], ship: [612, 48, 1032, 392], dock: [1078, 48, 1480, 392], ring: [310, 392, 1226, 776],
  wreath: [150, 776, 678, 1092], machine: [856, 776, 1388, 1092],
};
export const beat: Beat = {
  home: [700, 746],
  lamps: { cold: [shell.cold!], ship: [shell.ship!], dock: [shell.dock!], ring: [shell.ring!] },
  rounds: {
    cold: [[474, 300], [280, 250], [250, 340], [420, 330]],
    ship: [[784, 320], [800, 230], [840, 300], [740, 320]],
    dock: [[1240, 330], [1320, 226], [1290, 320], [1200, 340]],
    // Away from whoever comes out of the cold room, so that following him is the way across.
    ring: [[768, 746], [1146, 746], [1124, 530], [780, 528], [420, 530], [400, 746]],
  },
  screens: [[446, 560, 1091, 722]],
  floor: floor.walk,
};

const rooms: Level['rooms'] = [
  { id: 'cold', name: '안치실', at: [60, 40, 570, 400], pin: [316, 262] },
  { id: 'ship', name: '발송실', at: [612, 40, 1032, 400], pin: [822, 288] },
  { id: 'dock', name: '하역장', at: [1078, 40, 1480, 400], pin: [1268, 292] },
  { id: 'wreath', name: '화환 창고', at: [150, 790, 680, 1100], pin: [404, 976] },
  { id: 'machine', name: '기계실', at: [856, 790, 1390, 1100], pin: [1110, 980] },
  { id: 'ring', name: '복도', at: [310, 380, 1226, 800], pin: [768, 750] },
];
/** Who is about in this episode. */
export type Cast = Friend | 'han';
export const homes: Record<Cast, Point> = { han: [351, 236], si: [250, 300], min: [1206, 1010], ye: [470, 1002] };
/** The performer waits by the belt once the lesson is over. */
export const backstage: Point = [846, 318];

const places: Level['places'] = [
  place('han', '오한기', 'cold', [351, 140], [422, 262], 'han'),
  place('si', '{si}', 'cold', [250, 200], [322, 312], 'si'),
  place('min', '{min}', 'machine', [1206, 910], [1136, 1006], 'min'),
  place('ye', '{ye}', 'wreath', [470, 900], [402, 1008], 'ye'),
  place('one', '1번 칸', 'cold', [105, 85], [112, 186]),
  place('spare', '18호 서랍', 'cold', [413, 147], [412, 188]),
  place('fridge', '냉장고', 'cold', [518, 130], [518, 240]),
  place('phone-cold', '벽 전화', 'cold', [461, 131], [460, 188]),
  place('scale', '접수 저울', 'ship', [698, 132], [698, 238]),
  place('blank', '반출증 용지', 'ship', [668, 296], [722, 320]),
  place('board', '트럭 시간표', 'ship', [818, 110], [800, 188]),
  place('phone-ship', '벽 전화', 'ship', [994, 109], [868, 188]),
  place('belt', '컨베이어', 'ship', [936, 206], [926, 288]),
  place('shutter', '하역장 셔터', 'dock', [1371, 118], [1392, 214]),
  place('phone-dock', '벽 전화', 'dock', [1247, 109], [1304, 214]),
  place('garden', '유리 정원', 'ring', [768, 640], [768, 540]),
  place('stairs', '위층 계단', 'ring', [292, 630], [352, 632]),
  place('ribbons', '화환 리본', 'wreath', [354, 830], [330, 936]),
  place('phone-wreath', '벽 전화', 'wreath', [482, 849], [484, 928]),
  place('box', '특대 상자', 'wreath', [598, 1002], [528, 1034]),
  place('breaker', '배전반', 'machine', [1116, 855], [1116, 918]),
];
export const level: Level = { art: 'c2-', floor, front: [], rooms, hall: 'ring', dark: {}, places, start: [372, 330], returned: [420, 214], waiting: '지하로 내려가는 중…',
  tall: { han: 90, si: 90, min: 92, ye: 98, goi: 106 } };

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const pic = (name: string, lines: Line[]) => lines.map(line => ({ ...line, pic: name }));

export const opening: Line[] = [
  n('밤 12시 30분, 〈영영상조〉 지하 안치실. 서랍 열여덟 칸 가운데 하나가 안에서 스르륵 열렸다.', { pic: 'open', sound: 'drawer' }),
  n('분홍 슬리퍼가 먼저 나왔다. 그다음에 머그잔이 나왔다. 주인은 제일 나중에 나왔다.', { pic: 'open' }),
  say('han', '이 시간에 손님이라니. 17호 오한기예요. 집들이는 처음이라 과자가 없네요.', 2, { pic: 'open' }),
  moru('…살아 계신 거죠?', { pic: 'open' }),
  say('han', '네. 서류로는 3년 전에 돌아가셨고요. 정정에 영업일 7일이 걸린다는데, 발인이 먼저였어요.', 0, { pic: 'open' }),
  say('han', '그래도 살 만해요. 보증금 없고, 시원하고, 이웃이 정말 조용해요.', 2, { pic: 'open' }),
  n('현관문은 다시 잠겼고, 위층에는 고이 실장의 차가 기다린다. 나갈 길은 이 지하에서 찾아야 한다.', { pic: 'cover' }),
];

/** First look, then what a second look says. */
export const looks: Record<string, { fact: string; pic?: string; lines: Line[]; again: Line[] }> = {
  blank: { fact: 'F', lines: [
    n('포장대 위에 반출증 용지가 한 묶음 있다. 한 장을 뜯었다.', { sound: 'pickup' }),
    n('빈칸은 네 개. 품명, 보내는 이, 받는 곳, 운임. 맨 아래에는 대표 오래오의 서명이 미리 찍혀 있다.'),
    moru('결재부터 하고 내용은 나중에 쓰는 회사네.'),
  ], again: [n('한 장이면 충분하다. 종이도 회사 재산이다.')] },
  board: { fact: 'G', pic: 'board', lines: [
    n('00:40 꽃시장 · 화환\n01:00 고인 자택 · 유품\n03:00 소각장 · 폐기물', { name: '트럭 시간표' }),
    n('“운임은 선불 3만 원. 착불은 받는 분이 냅니다.”'),
    moru('꽃차는 방금 떠났네. 다음은 1시. 고인 자택이면… 우리 집이잖아.'),
  ], again: [n('00:40 꽃시장 · 화환\n01:00 고인 자택 · 유품\n03:00 소각장 · 폐기물', { name: '트럭 시간표' }), n('선불은 3만 원. 착불은 받는 분이 낸다.')] },
  one: { fact: 'H', pic: 'lunchbox', lines: [
    n('1번 칸을 열었다. 식은 계란말이 도시락 하나, 그 뒤로 날짜표가 빼곡하다.', { sound: 'drawer' }),
    n('제일 위 장은 오늘 날짜. 한 장씩 세어 보니 2,555장이다.'),
    moru('2,555일이면… 7년. 7년 동안 안 드신 거야, 못 드신 거야?'),
  ], again: [n('날짜표 2,555장. 사람은 없다. 도시락만 매일 새것이다.')] },
  fridge: { fact: 'E', lines: [
    n('냉장고가 건물 전기의 절반을 먹고 있다. 문에 쪽지 세 장이 세 가지 글씨로 붙어 있다.'),
    n('“끄지 마.” “열지 마.” “모루면 특히.”'),
    moru('내 이름이 왜 여기 있지.'),
  ], again: [n('“모루면 특히.” 다시 읽어도 특히다.')] },
  shutter: { fact: 'S', pic: 'shutter', lines: [
    n('셔터에 안내문이 붙어 있다. “출고 시간에만 열립니다. 걸어서 나가는 것은 출고가 아닙니다.”'),
    moru('걸어 나가면 안 되고 실려 나가면 된다는 거네.'),
    n('아래에 한 줄 더. “셔터와 컨베이어는 하역장과 발송실에 모두 불이 켜져야 움직입니다.”'),
  ], again: [n('셔터와 컨베이어는 하역장, 발송실 불이 모두 켜져야 움직인다.')] },
  garden: { fact: 'P', pic: 'garden', lines: [
    n('“고인께서 산책하시는 정원입니다.” 사방이 유리고, 문은 없다.'),
    moru('어디로 들어가는데요.'),
    n('안내문 밑에 작은 글씨가 있다. “산책은 마음으로 하십시오.”'),
  ], again: [n('꽃은 진짜다. 산책이 가짜다.')] },
  stairs: { fact: 'T', lines: [
    n('올라가는 쪽에 밧줄이 걸려 있다. “내려오신 분은 보통 다시 올라가지 않으십니다.”'),
    moru('통계로 막는 건 처음 보네.'),
  ], again: [n('위에는 시동 걸린 장의차가 있다. 통계를 따르기로 한다.')] },
  ribbons: { fact: 'R', pic: 'store', lines: [
    n('화환 리본을 읽었다. “삼가 고인의 명복을 빕니다” 세 개, “개업을 축하합니다” 한 개.'),
    n('리본 하나를 뒤집으니 사인펜으로 “생”까지 쓰고 그어 버린 자국이 있다.'),
    moru('생… 생존? 생각? 생선?'),
  ], again: [n('“생”에서 멈춘 글씨. 뒤에 무슨 글자가 올지 알 수 없다. 알고 싶지 않은 후보가 하나 있다.')] },
  box: { fact: 'U', lines: [
    n('어른 하나는 거뜬히 들어갈 상자다. “특대. 눕히지 마시오. 흔들지 마시오. 궁금해하지 마시오.”'),
    moru('마지막 건 이미 늦었는데.'),
  ], again: [n('“궁금해하지 마시오.” 안 궁금하다. 안 궁금하다.')] },
};

export const asides = {
  letter: pic('c1-letter', [n('“오●● 귀하.” 오 씨인 것만은 확실하다. 그러고 보니 17호도 오 씨였다.')]),
  papers: pic('papers', [
    n('반려된 반출증 세 장.\n1년 차 “사람은 짐이 아닙니다.”\n2년 차 “살아 있는 것은 부칠 수 없습니다.”\n3년 차 “유품은 상주가 부칩니다.”'),
    n('세 장 모두 맨 아래에 대표 오래오의 서명이 미리 찍혀 있다. 한 획도 다르지 않다.')]),
  form: [n('접수 도장이 찍힌 반출증. 서류에 이렇게까지 정확히 적힌 건 오늘 처음이다.')],
  times: pic('board', [n('00:40 꽃시장 · 화환\n01:00 고인 자택 · 유품\n03:00 소각장 · 폐기물', { name: '적어 둔 시간표' }), n('선불은 3만 원. 착불은 받는 분이 낸다.')]),
  /** Across the glass, the first time the corridor is entered. */
  glass: [
    n('유리 정원 건너편에서 구두 소리가 멈췄다. 꽃 사이로 고이 실장이 허리를 숙인다.', { pic: 'garden', sound: 'heels' }),
    say('goi', '어머, 산책 나오셨어요? 잠시만요. 유리는 넘을 수 없어서, 돌아서 가겠습니다.', 2, { pic: 'garden' }),
    moru('뒤만 따라가면 안 들키겠는데. 저분은 앞만 보고 걸으시니까.'),
  ],
  caught: [
    say('goi', '어머, 찾았네요. 이 시간에는 누워 계셔야죠.', 1, { sound: 'heels' }),
    say('goi', '빈 서랍으로 모셔다드릴게요. 이불도 덮어 드릴게요.', 2),
    n('정신을 차려 보니 18호 서랍 안이었다. 이불 모서리까지 반듯하다.', { sound: 'drawer' }),
  ],
  welcome: say('han', '어, 금방 이사 오셨네요. 18호는 볕은 안 드는데 이웃이 좋아요. 저예요.', 2),
  again: say('han', '또 오셨어요? 이러다 계약하시겠어요.', 1),
  shelf: [n('18호 서랍. 비어 있고, 이불이 깔려 있고, 이름표 칸에 “모루 님(예정)”이라고 적혀 있다.'), moru('예정은 바뀔 수 있는 거지.')],
  shelfAfter: [n('18호 서랍. 두 번은 눕고 싶지 않은데, 이불은 정말 좋다.')],
  one: [n('1번 칸. 손잡이가 유난히 반짝인다. 매일 누가 여는 모양이다.'), say('han', '거긴 열지 마세요. 실장님이 제일 아끼는 칸이에요. 곧 도시락 시간이기도 하고요.')],
  phoneEarly: [say('min', '기계실이야. 지금 손이 네 개 필요해서 바빠. 와서 말해.', 0, { sound: 'phone' }), n('전화가 끊겼다. 기계실은 유리 정원 건너편, 오른쪽 아래 문이다.')],
  breaker: pic('breaker', [
    say('min', '여기서 네 군데 불을 다 켜고 꺼. 안치실, 발송실, 하역장, 복도.'),
    say('min', '단, 불은 두 개까지. 세 개째 올리면 다 떨어져. 냉장고가 나머지를 먹거든.'),
    moru('그럼 냉장고를 끄면?'),
    say('min', '안 돼!', 1),
    say('min', '…상하잖아.', 1),
    moru('뭐가?'),
    say('min', '…여러 가지.', 1),
    say('min', '아무튼 실장님은 가장 나중에 켜진 불로 가. 켜는 순서가 곧 실장님 동선이야.', 2),
    say('min', '멀리 있을 때는 벽 전화를 들어. 빨간 거. 말만 하면 내가 올려 줄게.')]),
  dark: [n('캄캄해서 글씨가 안 보인다. 종이에 촛불을 바짝 대는 건 배달부로서 참기로 했다.'), n('발송실에 불을 켜야 읽을 수 있다.')],
  watched: [n('구두 소리가 이쪽으로 온다. 고이 실장은 가장 나중에 켜진 불로 온다. 지금 서류를 읽고 있으면 들킨다.'), moru('다른 데 불을 하나 더 켜면 그리로 가시겠지.')],
  scale: pic('scale', [n('“무엇을 보내시겠습니까? 고객님은 저울에서 내려와 주십시오.”', { name: '접수 저울', sound: 'chime' })]),
  scaleBare: pic('scale', [n('“반출증을 작성해 주십시오. 용지는 포장대에, 시간표는 벽에, 반려 사유는 도처에 있습니다.”', { name: '접수 저울', sound: 'chime' })]),
  scaleReady: pic('scale', [n('“반출증을 작성해 주십시오. 빈칸이 있으면 반려합니다. 빈칸이 없어도 반려할 수 있습니다.”', { name: '접수 저울', sound: 'chime' })]),
  scaleDone: pic('scale', [n('“접수된 짐입니다. 짐은 저울과 대화하지 않습니다.”', { name: '접수 저울', sound: 'chime' })]),
  signDark: [say('si', '여기 너무 어두워. 어두운 데서 서명하면 어디에 하는지 모르잖아. 지난번에도 그랬단 말이야.', 1), n('안치실에 불을 켜야 서명을 받을 수 있다.')],
  signWatched: [say('si', '실장님 이쪽으로 오시잖아! 나 실장님 앞에서는 받침을 틀려.', 1), n('다른 곳의 불을 나중에 켜서 고이 실장을 멀리 보내야 한다.')],
  lunchTime: [
    n('그때, 복도에서 구두 소리가 난다. 아무 불도 안 켰는데 안치실로 곧장 온다.', { sound: 'heels' }),
    say('han', '아, 도시락 시간이에요. 이 시간에는 불이 없어도 오세요. 18호 비어 있어요!', 1)],
  lunchBehind: [n('{si} 뒤에 숨었다. {si은} 모루보다 작고, 모루보다 크게 떨고 있다.'), say('si', '나, 나 뒤에 아무도 없어요.', 1)],
  lunchStand: [n('가만히 서서 벽인 척했다.'), say('han', '벽은 배달 모자를 안 써요. 18호요, 18호!', 1)],
  lunchAfter: [n('불이 꺼진 안치실에 계란말이 냄새가 남았다.'), moru('…아무튼, 1시 차를 타야 돼.'), say('han', '인형 연기라면 화환 창고 쪽에 전문가가 계시던데요.', 2)],
  beltIdle: [n('컨베이어가 벽을 지나 하역장으로 이어진다. 지금은 서 있다.')],
  beltActor: [n('컨베이어는 하역장으로 이어진다. 반출증은 있다. 이제 인형처럼 구는 법만 배우면 된다.')],
  beltDark: [n('벨트가 안 움직인다. 발송실과 하역장에 모두 불이 켜져야 한다.'), say('ye', '무대 조명 둘 다 부탁해! 빨간 전화!', 2)],
  beltWatched: [n('고이 실장이 발송실로 온다. 상자에 들어가는 모습을 들키면 곰 인형이라고 우길 수 없다.'), moru('하역장 불을 나중에 켰어야 했네. 순서가 반대야.')],
  slipped: [n('상자째로 처음 자리에 돌아왔다. 고이 실장은 화물을 던지지 않는다. 그건 다행이다.', { pic: 'doll' }), say('ye', '컷! 다시 갈게. 버튼이 나와도 누르지 마. 그냥 가만히!', 2, { pic: 'doll' })],
} satisfies Record<string, Line | Line[]>;

export interface Topic { id: string; ask: string; fact?: string; needs?: string; until?: string; lines: Line[] }
export const talks: Record<Cast, { hello: (has: (ids: string) => boolean) => Line; topics: Topic[] }> = {
  han: {
    hello: has => has('M') ? say('han', '조심히 가세요. 저는 3시에 출근이라 배웅은 못 해요.', 2)
      : has('K') ? say('han', '계란말이 냄새 나면 배고프죠? 저는 3년째 배고파요.')
        : has('C') ? say('han', '반출증은 잘돼 가요? 떨어지면 말해요. 떨어진 사람 모임이 있어요. 저 혼자예요.', 0)
          : has('A') ? say('han', '불은 어두울수록 좋아요. 여기서는요.') : say('han', '앉으세요. 의자는 없지만 서랍은 많아요.', 2),
    topics: [
      { id: 'out', ask: '나가는 길 있어요?', fact: 'A', lines: [
        say('han', '하역장에 셔터가 있어요. 트럭이 올 때만 열리는데, 고인은 못 나가고 짐만 나가요.'),
        moru('짐만요?'),
        say('han', '발송실 저울이 반출증을 받아 주면 뭐든 나가요. 저는 세 번 떨어졌고요.', 1),
        say('han', '복도로 나갈 땐 조심하세요. 실장님은 밝은 데만 보세요. 어두우면 옆을 스쳐도 그냥 “실례합니다” 하고 가세요.'),
        say('han', '불은 기계실 배전반에서 꺼요. 유리 정원 건너편, 오른쪽 아래 문이에요.', 2)] },
      { id: 'fail', ask: '세 번이나 떨어졌다고요?', fact: 'C', needs: 'A', lines: pic('papers', [
        say('han', '1년 차에는 품명에 제 이름을 썼어요. 반려. “사람은 짐이 아닙니다.”'),
        say('han', '2년 차에는 ‘펭귄’이라고 썼어요. 반려. “살아 있는 것은 부칠 수 없습니다.”', 1),
        say('han', '3년 차에는 큰맘 먹고 ‘유품’이라고 썼죠. 반려. “유품은 상주가 부칩니다.” 저는 상주가 없거든요.'),
        moru('저울이 살아 있다고 인정은 해 줬네요.'),
        say('han', '네. 그날 하루는 기분 좋았어요.', 2),
        say('han', '세 장 다 드릴게요. 저는 외웠어요.', 0, { sound: 'pickup' })]) },
      { id: 'life', ask: '여기서 3년을 산 거예요?', lines: [
        say('han', '서류가 없으니까 집도 못 구하고 휴대폰도 못 만들어요. 근데 새벽 3시 출근은 되더라고요.'),
        moru('어디로 출근하는데요?'),
        say('han', '〈영영상조〉 본사 콜센터요. 야간은 신분증을 안 보거든요. 목소리만 살아 있으면 돼요.', 2)] },
      { id: 'chief', ask: '고이 실장님은 어떤 분이에요?', needs: 'A', lines: [
        say('han', '친절하세요. 해마다 연하장도 주세요. 봉투에 “고 오한기 님 귀하”라고 적혀 있어서 그렇지.'),
        moru('살아 계신 거 모르시는 거예요?'),
        say('han', '글쎄요. 3년째 눈이 마주치면 웃어 주시는데, 여쭤본 적은 없어요. 서로 곤란해질까 봐요.')] },
    ],
  },
  si: {
    hello: has => has('J') ? say('si', '서명하고 나니까 후련하다. 이래서 다들 나중에 후회하나 봐.', 2)
      : has('I') ? say('si', '그 종이 뭐야? 서명란 있는 종이면 나한테 보여 주지 마…', 1)
        : say('si', '흐어엉, 여기 서랍이 열여덟 개야. 열일곱 개만 조용해.', 1),
    topics: [
      { id: 'money', ask: '돈은 얼마 남았어?', fact: 'D', lines: [
        say('si', '2천 원. 장례비 148만 원은 할부로 넘겼고, 벌금 3만 원은 현금으로 냈어.', 1),
        moru('운임이 선불이면 3만 원이라던데.'),
        say('si', '흐어어엉. 이건 양파 안 쓴 거야.')] },
      { id: 'stay', ask: '왜 여기 서 있어?', until: 'J', lines: [
        say('si', '무서워서. 다른 데도 무서운데 여기는 오한기 씨가 차를 주셔.', 2), moru('이웃이랑 벌써 친해졌네.'), say('si', '전입 신고 하라던데? 안 했어. 아직은.', 1)] },
      { id: 'inside', ask: '특대 상자에 뭐가 들었어?', needs: 'J', lines: [
        say('si', '눕히면 안 되는 거.', 1), moru('그건 상자에도 적혀 있어.'), say('si', '…따뜻해도 안 되는 거.', 1), n('조건을 들을수록 짐작 가는 게 하나뿐이다. 짐작하지 않기로 했다.')] },
    ],
  },
  min: {
    hello: has => has('B') ? say('min', '어디 켤까? 전기 요금은 상주 앞으로 달아 둘게.') : say('min', '왔네. 유리 정원 한 바퀴에 22초. 실장님은 1초도 안 틀려.', 2),
    topics: [
      { id: 'lights', ask: '여기서 불을 끌 수 있어?', fact: 'B', lines: [] },
      { id: 'why', ask: '실장님은 왜 불을 따라가?', needs: 'B', lines: [
        say('min', '순찰 규정 3조. “불 켜진 곳에 고객이 계신다.”'), moru('불 꺼진 데 있으면?'), say('min', '규정에 없어. 규정에 없으면 없는 고객이야.', 2)] },
      { id: 'fee', ask: '나가려면 돈이 얼마나 들어?', needs: 'B', lines: [
        say('min', '선불이면 3만 원. {si} 잔액이 2천 원이니까 2만 8천 원 모자라.'), moru('네가 빌려주면?'), say('min', '나는 접수 담당이야. 지출 담당이 아니라.', 1)] },
    ],
  },
  ye: {
    hello: has => has('L') ? say('ye', '무대 뒤 대기 완료! 발송실이랑 하역장, 조명 둘 다 들어오면 시작이야.', 2)
      : has('K') ? say('ye', '들었어. 곰 인형 역할이라며? 드디어 주인공이네!', 2) : say('ye', '모루야, 여기 화환이 이렇게 많은데 아무도 안 봐. 무대 낭비야.'),
    topics: [
      { id: 'lesson', ask: '곰 인형 연기 좀 가르쳐 줘', fact: 'L', needs: 'K', lines: [
        say('ye', '좋아. 곰 인형 역할의 핵심은 딱 하나. 아무것도 하지 않는다!', 2),
        moru('쉽네.'),
        say('ye', '다들 그렇게 말하고 대답해. 말을 걸면 대답하고, 간지러우면 긁고, 고마우면 인사하고. 그게 제일 어려운 연기야.'),
        moru('숨은 쉬어도 돼?'),
        say('ye', '작게. 관객이 인형을 걱정하면 안 되니까.'),
        n('{ye이} 특대 상자를 손수레에 실었다. 뒤에 똑같은 상자가 하나 더 있다. “예비. 작년 일 때문에.”'),
        say('ye', '나는 먼저 발송실 벨트 앞에 가 있을게. 발송실이랑 하역장, 조명 둘 다 켜고 와!', 2)] },
      { id: 'doing', ask: '여기서 뭐 하고 있어?', until: 'L', lines: [
        say('ye', '리본 문구 확인. 글자 하나만 틀려도 분위기가 확 바뀌거든.', 1), moru('어떤 분위기에서 어떤 분위기로?'), say('ye', '…장례에서 장례로.', 1)] },
      { id: 'box', ask: '저 큰 상자는 뭐야?', until: 'L', lines: [
        say('ye', '소품! 특대 소품! 눕히면 안 돼. 12시에 쓰려고 했는데 네가 자꾸 돌아다녀서 못 썼잖아.', 1), moru('나한테 쓰는 거야?'), say('ye', '너한테… 어울리는 거지.', 1)] },
    ],
  },
};

/** The notebook. What people said on one side, what things say on the other. */
export const notes: { id: string; from: 'talk' | 'thing'; title: string; text: string }[] = [
  { id: 'A', from: 'talk', title: '오한기', text: '하역장 셔터로는 짐만 나간다. 발송실 저울이 반출증을 받아 주면 된다.' },
  { id: 'C', from: 'talk', title: '반려된 반출증', text: '1년 차 “사람은 짐이 아닙니다.” 2년 차 “살아 있는 것은 부칠 수 없습니다.” 3년 차 “유품은 상주가 부칩니다.”' },
  { id: 'D', from: 'talk', title: '{si}', text: '잔액 2천 원. 선불 운임 3만 원은 못 낸다.' },
  { id: 'J', from: 'talk', title: '{si}의 부탁', text: '특대 상자를 같이 실어 달라고 한다. 눕히면 안 된다. 나한테 딱 맞을 거라고 한다.' },
  { id: 'L', from: 'talk', title: '{ye}의 연기 수업', text: '말을 걸어도, 간지러워도, 고마워도 가만히. 버튼이 나와도 누르지 않는다.' },
  { id: 'Q', from: 'talk', title: '번진 봉투', text: '사망자 앞으로 온 우편은 반송된다. 여기까지 왔다면 받는 분은 서류에 살아 있는 것이다.' },
  { id: 'B', from: 'thing', title: '배전반', text: '불은 두 개까지. 냉장고는 끄면 안 된다. 빨간 벽 전화로도 부탁할 수 있다.' },
  { id: 'F', from: 'thing', title: '반출증 용지', text: '빈칸 네 개. 대표의 서명은 미리 찍혀 있다.' },
  { id: 'G', from: 'thing', title: '트럭 시간표', text: '00:40 꽃시장(화환), 01:00 고인 자택(유품), 03:00 소각장(폐기물). 선불 3만 원, 착불은 받는 분이 낸다.' },
  { id: 'S', from: 'thing', title: '하역장 셔터', text: '셔터와 컨베이어는 하역장, 발송실 불이 모두 켜져야 움직인다.' },
  { id: 'K', from: 'thing', title: '도시락 시간', text: '고이 실장은 매일 1번 칸에 도시락을 넣고 대표님이라고 부른다. 대답은 없었다.' },
  { id: 'H', from: 'thing', title: '1번 칸', text: '식은 계란말이와 날짜표 2,555장. 7년 치다.' },
  { id: 'E', from: 'thing', title: '냉장고 쪽지', text: '“끄지 마.” “열지 마.” “모루면 특히.”' },
  { id: 'R', from: 'thing', title: '화환 리본', text: '뒷면에 “생”까지 쓰고 그은 자국.' },
  { id: 'U', from: 'thing', title: '특대 상자', text: '눕히지 마시오. 흔들지 마시오. 궁금해하지 마시오.' },
  { id: 'P', from: 'thing', title: '유리 정원', text: '고인 산책용. 문이 없다.' },
  { id: 'T', from: 'thing', title: '위층 계단', text: '내려온 사람은 보통 다시 올라가지 않는다고 한다.' },
];
