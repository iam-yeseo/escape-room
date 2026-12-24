import { n, say, type Line } from '../../../shared/case';
import { queue, trail, type Spot } from '../../../shared/puzzles/queue';
import { place, type Level } from './level';
import type { Has, Tale } from './story';
import type { Point, Rect } from './walk';

/** Episode 4, "본인이 오셔야 합니다". Coordinates are three quarters of public/escape/art/c4-map.webp: 1536 by 1152.
 * What must not reach the browser early (window 4, the report, who may sign, every hint) is in worker/cases/104.ts. */
const LEFT = 560, TOP = 298, WIDE = 80, TALL = 76;
/** The middle of a spot in the line. */
export const spotAt = ([x, y]: Spot): Point => [LEFT + WIDE * (x + .5), TOP + TALL * (y + .5) + 2];
export interface Belt { at: Rect; upright: boolean; colour: string }
/** Every belt and rail. An upright one stands between two spots of a row. */
export const belts: Belt[] = [
  ...queue.right.flatMap((row, y) => [...row].map((colour, x) => ({ colour, upright: true, at: [LEFT + WIDE * (x + 1), TOP + TALL * y, LEFT + WIDE * (x + 1), TOP + TALL * (y + 1)] as Rect }))),
  ...queue.down.flatMap((row, y) => [...row].map((colour, x) => ({ colour, upright: false, at: [LEFT + WIDE * x, TOP + TALL * (y + 1), LEFT + WIDE * (x + 1), TOP + TALL * (y + 1)] as Rect }))),
  ...[0, 1, 2, 3].flatMap(y => [0, queue.cols].map(x => ({ colour: '#', upright: true, at: [LEFT + WIDE * x, TOP + TALL * y, LEFT + WIDE * x, TOP + TALL * (y + 1)] as Rect }))),
  ...[1, 2, 3, 4, 5].map(x => ({ colour: '#', upright: false, at: [LEFT + WIDE * x, TOP + TALL * 4, LEFT + WIDE * (x + 1), TOP + TALL * 4] as Rect })),
].filter(b => b.colour !== '.');
export const posts: Point[] = Array.from({ length: 35 }, (_, i): Point => [LEFT + WIDE * (i % 7), TOP + TALL * Math.floor(i / 7)]).filter(([, y]) => y > TOP);
/** The belts in the way: none at all once the line has been put away. */
export const closed = (lit: string | null) => lit === null ? [] : belts.filter(b => b.colour !== lit);

const walk: Rect[] = [[100, 296, 1220, 980], [1200, 834, 1320, 918], [1308, 730, 1466, 1000]];
const furniture: Rect[] = [
  [100, 240, 232, 322], [246, 240, 376, 322], [390, 240, 522, 322], [1080, 240, 1214, 322], // four counters
  [96, 510, 162, 612], [94, 812, 164, 936], [268, 880, 422, 972], [474, 664, 542, 720], // cooler, cash machine, desk, ticket machine
  [560, 766, 774, 824], [832, 766, 1060, 824], [1168, 480, 1224, 604], [1152, 664, 1224, 714], [1160, 930, 1216, 982], // benches, flyers, plants
  [1354, 730, 1380, 772], [1316, 944, 1460, 1000], [1100, 790, 1160, 846], // the lamp, the bench outside, the big box
];
export const windows: Record<string, Point> = { w1: [166, 262], w2: [311, 262], w3: [455, 262], w5: [1147, 262], w4: [800, 246] };
/** Where the box that follows everybody has been left tonight. */
export const crate: Rect = [1092, 752, 1168, 846];

