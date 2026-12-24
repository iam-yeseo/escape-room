import { n, say, type Friend, type Line } from '../../../shared/case';
import { place, type Level } from './level';
import type { Floor, Point } from './walk';

/** Episode 1, "고인 오셨어요?". Coordinates belong to public/escape/art/c1-map.webp at 1280 by 960.
 * What must not reach the browser early (the confession, the way out, every hint) is in worker/cases/101.ts. */
export const floor: Floor = {
  size: [1280, 960],
  walk: [
    [108, 227, 446, 517], // lounge
    [108, 420, 1194, 517], // corridor
    [504, 254, 922, 517], // hall
    [972, 384, 1194, 517], // entrance
    [241, 500, 317, 640], // office doorway
    [106, 606, 426, 858], // office
    [713, 500, 767, 690], // kitchen doorway
    [536, 656, 1038, 858], // kitchen
  ],
  block: [
    [108, 227, 174, 284], [108, 276, 184, 404], [108, 396, 190, 499], [240, 246, 332, 319], [250, 342, 330, 421],
    [388, 340, 460, 403], [358, 393, 428, 443], [436, 218, 503, 419],
    [584, 250, 786, 273], [504, 250, 574, 250], [806, 250, 872, 254], [504, 300, 632, 465], [838, 500, 860, 516],
    [890, 280, 926, 332], [916, 250, 980, 404], [1084, 412, 1196, 518],
    [106, 606, 172, 666], [172, 600, 238, 608], [320, 600, 364, 608], [362, 600, 428, 666], [384, 660, 428, 726], [372, 748, 428, 860], [98, 742, 206, 860],
    [536, 650, 654, 657], [656, 650, 711, 656], [785, 650, 876, 662], [924, 650, 1040, 656], [655, 714, 876, 824],
  ],
};
/** Pieces of the painting that hide whoever is behind them: where their back stands on the floor, then the outline.
 * Whoever stands beside one is drawn over it, whole. The outline keeps to the thing itself, with no floor in it. */
const front: Level['front'] = [
  [410, [[506, 420], [506, 396], [508, 388], [513, 383], [601.8, 383], // desk
    [600.6, 362], [602, 360.8], [603.3, 362], [603.8, 374], [604.6, 370], [604.5, 355], [606, 354], [607.5, 355], [607.6, 360.6], [608.6, 362], [609.4, 364], // its incense, stick by stick
    [611.4, 360], [612.4, 347], [614, 346], [616.4, 348], [619.4, 350.6], [619.4, 353], [618, 355.4], [618, 360], [621, 361], [622.2, 355], [624, 354], [625.7, 355.6], [625.2, 360], [621.4, 383],
    [624.5, 383], [629, 386.5], [631.6, 394], [631.8, 421], [629, 431], [624.8, 436], [625, 458], [622, 463], [615, 464], [524, 463], [519, 464], [513, 463], [511, 458], [510.6, 436], [507.6, 430]]],
  [500, [[839.6, 470], [842, 463], [848.7, 459], [855, 463], [857.9, 470], [856.5, 477], [852.5, 482], [853.4, 485], [853, 491], [851, 492], [851, 498], [857, 501], [859, 506], [856.5, 512], [848, 515.6], // microphone
    [839, 512.5], [835.6, 506], [838, 501], [845.4, 498], [845.4, 492], [843.6, 491], [843.4, 485], [844.4, 482], [841, 477]]],
];
const rooms: Level['rooms'] = [
  { id: 'office', name: '사무실', at: [102, 530, 430, 860], pin: [270, 700] },
  { id: 'kitchen', name: '식당', at: [532, 530, 1042, 862], pin: [787, 690] },
  { id: 'lounge', name: '휴게실', at: [100, 200, 502, 520], pin: [290, 330] },
  { id: 'entrance', name: '현관', at: [930, 340, 1200, 520], pin: [1066, 440] },
  { id: 'hall', name: '1호 빈소', at: [502, 200, 930, 520], pin: [716, 420] },
];
const dark: Level['dark'] = { office: [102, 546, 428, 861], kitchen: [532, 546, 1042, 863] };
/** The clock on the lounge wall: centre and radius. Its hands are drawn once it is set. */
export const wallClock: [number, number, number] = [280, 128, 24];