export const levelAt = (has: Has, lit: string | null): Level => ({
  art: 'c4-', hall: 'lobby', dark: {}, start: [1130, 912], returned: [1130, 912], waiting: '셔터를 올리는 중…', front: [],
  floor: { size: [1536, 1152], walk, block: [...furniture, ...closed(lit).map(({ at: [x1, y1, x2, y2] }): Rect => [x1 - 4, y1 - 4, x2 + 4, y2 + 4])] },
  rooms: [
    { id: 'line', name: '대기선', at: [560, 280, 1040, 602], pin: [800, 440] },
    { id: 'stop', name: '정류장', at: [1290, 610, 1490, 1010], pin: [1388, 840] },
    { id: 'lobby', name: '야간 민원실', at: [60, 120, 1290, 1030], pin: [330, 560] },
  ],
  places: [
    place('mun', '문서팔 주임', 'lobby', [0, 0], [-999, -999], 'mun'),
    place('min', '{min}', 'lobby', [420, 600], [420, 740], 'min'), place('si', '{si}', 'lobby', [660, 650], [716, 744], 'si'),
    place('ye', '{ye}', 'lobby', [1108, 520], [1066, 640], 'ye'),
    ...(has('R') || !has('Q') ? [place('goi', '고이 실장', 'lobby', [946, 640], [1000, 744], 'goi')] : []),
    place('w1', '1번 신분증 창구', 'lobby', [166, 186], [166, 344]), place('w2', '2번 생존 확인 창구', 'lobby', [311, 186], [311, 344]),
    place('w3', '3번 체온 창구', 'lobby', [455, 186], [455, 344]), place('w5', '5번 사망 취소 창구', 'lobby', [1147, 186], [1147, 344]),
    has('I') ? place('w4', '4번 창구', 'line', [840, 214], [840, 320]) : place('wall', '꽃 그림 액자', 'lobby', [800, 214], [541, 344]),
    place('machine', '번호표 기계', 'lobby', [507, 640], [507, 742]), place('cash', '현금 인출기', 'lobby', [128, 846], [190, 880]),
    place('cooler', '정수기', 'lobby', [128, 512], [190, 590]), place('desk', '글쓰는 탁자', 'lobby', [344, 896], [344, 860]),
    place('flyers', '전단 꽂이', 'lobby', [1194, 536], [1146, 560]), place('plant', '큰 화분', 'lobby', [1186, 640], [1132, 690]),
    place('crate', '특대 상자', 'lobby', [1130, 776], [1130, 868]), place('sign', '첫차 시간표', 'stop', [1366, 650], [1406, 780]),
    ...(has('U') ? [place('bus', '첫차', 'stop', [1412, 880], [1400, 900])] : []),
  ],
  tall: { mun: 80, si: 88, min: 88, ye: 92, goi: 102 },
});
/** Where everybody waits. The octopus shows his head at the window that was asked last. */
export const homes: Record<'min' | 'si' | 'ye' | 'goi', Point> = { min: [420, 690], si: [660, 744], ye: [1108, 612], goi: [946, 744] };
export const seat: Point = [840, 322];
/** Goi's steps through the line, spot by spot. */
export const steps = (from: Spot, to: Spot, lit: string) => trail(from, to, lit).slice(1).map(spotAt);

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const mun = (text: string, face: 0 | 1 | 2 = 0, more: Partial<Line> = {}) => say('mun', text, face, more);
const whisper = (text: string) => n(text, { name: '소곤소곤' });

export const opening: Line[] = [
  n('새벽 2시. 주민센터 야간 민원실. 대기 인원 0명, 창구 네 개, 직원 한 명.', { pic: 'open' }),
  say('min', '번호표는 내가 뽑아 놨어. 99번.', 0, { pic: 'open' }),
  n('전광판은 66번이다. 앞에 서른세 명 남았다. 아무도 없는 서른세 명이다.', { pic: 'open', sound: 'ding' }),
  moru('아무도 없는데 저 먼저 하면 안 돼요?', { pic: 'open' }),
  mun('번호가 아직 안 되셔서요.', 0, { pic: 'open' }),
  say('goi', '저는 68번입니다.', 2),
  n('대기석에 고이 실장이 앉아 있다. 언제부터 앉아 있었는지는 아무도 모른다.'),
  say('goi', '걱정 마십시오. 줄 서 있는 분은 안 모십니다. 새치기니까요.', 2),
];