export const homes: Record<Friend | 'goi', { at: Point; tall: number }> = {
  ye: { at: [896, 492], tall: 98 }, min: { at: [566, 404], tall: 92 }, si: { at: [694, 340], tall: 90 }, goi: { at: [1078, 408], tall: 104 },
};
export const start: Point = [1040, 452];
export const returned: Point = [694, 420];
/** The friends have already reached the basement stairs when the chase begins. */
export const fled: Record<Friend, Point> = { ye: [244, 676], min: [326, 734], si: [296, 838] };
/** Where the walker stands when the door opens. */
export const doorstep: Point = [942, 474];

export const places: Level['places'] = [
  place('ye', '{ye}', 'hall', [896, 384], [972, 496], 'ye'),
  place('min', '{min}', 'hall', [566, 306], [548, 488], 'min'),
  place('si', '{si}', 'hall', [694, 240], [694, 446], 'si'),
  place('portrait', '영정', 'hall', [688, 108], [766, 296]),
  place('book', '방명록', 'hall', [598, 440], [612, 486]),
  place('door', '현관문', 'entrance', [1078, 330], [1078, 400]),
  place('shoes', '신발장', 'entrance', [1138, 440], [1062, 474]),
  place('sofa', '소파', 'lounge', [222, 184], [212, 240]),
  place('clock', '벽시계', 'lounge', [280, 126], [304, 237]),
  place('radio', '라디오', 'lounge', [370, 138], [396, 244]),
  place('fuse', '배전반', 'office', [404, 686], [360, 708]),
  place('awards', '표창장', 'office', [140, 606], [194, 688]),
  place('stairs', '지하 계단', 'office', [150, 782], [230, 792]),
  place('soup', '국솥', 'kitchen', [828, 590], [830, 684]),
];
export const level: Level = { art: 'c1-', floor, front, rooms, hall: 'hall', dark, places, start, returned, waiting: '빈소를 여는 중…',
  tall: { ye: homes.ye.tall, min: homes.min.tall, si: homes.si.tall, goi: homes.goi.tall } };

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);

export const opening: Line[] = [
  n('밤 11시 50분. 배달부 모루의 마지막 배달지는 〈영영상조〉 1호 빈소.', { pic: 'open' }),
  n('봉투에 적힌 이름은 비에 번졌다. 주소는 멀쩡하다. 이상하게 멀쩡하다.', { pic: 'open' }),
  moru('배달 왔습니다. 받는 분이… 저기, 혹시 이름이…', { pic: 'cover' }),
  n('영정 속 얼굴은 하나도 안 번졌다. 아무리 봐도 모루다.', { pic: 'cover' }),
  moru('……내 장례식에 내가 늦었네.', { pic: 'cover' }),
];