export const tale: Tale = {
  looks: {
    w1: { fact: 'B', needs: 'A', pic: 'round', early: mun('1번 창구, 신분증입니다. 66번 고객님? 66번 고객님 안 계세요?'), lines: [
      mun('1번 창구, 신분증입니다. 무엇을 도와드릴까요?'), moru('신분증에 구멍이 나서요. 새로 해 주세요.'),
      mun('본인이 오셔야 합니다.'), moru('제가 본인인데요.'), mun('그건 고객님 주장이시고요. 본인 확인은 신분증으로 합니다.'),
      n('구멍 난 신분증을 내밀었다. 주임이 구멍으로 이쪽을 들여다봤다.'),
      mun('얼굴 쪽 통풍이 참 잘되시네요. 무효입니다. 생존확인서랑 얼굴 사진을 가져오시면 새로 해 드릴게요. 생존확인서는 2번 창구요.', 2),
    ], again: mun('생존확인서하고 얼굴 사진이요. 생존확인서는 2번 창구에서 저한테 받으세요.') },
    w2: { fact: 'C', needs: 'A', pic: 'round', early: mun('2번 창구, 생존 확인입니다. 66번 고객님이 안 오시네요. 돌아가셨나.', 1), lines: [
      moru('방금 1번에서 뵀는데요.'), mun('거기는 신분증과고요, 여기는 생존확인과입니다. 저희끼리도 잘 몰라요.'),
      moru('생존확인서 주세요.'), mun('신분증 주세요.'), moru('신분증을 만들려면 생존확인서가 필요하다던데요.'),
      mun('네. 그리고 생존확인서를 만들려면 신분증이 필요합니다. 아주 튼튼한 제도죠.', 2), mun('아, 체온표도요. 그건 3번 창구입니다.'),
    ], again: mun('신분증하고 체온표요. 신분증은 1번 창구에서 저한테 받으세요.') },
    w3: { fact: 'D', needs: 'A', pic: 'round', early: mun('3번 창구, 체온입니다. 66번 고객님 이마만 비면 바로 잴 수 있는데요.'), lines: [
      mun('3번 창구, 체온입니다. 이마 주세요.'), n('노란 토시를 낀 다리가 이마에 척 붙었다. 서늘하고, 조금 끈적하다.'),
      mun('36.5도. 따끈하시네요. 체온표 나왔습니다.', 2, { sound: 'pickup' }), moru('그럼 저 살아 있는 거잖아요!'),
      mun('저는 체온만 잽니다. 살아 계신지는 2번 소관이에요.'),
    ], again: mun('체온은 하루에 한 번만 잽니다. 자주 재면 서로 어색해져요.') },
    w5: { fact: 'E', needs: 'A', pic: 'round', early: mun('5번 창구, 사망 취소입니다. 66번 고객님은 급하지 않으신가 봐요.'), lines: [
      mun('5번 창구, 사망 취소입니다.'), moru('그거예요! 취소해 주세요!'), mun('하루에 세 분쯤 오세요. 대부분 단순 변심이시죠.'),
      moru('저는 변심이 아니라 오타인데요.'), mun('신분증, 생존확인서, 그리고 신고하신 분들의 동의. 세 가지면 됩니다.', 2),
      moru('신고한 사람이 누군데요?'), mun('개인 정보라서 본인께만 알려 드립니다. 본인 확인은 신분증으로 하고요.'),
      n('창구 번호를 다시 봤다. 1, 2, 3, 그리고 5.'),
    ], again: mun('신분증, 생존확인서, 신고인 동의. 셋 다 있으시면 1분이면 돼요. 셋 다 있으신 분은 아직 못 뵀지만요.') },
    wall: { fact: 'G', needs: 'BCDEF', pic: 'wall' },
    machine: { fact: 'I', needs: 'G' },
    plant: { fact: 'O', needs: 'M', pic: 'plant' },
    cash: { fact: 'N', pic: 'eggs', lines: [
      n('현금 인출기 위에 명세표가 네 장 놓여 있다. 다들 뽑기만 하고 두고 갔다.', { sound: 'pickup' }),
      n('“{si}, 27,000원.”\n“{min}, 412,000원.”\n“{ye}, 38,000원.”', { name: '명세표' }),
      n('“고이, 60,000원.” 거래 내역은 계란, 계란, 계란, 도시락통, 계란.', { name: '명세표' }),
      moru('통장을 본 게 아니라 식단을 본 것 같네. 괜히 미안하네.'),
    ], again: n('남은 명세표는 없다. 기계가 “잔액이 궁금하신 분은 본인이 오셔야 합니다”라고 한다.') },
    flyers: { fact: 'W', lines: [
      n('“역세권 봉안당 〈영영힐스〉 분양. 전 세대 남향, 층간 소음 0건.”', { name: '전단' }),
      n('“입주민 만족도 조사 결과, 불만을 말한 분이 없습니다.”', { name: '전단' }), moru('없겠지.'),
    ], again: n('전단 뒷면에 “35년 원리금 균등 상환”이라고 적혀 있다. 누가 갚는지는 안 적혀 있다.') },
    crate: { fact: 'X', lines: [
      n('특대 상자가 여기까지 와 있다. 들고 온 사람은 아무도 없다는데, 바닥에 끌고 온 자국이 세 줄이다.'),
      whisper('“흔들지 마. 얼굴이 한쪽으로 쏠려.”'), whisper('“이름은 크게 써 달라고 했어?”'), whisper('“응. 멀리서도 보이게.”'),
      moru('…비석 얘기인가.'),
    ], again: n('“눕히지 마시오.” 상자는 세워 두고, 사람은 눕히려고 한다.') },
    cooler: { fact: 'Y', lines: [
      n('물을 마시려는데 정수기 뒤에서 말소리가 난다.'), whisper('“초는 몇 개 꽂아?”'), whisper('“나이만큼. 어차피 한 번에 다 꺼.”'),
      moru('향도 아니고 초를, 왜 한 번에 다 꺼.'), n('종이컵에 적힌 글. “생수입니다. 살아 계신 분만 드세요.” 그래도 마셨다.'),
    ], again: n('물이 조금 줄었다. 생수를 마셨으니 살아 있다는 증거가 하나 늘었다. 5번 창구는 안 받아 준다.') },
    desk: { fact: 'Z', lines: [
      n('작성 예시가 붙어 있다. “성명: 홍길동. 사유: 아버지를 아버지라 부르지 못함. 처리 결과: 반려.”'),
      moru('이 집은 예시도 반려네.'), n('볼펜에 줄이 묶여 있다. 줄이 볼펜보다 비싸 보인다.'),
    ], again: n('볼펜은 안 나온다. 줄은 튼튼하다.') },
    sign: { fact: 'V', needs: 'U', early: [
      n('“본사행 첫차 02:58.” 밑에 작은 글씨. “첫차는 이용객 특성상 매우 조용합니다.”', { pic: 'stop' }), moru('아직 볼일이 안 끝났다. 신분증부터.'),
    ] },
  },
  asides: {
    letter: n('“받는 분: 오●● 귀하.” 접수도 취소도 아닌 봉투가 하나 있다. 배달만 하면 된다.', { pic: 'c1-letter' }),
    wallet: [n('얼굴 자리에 동그란 구멍이 났다. 누가 가위로 아주 정성껏 오렸다.'), moru('범인은 가위질을 잘한다. 그건 좀 부럽다.')],
    temp: n('“체온 36.5도.” 따끈하다는 증명이다. 살아 있다는 증명은 아니라고 한다.'),
    bank: n('“{si} 27,000원. {min} 412,000원. {ye} 38,000원. 고이 60,000원.” 계란, 계란, 계란, 도시락통, 계란.'),
    portrait: n('영정이다. 활짝 웃고 있다. 들고 다니니까 어쩐지 다들 길을 비켜 준다.', { pic: 'c1-portrait' }),
    pass: n('임시 신분증. ‘고인용’이라고 적혀 있다. 보증인 칸에는 자로 그은 것 같은 글씨로 ‘고이’.'),
    alive: n('“위 사람은 살아 있음을 확인함.” 종이 한 장인데 눈물이 날 뻔했다.'),
    card: n('새 신분증이다. 얼굴 양쪽에 검은 리본이 인쇄됐다. 10년짜리다.'),
    wall: n('벽에 꽃 그림이 걸려 있다. 창구 하나쯤 들어갈 만큼 길다. 왜 여기만 비워 뒀을까.'),
    machine: n('“번호표를 뽑아 주세요.” 버튼은 ‘본인’, ‘대리인’, 그리고 ‘고장’ 스티커가 붙은 것 하나.'),
    plant: n('잎이 무성한 화분이다. 물을 너무 잘 줬다. 벽을 반쯤 덮었다.'),
    window4: mun('보증인만 정해지면 됩니다. 커피 드세요. 방석은 뒤집으면 시원한 쪽이에요.', 2),
    noPhoto: mun('얼굴 사진이 아직 없으시네요. 급하지 않아요. 4번 손님은 다들 시간이 많으셔서요.', 0),
    noBank: [mun('보증인 하실 분은 정하셨어요? 벽에 조건이 있습니다.'), moru('잔액 3만 원 이상… 다들 얼마가 있는지부터 알아야겠다. 현금 인출기에 뭐가 있던데.')],
    photo: [mun('작년 사진이시네요. 괜찮아요. 돌아가신 분은 안 늙으시니까요.', 2, { pic: 'photo' }), mun('이제 보증인만 있으면 됩니다. 서명하실 분이 누구세요?', 0, { pic: 'photo' })],
    plantFirst: mun('네 번째 조건은 화분 뒤에 있어요. 큰 화분이요. 제가 심었어요.', 1),
    reportFirst: mun('신고하신 분이 누군지 아셔야 고르실 수 있을 텐데요. 신고서는 5번 창구에 있어요.'),
    lost: n('줄이 막고 있다. 넘어가면 되지만, 그러면 새치기다.'),
    stuck: [say('goi', '이 자리가 모루 님과 가장 가깝습니다. 여기서 기다리겠습니다.', 0), n('고이 실장은 성실하게 막다른 자리에 섰다. 줄을 다시 세워야겠다.')],
    done: mun('업무는 끝나셨어요. 저는 아니지만요.', 0),
  },
  talks: {
    mun: { hello: () => mun('네, 말씀하세요. 다른 다리는 일하는 중이라 이 다리로 들을게요.'), topics: [
      { id: 'alone', ask: '혼자 일하세요?', fact: 'F', needs: 'A', lines: [
        mun('인원 감축이요. 여덟 명이 하던 일을 제가 합니다. 마침 다리가 여덟이라서요.', 2), moru('하나씩 맡으신 거예요?'),
        mun('창구에 넷, 전화에 하나, 커피에 하나, 부채에 하나.'), moru('…일곱인데요.'), mun('노는 다리는 없습니다. 다 창구에 나가 있어요.', 1)] },
      { id: 'night', ask: '이 시간에도 사람이 와요?', needs: 'A', lines: [
        mun('새벽 손님이 제일 꼼꼼하세요. 낮에는 다들 “그냥 해 주세요” 하시거든요.'), moru('그냥 해 주신 적 있어요?'), mun('없습니다. 그래서 낮에는 다들 화가 나 계세요.', 2)] },
      { id: 'han', ask: '오한기 씨 아세요?', needs: 'B', lines: [
        mun('알죠. 3년째 단골이세요. 매번 본인이 오시는데, 본인이라는 걸 증명 못 하세요.', 1), moru('그럼 어떻게 해요?'), mun('다음에 또 오시라고 합니다. 저희 만족도 1위 고객님이세요.', 2)] },
    ] },
    min: { hello: has => has('I') && !has('K') ? say('min', '줄 앞에 서. 색만 말해. 누르는 건 내가 해.') : has('P') ? say('min', '화났어? 화난 정도를 숫자로 말해 주면 참고할게.', 1) : say('min', '여기 냉방 28도야. 이 방에서 제일 마음에 드는 부분이야.'), topics: [
      { id: 'ticket', ask: '번호표, 왜 99번이야?', until: 'A', lines: [
        say('min', '나온 대로 받은 거야. 대리인 버튼으로 뽑았어. 기다리는 시간도 돈이니까 미리.', 2), moru('서른세 명이나 기다려야 돼.'),
        say('min', '뽑을 때 어느 쪽이 위인지는 안 봤어. …감점. 나한테.', 1)] },
      { id: 'fee', ask: '수수료 얼마야?', needs: 'B', lines: [
        say('min', '신분증 5천 원, 생존확인서 천 원, 사망 취소는 무료.'), moru('취소가 무료야?'), say('min', '죽는 건 148만 원이고 취소는 0원이야. 이렇게 수상한 가격표는 처음 봐.', 1)] },
      { id: 'why', ask: '왜 나를 신고했어?', needs: 'P', until: 'U', lines: [
        say('min', '지금 말하면 손해가 커.', 0), moru('누구 손해?'), say('min', '너. 그래서 말 안 해. 이건 할인도 안 돼.', 1)] },
    ] },
    si: { hello: has => has('P') ? say('si', '흐어엉… 화내도 돼. 근데 살살 내 줘.', 0) : say('si', '번호가 안 줄어들어. 아까부터 66이야. 흐엉.', 0), topics: [
      { id: 'photo', ask: '혹시 내 얼굴 사진 있어?', fact: 'L', needs: 'K', lines: [
        say('si', '있지! 나 사진 담당이잖아. 아니, 담당 아니야. 그냥 들고 다녀.', 1), n('{si이} 품에서 꺼낸 것은 영정이다. 액자째다.', { sound: 'pickup', pic: 'c1-portrait' }),
        moru('이걸 왜 들고 다녀?'), say('si', '울 때 보려고. 이거 없으면 눈물이 모자라.', 0), moru('증명사진 같은 건 없고?'), say('si', '이게 제일 잘 나왔어. 배경도 깔끔하고.', 2)] },
      { id: 'band', ask: '그 완장, 아직도 차고 있어?', needs: 'K', lines: [
        say('si', '상주는 한 번 되면 못 그만둔대. 종신직이래.', 0), moru('누구 종신?'), say('si', '…네 거?', 1)] },
      { id: 'why', ask: '왜 나를 신고했어?', needs: 'P', until: 'U', lines: [
        say('si', '말하면 안 돼. 말하면 {min이} 벌금 3만 원이래. 나 말하고 싶어. 흐어엉.', 1), moru('3만 원 내고 말하면 안 돼?'), say('si', '2만 7천 원밖에 없어…', 0)] },
    ] },
    ye: { hello: has => has('P') ? say('ye', '…오늘 관객 반응이 좀 차갑네.', 1) : say('ye', '대기실이 있는 곳은 다 무대야. 나 대기실에서 제일 잘해.', 2), topics: [
      { id: 'read', ask: '전광판 좀 읽어 줘', until: 'A', lines: [
        say('ye', '66번! 66번 고객님! 큰 박수로 맞아 주세요!', 2), n('아무도 안 나왔다.'), say('ye', '신비주의 고객님이시네. 우리도 99번을 다른 각도로 해석해 볼까?', 0)] },
      { id: 'bail', ask: '보증인이 뭔지 알아?', needs: 'K', until: 'M', lines: [
        say('ye', '알지. 무대 뒤에서 책임지는 사람. 끝나고 이름이 아주 작게 나와.', 0), moru('하고 싶어?'), say('ye', '이름이 나온다며. 하고 싶지.', 2)] },
      { id: 'why', ask: '왜 나를 신고했어?', needs: 'P', until: 'U', lines: [
        say('ye', '12시에 하려던 대사가 있었어. 연습도 했어. 근데 12시가 없어졌잖아.', 1), moru('그건 내가 시계를 돌려서…'), say('ye', '그러니까! …아니야. 더 좋은 타이밍에 할게.', 1)] },
    ] },
    goi: { hello: has => has('R') ? say('goi', '보증인으로서 지켜보고 있습니다. 편히 일 보십시오.', 2) : say('goi', '모루 님. 천천히 하십시오. 저는 기다리는 것이 일입니다.', 2), topics: [
      { id: 'catch', ask: '저 안 데려가세요?', lines: [say('goi', '줄을 서신 분은 모시지 않습니다. 새치기는 무례한 일입니다.', 0), moru('줄이 끝나면요?'), say('goi', '그때는 제 차례지요.', 2)] },
      { id: 'number', ask: '67번은 누구예요?', fact: 'J', lines: [say('goi', '비워 두었습니다. 다음 분을 위해서요.', 0), moru('다음 분이요?'), say('goi', '항상 계십니다.', 2)] },
      { id: 'egg', ask: '계란을 많이 드시네요', fact: 'H', needs: 'N', lines: [
        say('goi', '제가 먹는 것이 아닙니다. 매일 도시락을 쌉니다. 계란말이 여섯 개.', 0), moru('누구 드리려고요?'), say('goi', '…입맛이 까다로우신 분입니다. 7년째 한 번도 안 드셨습니다.', 1)] },
    ] },
  },
};