/** First look, then what a second look says. */
export const looks: Record<string, { fact: string; pic: string; lines: Line[]; again: Line[] }> = {
  door: { fact: 'A', pic: 'door', lines: [
    n('유리문이 잠겼다. 손잡이를 흔들자 옆에 붙은 단말이 빨갛게 켜진다.'),
    n('“고인은 발인 시각 06:00에만 퇴실하실 수 있습니다. 편안한 시간 보내십시오.”', { name: '출입 단말' }),
    moru('나 방금 걸어 들어왔는데?'),
    n('“걸어 다니시는 고인은 안내 대상이 아닙니다.”', { name: '출입 단말' }),
    n('단말에서 나온 전선이 휴게실 벽시계로 이어진다. 이 문은 창밖이 아니라 그 시계를 믿는다.'),
  ], again: [n('문은 06:00에만 열린다. 지금이 몇 시인지는 휴게실 벽시계가 정한다.')] },
  portrait: { fact: 'B', pic: 'portrait', lines: [
    n('영정 속 모루가 활짝 웃고 있다. 작년 우수 배달상을 받을 때 찍은 사진이다.'),
    moru('잘 나왔네. 그래서 더 억울하다.'),
    n('액자 뒤에 작은 글씨가 있다. “사진 제공: 친구.”'),
  ], again: [n('다시 봐도 잘 나왔다. 다시 봐도 모루다.')] },
  sofa: { fact: 'F', pic: 'sofa', lines: [
    n('쿠션 틈에 손을 넣었다. 과자 부스러기, 단추 하나, 그리고 500원.'),
    moru('내 장례식에서 돈을 벌었다.', { sound: 'pickup' }),
  ], again: [n('이제 과자 부스러기만 남았다. 이건 유산으로 두기로 한다.')] },
  shoes: { fact: 'H', pic: 'shoes', lines: [
    n('검은 구두와 흰 운동화는 밑창까지 축축하다. 노란 장화만 바닥까지 바짝 말랐다.'),
    n('마른 장화 옆에 얇은 양파 껍질이 붙어 있다.'),
    moru('비 오는 날 장화만 안 젖었네. 장화 입장에서는 헛걸음이다.'),
    n('배송 완료 사진 찍듯이 장화를 찍었다. 들고 가면 절도지만 찍어 두면 증거다.', { sound: 'pickup' }),
  ], again: [n('구두와 운동화는 젖었고 장화는 말랐다. 양파 껍질도 그대로다.')] },
  radio: { fact: 'I', pic: 'radio', lines: [
    n('“…이 비는 밤 11시 20분부터 갑자기 쏟아지기 시작했습니다. 우산 없이 나오신 분들, 참 안타깝네요.”', { name: '라디오' }),
    n('“올여름은 유난히 덥죠? 청취자 여러분, 건강 챙기시고요.”', { name: '라디오' }),
    moru('지금 12월인데.'),
  ], again: [n('“비는 밤 11시 20분부터…” 같은 말이 같은 숨소리로 되풀이된다.', { name: '라디오' })] },
  soup: { fact: 'Q', pic: 'soup', lines: [
    n('육개장 300인분이 끓고 있다. 조문객은 셋이다.'),
    n('뚜껑에 쪽지가 붙어 있다. “초는 몇 개 꽂아? 나이대로?”'),
    moru('향이 아니라 초를? 육개장에?'),
  ], again: [n('297인분이 남을 예정이다.')] },
  awards: { fact: 'R', pic: 'awards', lines: [
    n('우수 사원 표창장이 일곱 장. 7년 연속 수상이다.'),
    n('대표 오래오의 서명이 일곱 장 모두 한 획도 다르지 않다.'),
    moru('자기 관리가 대단하신 분이네.'),
  ], again: [n('서명 일곱 개가 나란히 똑같다. 복사기보다 성실하다.')] },
  stairs: { fact: 'T', pic: 'stairs', lines: [
    n('“지하 안치실. 산 사람 출입 금지.”'),
    moru('나는 오늘 어느 쪽이지.'),
    n('밧줄 너머에서 찬 바람이 올라온다. 아직은 내려갈 이유가 없다.'),
  ], again: [n('“산 사람 출입 금지.” 자격은 애매하고 이유는 아직 없다.')] },
  letter: { fact: 'S', pic: 'letter', lines: [
    n('“받는 분: 오●● 귀하.” 나머지는 비에 번졌다.'),
    n('보내는 사람 칸에는 이름 대신 ‘느린 우체통’ 도장만 찍혀 있다.'),
    moru('누구든 오늘 안에는 배달한다. 나는 죽었어도 배달은 살아 있다.'),
  ], again: [n('“오●● 귀하.” 오 씨인 것만은 확실하다.')] },
};
export const asides = {
  fuseEarly: [n('배전반이다. 전선 세 가닥이 빠져 있다. ‘벽시계 · 식당 · 출입문’이라고 적혀 있다.', { pic: 'fuse' }), moru('누가 일부러 뽑았나 본데. 굳이 내가 고쳐야 하나?', { pic: 'fuse' })],
  fuseReady: [n('현관 단말에서 온 전선이 여기로 들어온다. 이걸 이어야 벽시계에 전기가 들어온다.', { pic: 'fuse' })],
  fuseDone: [n('세 가닥 모두 제자리다. 벽시계와 식당에 불이 들어왔다.', { pic: 'fuse' })],
  fuseFixed: [n('탁, 하고 레버가 올라간다. 식당 불이 켜지고 휴게실 쪽에서 째깍 소리가 시작된다.', { pic: 'fuse', sound: 'unlock' })],
  clock: [n('벽시계에 바늘이 없다. 떼어서 유리 뚜껑 안에 넣고 잠가 뒀다.', { pic: 'clock' }), n('아래에 두 줄이 적혀 있다. “고인에게는 시간이 많습니다. 열쇠는 상주가 보관합니다.”', { pic: 'clock' })],
  clockLocked: n('상주가 누구인지부터 알아야겠다. 셋 중에 한 명일 텐데, 아무도 먼저 말을 안 한다.', { pic: 'clock' }),
  clockDead: n('귀를 대 봐도 조용하다. 전기부터 끊겨 있다.', { pic: 'clock' }),
  clockReady: [n('열쇠가 맞는다. 바늘을 끼우면 이 건물의 시각이 따라 움직인다.', { pic: 'clock', sound: 'unlock' })],
  clockDone: [n('06:00. 이 건물에서 제일 먼저 아침이 왔다.', { pic: 'clock' })],
  soupDark: [n('식당 불이 안 켜진다. 스위치만 딸깍거리고, 육개장 냄새만 난다.')],
  portraitChase: [n('사진 속 모루가 웃고 있다. 지금 웃을 때가 아니다.')],
  caught: [say('goi', '어머, 찾았네요. 복도에서 뛰시면 산업 재해예요.', 1), say('goi', '자리로 모셔다드릴게요. 편하신 자리로.', 2), n('정신을 차려 보니 영정 앞이었다. 아주 정중하게 옮겨졌다.')],
  outside: [n('바깥에는 비가 그쳤고, 시동 걸린 장의차가 있다. 뒷문이 아주 정중하게 열려 있다.')],
  noMoney: [
    say('min', '방명록은 부의금 낸 분만 열람돼. 개인정보라서.'),
    moru('내 장례식인데 내가 내?'),
    say('min', '본인 할인은 없어.', 1),
    n('주머니가 비었다. 어디 떨어진 동전이라도 있으면 좋겠는데.'),
  ],
  askMoney: [say('min', '방명록은 부의금 낸 분만 열람돼. 봉투는 이쪽.')],
  pay: [
    say('min', '오백 원이요? 고인이랑 별로 안 친하셨나 봐요.', 1),
    moru('본인이야.'),
    say('min', '그럼 더 섭섭하네.'),
    n('{ye} 23:25\n{min} 23:40', { pic: 'book', name: '방명록' }),
    n('{si은} 이름이 없다. 대신 빈칸 하나가 눈물에 젖어 있다. 양파 냄새가 난다.', { pic: 'book' }),
  ],
  book: [n('{ye} 23:25\n{min} 23:40', { pic: 'book', name: '방명록' }), n('젖은 칸에서는 아직도 양파 냄새가 난다.', { pic: 'book' })],
} satisfies Record<string, Line | Line[]>;

export interface Topic { id: string; ask: string; fact?: string; needs?: string; hidden?: string; lines: Line[] }
export const talks: Record<Friend, { hello: Line; hired: Line; dawn: Line; flee: Line; topics: Topic[] }> = {
  ye: {
    hello: say('ye', '모루야! 너 12시 정각 입장인데 왜 벌써 왔어. 온 김에 동선 한번 맞춰 보자.'),
    hired: say('ye', '상주 정해졌다며? 그럼 2부에 상주 인사 넣을게.', 2),
    dawn: say('ye', '6시? 잠깐, 그럼 12시는 어디 갔어? 내 큐카드 스물네 장은?', 1),
    flee: say('ye', '계단이야! 퇴장은 왼쪽 아래! 우아하게!', 2),
    topics: [
      { id: 'alive', ask: '나 살아 있는데?', lines: [
        say('ye', '그러니까! 주인공이 직접 걸어 들어오는 장례는 처음이래. 반응 진짜 좋아.', 2), moru('누구 반응?'), say('ye', '…있다고 치고.', 1)] },
      { id: 'first', ask: '누가 제일 먼저 왔어?', fact: 'E', lines: [
        say('ye', '나는 아니야. 11시 20분 넘어서 왔는데 벌써 향이 피워져 있었어.'),
        say('ye', '오다가 비를 쫄딱 맞아서 구두도 큐카드도 다 젖었잖아. 추도사 세 번 다시 썼어.', 1)] },
      { id: 'noon', ask: '12시에 뭐 하는데?', lines: [
        say('ye', '불 끄고 다 같이 시작하는 거!', 2), say('ye', '…아니, 묵념. 묵념을 시작한다고.', 1), moru('묵념하는데 왜 마이크가 필요해?'), say('ye', '크게 묵념하려고.', 1)] },
    ],
  },
  min: {
    hello: say('min', '봉투는 이쪽. 5만 원부터 답례품 나가.'),
    hired: say('min', '상주 확정됐어. 148만 원, 일시불. 이제 아무도 안 물어보면 좋겠다.', 2),
    dawn: say('min', '시각이 여섯 시간 건너뛰었어. 야간 수당은 어떻게 정산하지.', 1),
    flee: say('min', '벌금 내고 내려가자. 비용 처리는 내가 할게.', 1),
    topics: [
      { id: 'alive', ask: '나 살아 있는데?', lines: [
        say('min', '살아 있는 건 보여. 근데 접수가 안 돼 있어. 접수 안 된 건 없는 일이야.'), moru('그럼 지금 너랑 얘기하는 나는?'), say('min', '민원.')] },
      { id: 'first', ask: '누가 제일 먼저 왔어?', fact: 'D', lines: [
        say('min', '나 말고. 11시 40분에 왔고 방명록에 적었어. 확인해도 돼.'),
        say('min', '운동화가 아직도 축축해. 세탁비는 상주 앞으로 달 거야.', 1)] },
      { id: 'why', ask: '상주가 되면 뭐가 달라?', fact: 'P', needs: 'D', lines: [
        say('min', '제일 먼저 온 사람이 상주로 등록돼. 상주는 장례비 148만 원을 내.'), moru('그래서 다들 자기는 아니라고 하는 거야?'),
        say('min', '응. 슬픔은 나눌 수 있는데 결제는 한 명이 해야 돼.')] },
      { id: 'book', ask: '방명록 좀 보여 줘', lines: [] },
    ],
  },
  si: {
    hello: say('si', '흐어엉, 모루야… 아, 왔어? 잠깐만. 양파 좀 내려놓고.'),
    hired: say('si', '나 이제 상주라서 바빠. 울면서 계산해야 돼.', 0),
    dawn: say('si', '모루야, 지금 문 열렸어. 근데 밖에서 구두 소리가 나.', 1),
    flee: say('si', '흐어엉, 빨리 내려가자! 상주 하루 만에 그만둘래!'),
    topics: [
      { id: 'alive', ask: '나 살아 있는데?', lines: [
        say('si', '알지. 근데 시급으로 계약해서 12시까지는 울어야 돼.'), moru('울면 얼마 받는데?'), say('si', '시간당 1만 3천 원. 오열은 수당 붙어.', 2)] },
      { id: 'first', ask: '누가 제일 먼저 왔어?', fact: 'C', lines: [
        say('si', '나는 아니야. 비 쏟아질 때 뛰어와서 장화까지 쫄딱 젖었어. 내가 제일 늦었을걸.', 1),
        say('si', '봐, 아직도 눈물이… 아니, 빗물이 안 말랐잖아.', 1)] },
      { id: 'onion', ask: '양파는 왜 들고 있어?', lines: [
        say('si', '눈물이 안 나서. 네가 멀쩡히 서 있는데 어떻게 그냥 울어.', 2)] },
    ],
  },
};
/** The notebook. What people said on one side, what things say on the other. */
export const notes: { id: string; from: 'talk' | 'thing'; title: string; text: string }[] = [
  { id: 'C', from: 'talk', title: '{si}', text: '비 쏟아질 때 뛰어와서 장화까지 쫄딱 젖었다. 제일 늦었을 거라고 한다.' },
  { id: 'D', from: 'talk', title: '{min}', text: '11시 40분에 와서 방명록에 적었다. 운동화가 아직 축축하다.' },
  { id: 'E', from: 'talk', title: '{ye}', text: '11시 20분을 넘겨 왔는데 벌써 향이 피워져 있었다. 구두가 다 젖었다.' },
  { id: 'P', from: 'talk', title: '상주', text: '제일 먼저 온 사람이 상주가 되고, 상주가 장례비 148만 원을 낸다.' },
  { id: 'A', from: 'thing', title: '출입 단말', text: '고인은 06:00에만 나갈 수 있다. 시각은 휴게실 벽시계를 따른다.' },
  { id: 'G', from: 'thing', title: '방명록', text: '{ye} 23:25, {min} 23:40. {si}의 이름은 없고, 젖은 칸에서 양파 냄새가 난다.' },
  { id: 'H', from: 'thing', title: '신발장', text: '구두와 운동화는 젖었고 노란 장화만 말랐다. 장화에 양파 껍질이 붙어 있다.' },
  { id: 'I', from: 'thing', title: '라디오', text: '비는 밤 11시 20분부터 쏟아졌다. 12월인데 여름 인사를 한다.' },
  { id: 'K', from: 'thing', title: '배전반', text: '벽시계와 식당에 다시 전기가 들어온다.' },
  { id: 'B', from: 'thing', title: '영정', text: '작년 우수 배달상 사진. 사진을 낸 사람은 “친구”.' },
  { id: 'Q', from: 'thing', title: '국솥 쪽지', text: '“초는 몇 개 꽂아? 나이대로?”' },
  { id: 'R', from: 'thing', title: '표창장', text: '7년 치 대표 서명이 한 획도 다르지 않다.' },
  { id: 'S', from: 'thing', title: '번진 봉투', text: '받는 분은 오●●. 느린 우체통에서 왔다.' },
  { id: 'T', from: 'thing', title: '지하 계단', text: '산 사람 출입 금지.' },
];