/** What could be known about each of them, once it has been seen. Nobody says what it adds up to. */
export const traces = (who: string, has: Has): string[] => ({
  si: ['팔에 상주 완장', '잔액 27,000원', '번호표 없음', ...(has('P') ? ['신고서에 ‘사진 담당’'] : [])],
  min: ['완장 없음', '잔액 412,000원', '번호표 99번을 뽑음(모루 것)', ...(has('P') ? ['신고서에 ‘도장 담당’'] : [])],
  ye: ['완장 없음', '잔액 38,000원', '번호표 없음', ...(has('P') ? ['신고서에 ‘자리 담당’'] : [])],
  goi: ['완장 없음', '잔액 60,000원', '번호표 68번을 뽑음(자기 것)', '신고서에 이름 없음'],
}[who]!);
export const conditions = ['상주가 아닐 것', '통장 잔액 3만 원 이상', '오늘 남의 번호표를 뽑지 않았을 것', '고객님의 사망을 신고한 사람이 아닐 것'];

export const notes = [
  { id: 'A', from: 'thing', title: '번호표', text: '99번을 거꾸로 들면 66번이다. 창구는 숫자만 본다.' },
  { id: 'B', from: 'talk', title: '1번 신분증', text: '받는 것: 생존확인서, 얼굴 사진. 주는 것: 신분증.' },
  { id: 'C', from: 'talk', title: '2번 생존 확인', text: '받는 것: 신분증, 체온표. 주는 것: 생존확인서.' },
  { id: 'D', from: 'talk', title: '3번 체온', text: '그냥 재 준다. 36.5도. 살아 있는지는 2번 소관이다.' },
  { id: 'E', from: 'talk', title: '5번 사망 취소', text: '받는 것: 신분증, 생존확인서, 신고한 사람들의 동의.' },
  { id: 'F', from: 'talk', title: '문서팔 주임의 다리', text: '여덟 개. 창구에 넷, 전화, 커피, 부채. 세어 보면 일곱이다.' },
  { id: 'G', from: 'thing', title: '3번과 5번 사이', text: '꽃 그림 뒤에 4번 창구가 있다. 돌아가신 분 전용. 검은 줄로 오라고 한다.' },
  { id: 'I', from: 'thing', title: '세 번째 버튼', text: '‘고인’. 누르면 검은 줄이 걷힌다. 누른 사람은 번호표를 뽑은 셈이 된다.' },
  { id: 'K', from: 'talk', title: '4번 돌아가신 분', text: '받는 것: 체온표, 얼굴 사진, 보증인 서명. 주는 것: 임시 신분증. 본인이냐고 안 묻는다.' },
  { id: 'N', from: 'thing', title: '명세표 네 장', text: '{si} 27,000원, {min} 412,000원, {ye} 38,000원, 고이 실장 60,000원.' },
  { id: 'O', from: 'thing', title: '화분 뒤의 네 번째 조건', text: '사망을 신고한 사람은 보증인이 될 수 없다.' },
  { id: 'P', from: 'thing', title: '사망 신고서', text: '신고인 칸에 이름이 셋. 자리 담당, 사진 담당, 도장 담당. 셋 다 내가 아는 글씨다.' },
  { id: 'R', from: 'talk', title: '보증인', text: '끝까지 책임지겠다고 했다. 끝은 06시다.' },
  { id: 'H', from: 'talk', title: '계란말이 여섯 개', text: '고이 실장이 매일 도시락을 싼다. 받는 사람은 7년째 한 번도 안 먹었다.' },
  { id: 'J', from: 'talk', title: '67번', text: '다음 분을 위해 비워 뒀다고 한다. 항상 계신다고 한다.' },
  { id: 'X', from: 'thing', title: '특대 상자 옆에서 들은 말', text: '흔들면 얼굴이 쏠린다. 이름은 멀리서도 보이게 크게 썼다.' },
  { id: 'Y', from: 'thing', title: '정수기 뒤에서 들은 말', text: '초는 나이만큼 꽂는다. 어차피 한 번에 다 끈다.' },
  { id: '1', from: 'talk', title: '번진 봉투', text: '전산에서는 살아 있는 사람이다. 7년 동안 민원을 한 번도 안 냈다.' },
] as const;
/** What has been worked out about this office, in the order it is found. */
export const rules: [text: string, fact: string][] = [
  ['창구는 번호만 본다. 위아래는 안 본다.', 'A'],
  ['1번은 생존확인서를, 2번은 신분증을 먼저 가져오라고 한다.', 'BC'],
  ['불이 켜진 버튼과 같은 색 줄만 걷힌다.', 'I'],
  ['돌아가신 분께는 본인이냐고 묻지 않는다.', 'K'],
  ['고이 실장은 걷힌 줄로만 걷고, 갈 수 있는 자리 중 가장 가까운 자리에 선다.', 'Q'],
];
