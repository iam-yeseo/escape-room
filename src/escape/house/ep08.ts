import { n, say, type Line } from '../../../shared/case';
import { fixed, glass, niche, pivots, type Walls } from '../../../shared/puzzles/showroom';
import { place, type Level, type Prop } from './level';
import type { Has, Tale } from './story';
import type { Point, Rect } from './walk';

/** Episode 8, "역세권 봉안당". Coordinates are three quarters of public/escape/art/c8-map.webp: 1536 by 1152.
 * What stands in the dearest niche, which question never ends and every hint are in worker/cases/108.ts. */
export const gx = [768, 896, 1031, 1167, 1306, 1443], gy = [322, 447, 576, 706, 838, 953];
const middle = (c: number, r: number): Point => [(gx[c]! + gx[c + 1]!) / 2, (gy[r]! + gy[r + 1]!) / 2];
const office: Rect = [100, 322, 628, 994];
export const showroom: Rect = [768, 322, 1443, 953];
const walk: Rect[] = [office, showroom, [624, 842, 772, 922]];
const still: Rect[] = [
  [104, 310, 292, 406], [562, 398, 616, 432], [266, 540, 480, 688], [98, 560, 148, 676], // the desk, a plant, the model, flyers
  [104, 840, 270, 908], [278, 856, 348, 902], [556, 950, 616, 992], [1350, 516, 1398, 536], // the sofa, its table, a plant, the mirror
];
/** Where he stands with his flowers. */
export const shrine: Point = [middle(...niche)[0], 350];
interface Panel { x1: number; y1: number; x2: number; y2: number; up: boolean; far: boolean }
const panels = (walls: Walls): Panel[] => [
  ...pivots.map(([c, r], i): Panel => walls[i] ? { x1: gx[c]!, x2: gx[c]!, y1: gy[r - 1]!, y2: gy[r + 1]!, up: true, far: true } : { x1: gx[c - 1]!, x2: gx[c + 1]!, y1: gy[r]!, y2: gy[r]!, up: false, far: true }),
  ...fixed.map(([side, c, r]): Panel => side === 'R' ? { x1: gx[c + 1]!, x2: gx[c + 1]!, y1: gy[r]!, y2: gy[r + 1]!, up: true, far: false } : { x1: gx[c]!, x2: gx[c + 1]!, y1: gy[r + 1]!, y2: gy[r + 1]!, up: false, far: false }),
];
const TALL = 68;
export const propsAt = (walls: Walls, mirror: number): Prop[] => [
  ...panels(walls).map(({ x1, x2, y1, y2, up, far }, i): Prop => up
    ? { id: 'w' + i + 'v', art: 'c8-wallv' + (far ? 2 : 1), x: x1 - 10, foot: y2 + 5, wide: 20, tall: y2 - y1 + TALL }
    : { id: 'w' + i + 'h', art: 'c8-wallh' + (far ? 2 : 1), x: x1 - 9, foot: y1 + 5, wide: x2 - x1 + 18, tall: TALL }),
  { id: 'mirror', art: 'c8-mirror', x: middle(...glass)[0] - 27, foot: 538, wide: 54, tall: 78, look: mirror ? '' : 'flip' },
];
type Folk = 'nam' | 'si' | 'min' | 'ye';
/** The man from sales never leaves his desk, and soon neither does whoever asked him. */
export const cast = (has: Has): Record<Folk, Point> & { goi?: Point } => ({
  nam: [338, 376], ye: has('E') ? [414, 386] : [436, 470],
  ...(has('F') ? { si: [1196, 392], min: [1262, 384], goi: shrine } : { si: [188, 930], min: [524, 636] }),
});
const below = ([x, y]: Point, dx = 0, dy = 28): Point => [x + dx, y + dy];
export const levelAt = (has: Has, walls: Walls): Level => {
  const at = cast(has), hall = has('F') ? 'show' : 'office';
  return {
    art: 'c8-', hall: 'show', dark: {}, start: [446, 800], returned: [500, 862], waiting: '인공 태양을 데우는 중…', front: [],
    floor: { size: [1536, 1152], walk, block: [...still, ...panels(walls).map(({ x1, x2, y1, y2, up }): Rect => up ? [x1 - 26, y1 - 4, x1 + 26, y2 + 4] : [x1 - 4, y1 - 14, x2 + 4, y1 + 6])] },
    rooms: [{ id: 'office', name: '분양 상담실', at: [60, 160, 700, 1050], pin: [364, 760] }, { id: 'show', name: '견본관', at: [700, 120, 1480, 1010], pin: [1106, 640] }],
    places: [
      place('nam', '남향이 팀장', 'office', [0, 0], below(at.nam, 0, 32), 'nam'), place('ye', '{ye}', 'office', [0, 0], below(at.ye), 'ye'),
      place('si', '{si}', hall, [0, 0], below(at.si, has('F') ? 0 : 56, has('F') ? 30 : 4), 'si'), place('min', '{min}', hall, [0, 0], below(at.min), 'min'),
      ...(at.goi ? [place('goi', '고이 실장', 'show', [0, 0], [shrine[0], 486], 'goi')] : [place('niche', '로열층 1호', 'show', [963, 270], shrine)]),
      place('model', '견본관 모형', 'office', [372, 590], [372, 708]), place('rack', '안내문 꽂이', 'office', [122, 596], [172, 620]), place('sky', '창문', 'office', [535, 240], [500, 346]),
      place('tea', '웰컴 티', 'office', [312, 844], [312, 926]), place('balloons', '풍선', 'office', [330, 226], [420, 342]),
      place('mine', '분홍 리본이 달린 칸', 'show', [1236, 270], [1236, 350]), place('cheap', '맨 구석 칸', 'show', [836, 270], [836, 350]), place('sun', '인공 태양', 'show', [786, 486], [832, 520]),
      { ...place('mirror', '거울 돌리기', 'show', [1374, 474], [1330, 530]), sign: '↻' }, place('lift', '금색 승강기', 'show', [1370, 246], [1370, 350]),
    ],
    tall: { nam: 98, goi: 104, si: 86, min: 86, ye: 90 },
  };
};

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const nam = (text: string, face: 0 | 1 | 2 = 0, more: Partial<Line> = {}) => say('nam', text, face, more);

export const opening: Line[] = [
  n('승강기가 열리자 햇빛이 쏟아졌다. 풍선이 있고, 새소리가 난다. 새벽 4시 20분이다.', { pic: 'open', sound: 'popper' }),
  nam('어서 오세요, 고객님! 생애 마지막 내 집 마련, 〈영영 포레스트 봉안당〉입니다! 저는 남향이 팀장이에요!', 2, { pic: 'open' }),
  moru('저희 방금 해지했는데요.', { pic: 'open' }),
  nam('어머, 축하드려요! 그럼 이제 자리가 필요하시겠네요!', 2, { pic: 'open' }),
  n('뒤를 돌아보니 타고 온 승강기 문이 벽지로 덮여 있다. 벽지에는 “구경하는 집에는 뒤로 가기가 없습니다”라고 적혀 있다.'),
  say('min', '출구를 찾았어. 저 방 오른쪽 위, 금색 승강기. “대표실 전용”이래.', 0),
  moru('대표님한테 마지막 확인만 받으면 끝나. 가자.'),
];

export const tale: Tale = {
  looks: {
    model: { fact: 'B', pic: 'model', lines: [
      n('견본관 모형이다. 벽 여섯 장에 금색 손잡이가 달려 있다. 하나를 돌리자 저쪽 방에서 진짜 벽이 돌아가는 소리가 났다.', { pic: 'model', sound: 'swing' }),
      say('min', '모형을 돌리면 진짜도 돌아. 내가 여기 있을게. 너는 들어가서 말만 해.', 2, { pic: 'turn' }),
      moru('근데 모형은 입구가 오른쪽에 있네? 진짜 방은 왼쪽인데.'),
      say('min', '좌우가 뒤집혔어. 시공사가 도면을 거울로 봤대. 고치려면 결재가 필요한데, 뭐, 알잖아.', 0)],
      again: n('모형 바닥에 “실제와 다를 수 있습니다”라고 적혀 있다. 조금 더 작은 글씨로 “많이요”.', { pic: 'model' }) },
    rack: { fact: 'C', lines: [
      n('“〈상담원 주의 사항〉\n하나. 화장실을 물으시면 웃으며 가리킨다.\n둘. 가격을 물으시면 창밖을 본다.”', { name: '안내문 뒷면', sound: 'paper' }),
      n('“셋. 갚는 방법을 물으시면 420회차를 처음부터 끝까지 소리 내어 읽어 드린다. 중간에 멈추면 법에 걸린다. 화장실도 못 간다.”', { name: '안내문 뒷면' }),
      moru('420번을 다 읽어야 한다고?')],
      again: n('앞면에는 “도보 3분! 저승역 초역세권!”이라고 적혀 있다. 뒷면이 훨씬 유익하다.') },
    niche: { fact: 'D', needs: 'B' },
    mine: { fact: 'X', pic: 'mine', lines: [
      n('작은 액자에 모루 사진이 들어 있다. 담요, 등, 화병. 전부 새것이다. “계약 완료”라고 적혀 있다.', { pic: 'mine' }), moru('내 자리야? 왜 이렇게 아늑해? 우리 집보다 좋잖아.', { pic: 'mine' }),
      n('안내판. “풀옵션, 햇볕 좋음, 층간 소음 없음. 이웃 모두 조용하심.”', { name: '안내판' })],
      again: n('담요를 만져 봤다. 진짜 좋은 거다. 이러면 화를 내기가 애매하다.', { pic: 'mine' }) },
    sky: { fact: 'Y', pic: 'sky', lines: [
      n('창밖으로 무지개가 보인다. 자세히 보니 창문이 아니라 화면이다. 구름 하나가 멈춰 있다. 버퍼링이다.', { pic: 'sky' }), n('밑에 “날씨 채널: 언제나 여름. 7년 전 녹화분”이라고 적혀 있다.', { pic: 'sky' })],
      again: n('구름이 드디어 움직였다. 그러더니 처음으로 돌아갔다. 해도 같이 처음으로 돌아갔다.', { pic: 'sky' }) },
    cheap: { fact: 'Z', lines: [
      n('구석 칸에 가격표가 있다. “특가. 햇빛 없음. 이웃 있음. 이웃이 노래함.”'), n('안에서 작은 라디오가 켜져 있다. “올여름은 유난히 덥죠? 지금까지 영영상조 대표였습니다.”', { name: '라디오' }), moru('지금 12월인데.')],
      again: n('라디오가 또 여름 인사를 한다. 이 회사는 어떤 여름에서 멈춘 것 같다.') },
  },
  asides: {
    letter: n('“받는 분: 오●● 귀하.” 부고라고 했다. 아직 아무도 안 읽은 슬픈 소식이다.', { pic: 'c1-letter' }),
    card: n('새 신분증이다. 남향이 팀장이 자꾸 힐끔거린다. 신분증을 보면 계약서가 떠오르는 모양이다.'),
    deed: n('젖은 계약서. 〈최종 확인: 대표〉 칸 하나가 비어 있다. 아직 덜 말랐다. 다행이다.'),
    list: n('직원 312명의 명단. 남향이. “말을 멈추면 불안해함. 자주 들어 줄 것.”', { pic: 'c7-list' }),
    gold: n('금색 카드. 〈대표실 전용〉. 뒷면에 아주 작은 글씨로 “고이”라고 적혀 있다. 지문이 닳을 만큼 많이 쓴 카드다.'),
    remote: n('인공 태양 리모컨이다. 버튼은 셋. “아침”, “점심”, “분양”. 지금은 “분양”이다. 제일 밝다.'),
    tea: n('국화차다. 찻잔 바닥에 “다 드시면 계약입니다”라고 적혀 있다. 반만 마셨다.'),
    balloons: n('풍선에 “축 입주”라고 적혀 있다. 하나만 “축 퇴원”이다. 재고 정리인가 보다.'),
    sun: n('벽에 달린 커다란 해다. 전원이 들어오면 왼쪽 끝에서 오른쪽으로 똑바로 비춘다고 적혀 있다. 벽이 있으면 거기서 막힌다.'),
    dark: n('금색 승강기다. 〈햇빛 인증 고객 전용〉. 문 옆의 작은 유리에 햇빛이 닿아야 열린다. 지금은 해가 안 떴다.', { sound: 'clack' }),
    shade: n('승강기 옆 유리가 아직 어둡다. 해는 떴는데 여기까지 안 온다. 중간에 벽이 막았거나, 거울이 다른 데를 보고 있다.', { sound: 'clack' }),
    nocard: n('햇빛은 왔다. 그런데 카드 대는 곳에 불이 깜박인다. 〈대표실 전용 카드〉가 필요하다.', { sound: 'clack' }),
    flowers: n('오늘 꽃이다. 카드를 가져왔으니 대신 물을 조금 갈아 줬다. 물병에 “고맙습니다”라고 이미 적혀 있다. 미리 적어 두는 사람이다.', { pic: 'niche' }),
    crowd: n('고이 실장이 따라오고 있다. 지금 문이 열리면 다섯이 탄다. 꽃 앞에 계실 때 벽으로 막아야 한다.', { sound: 'clack' }),
    ask: say('ye', '아무거나 물으면 5초 만에 끝나. 저 사람이 못 멈추는 질문이 있을 거야. 상담원 안내문 같은 거 없어?', 0),
    walled: n('벽에 막혀서 갈 수 없다. 모형의 벽을 돌리면 길이 바뀐다.'),
    settled: n('햇빛이 승강기까지 닿아 있다. 이대로 두자. 고이 실장도 저 안에서 조용히 계신다.', { pic: 'model' }),
    caught: [say('goi', '모루 고객님. 이쪽은 공사 구역이라 위험합니다. 상담실로 모시겠습니다.', 2), n('정중하게 들려서 상담실로 돌아왔다. 어깨의 먼지까지 털어 줬다.', { sound: 'heels' })],
    welcome: say('min', '모형에 실장님도 보여. 작은 인형. 네가 상담실로 나오면 꽃 앞으로 돌아가. 그때 벽을 돌려.', 0),
    again: say('ye', '컷! 다시! 이번에는 벽을 먼저 돌리고 들어가.', 1),
  },
  talks: {
    nam: { hello: has => has('F') ? nam('제… 308회차… 원금… 이자… 고객님, 듣고 계시죠…?', 1, { pic: 'win' }) : has('E') ? nam('제41회차, 원금 31만 2천 원, 이자… 고객님! 잠시만요! 제42회차!', 1, { pic: 'pitch' }) : has('A') ? nam('둘러보시고 마음에 드는 칸 앞에 서 보세요! 다들 “아, 여기다” 하세요! 몇 분은 진짜로 못 나오셨고요!', 2) : nam('고객님, 혹시 햇볕 좋아하세요? 저희는 전 세대 남향이에요! 지하인데도요!', 2), topics: [
      { id: 'lift', ask: '저 금색 승강기 타고 싶은데요', fact: 'A', lines: [
        nam('안목이 있으시네요! 저건 대표실 전용이에요. 햇빛 인증을 받으셔야 문이 열려요.', 2), moru('햇빛 인증이요?'),
        nam('승강기 옆 유리에 햇빛이 닿으면 돼요. 대표님이 남향을 워낙 좋아하셔서요. 물론 여기는 해가 안 드니까 저희가 만든 해로요!', 0),
        moru('그럼 그 해 좀 켜 주세요.'), nam('리모컨은 저만 만져요. 상담이 끝나야 드리는데, 저는 상담을 끝내 본 적이 없어요!', 2),
        nam('참, 카드도 있어야 해요. 그건 대표님이랑… 어, 딱 한 분만 가지고 계세요. 가끔 로열층 1호 앞에 두고 가시더라고요.', 0)] },
      { id: 'who', ask: '로열층 1호는 누구 자리예요?', until: 'E', lines: [nam('제일 비싼 자리요! 7년 전에 나갔어요. 근데 이상하게 입주는 아직이라고 적혀 있어요. 꽃은 매일 새것인데요.', 0), nam('저는 7년째 거기가 제일 무서워요. 계약은 됐는데 아무도 안 자랑하거든요.', 1)] },
      { id: 'boss', ask: '대표님은 여기 오세요?', until: 'E', lines: [nam('분양 첫날 오셨어요! “여기 햇볕이 참 좋구먼” 하시고 의자에서 주무셨어요. 그 뒤로는… 바쁘시대요!', 0)] },
    ] },
    ye: { hello: has => has('F') ? say('ye', '(속삭임) 308회차. 이 사람 눈이 감긴다. 내가 이겨 가고 있어.', 2, { pic: 'win' }) : has('E') ? say('ye', '(속삭임) 빨리 가. 나 지금 42회차까지 고개를 끄덕였어. 목이 연기를 그만두고 싶대.', 1, { pic: 'pitch' }) : say('ye', '저 사람, 말이 끝나질 않아. 존경스러워. 근데 리모컨이 저 사람 손에 있네.', 0), topics: [
      { id: 'laugh', ask: '여기 있을 만해?', until: 'E', lines: [say('ye', '세트가 너무 예뻐. 죽기 싫어지는 장례식장은 처음이야.', 2)] },
    ] },
    min: { hello: has => has('F') ? say('min', '다 왔어. 이 승강기, 관리비에 포함이래. 우리는 안 냈고.', 2) : has('D') ? say('min', '모형에 인형이 하나 더 생겼어. 하얗고 정중해. 실장님이야.', 1, { pic: 'radar' }) : has('B') ? say('min', '말만 해. 몇 번 벽 돌릴까?', 0) : say('min', '평당 가격을 계산해 봤어. 한 칸이 우리 집 화장실보다 비싸. 화장실보다 좁고.', 0), topics: [
      { id: 'how', ask: '벽을 어떻게 돌려야 해?', needs: 'B', until: 'F', lines: [
        say('min', '벽은 가운데를 축으로 돌아. 가로 아니면 세로. 벽 한 장이 두 칸을 막아.', 0), say('min', '들어간 다음에도 돌릴 수 있어. “모형 보기”를 눌러. 가고 싶은 칸에서 거꾸로 길을 그려 보면 빨라.', 0)] },
      { id: 'goi', ask: '실장님을 어떻게 피하지?', needs: 'D', until: 'F', lines: [
        say('min', '실장님은 네가 방에 들어오면 오고, 나가면 꽃 앞으로 돌아가. 걸어올 길이 있을 때만.', 0), say('min', '그러니까 꽃 앞에 계실 때 벽을 돌려서 길을 없애면 돼. 정중하게 가두는 거지.', 2)] },
    ] },
    si: { hello: has => has('F') ? say('si', '실장님 저 안에 혼자 계셔. 안 나오려고 하시는 것 같아. 흐엉.', 0) : say('si', '소파가 너무 푹신해. 못 일어나겠어. 이거 함정이지? 흐엉, 편해.', 0), topics: [
      { id: 'umb', ask: '이제 울 수 있지?', until: 'F', lines: [say('si', '응! 우산도 있어. 울면서 쓰고 있으면 얼굴이 안 젖어. 아, 안에서 나오는 거라 소용없구나.', 2)] },
      { id: 'mine', ask: '여기 우리 자리도 있대', until: 'F', lines: [say('si', '봤어. 넷이 옆집이더라. 그건 좀 좋았어. …좋아하면 안 되는데. 흐어엉.', 0)] },
    ] },
    goi: { hello: () => say('goi', '벽이 돌아갔군요. 괜찮습니다. 저는 여기가 편합니다. 조용하고, 햇볕이 들고요.', 0), topics: [
      { id: 'rent', ask: '여기 누구 자리예요?', fact: 'W', lines: [
        say('goi', '아직 입주 전입니다. 입주를 하시려면 서류가 필요한데, 그 서류에는 대표님 서명이 필요합니다.', 0), moru('그럼 대표님께 받으면 되잖아요.'),
        say('goi', '…그렇지요. 그게 제일 어렵습니다.', 1), say('goi', '35년 할부입니다. 84회를 냈습니다. 336번 남았습니다. 다 낼 때까지는 저도 건강해야 합니다.', 2)] },
      { id: 'up', ask: '저희 대표실 갈 거예요', lines: [say('goi', '말리고 싶은데 벽이 있군요. 올라가시면 조용히 해 주십시오. 대표님은 주무시고 계십니다.', 0), moru('7년째요?'), say('goi', '…잠귀가 어두우십니다.', 0)] },
    ] },
  },
};

export const notes = [
  { id: 'A', from: 'talk', title: '햇빛 인증', text: '금색 승강기는 옆의 유리에 햇빛이 닿아야 열린다. 대표실 전용 카드도 있어야 한다. 리모컨은 남향이 팀장에게 있다.' },
  { id: 'B', from: 'thing', title: '견본관 모형', text: '모형의 벽을 돌리면 진짜 벽도 돈다. 좌우가 뒤집혀 있다.' },
  { id: 'C', from: 'thing', title: '상담원 주의 사항', text: '화장실은 웃으며, 가격은 창밖을 보며. 갚는 방법을 물으면 420회차를 끝까지 읽어야 한다.' },
  { id: 'D', from: 'thing', title: '로열층 1호', text: '7년 된 명패와 오늘 꽂은 꽃. 계약자는 고이. 고이 실장은 방에 사람이 들어오면 다가오고, 나가면 꽃 앞으로 돌아간다.' },
  { id: 'E', from: 'talk', title: '인공 태양', text: '남향이 팀장은 420회차를 읽는 중이다. 해는 왼쪽 끝에서 두 번째 줄을 똑바로 비춘다. 오른쪽 끝에 거울이 있다.' },
  { id: 'F', from: 'thing', title: '햇빛 인증 완료', text: '유리에 햇빛이 닿았다. 고이 실장은 벽 안쪽에서 꽃을 보고 있다.' },
  { id: 'W', from: 'talk', title: '84회', text: '고이 실장이 제 월급으로 로열층 1호의 할부를 낸다. 입주 서류에 필요한 서명을 못 받았다고 한다.' },
  { id: 'X', from: 'thing', title: '모루의 자리', text: '계약 완료. 풀옵션. 우리 집보다 좋다.' },
  { id: 'Y', from: 'thing', title: '가짜 창문', text: '언제나 여름. 7년 전 녹화분.' },
  { id: 'Z', from: 'thing', title: '맨 구석 칸의 라디오', text: '12월인데 여름 인사를 한다. 대표 오래오의 목소리다.' },
  { id: '1', from: 'talk', title: '반송 안 된 봉투', text: '“로열층 1호 앞으로 온 우편이네요? 주소가 같아요!” 남향이 팀장의 말이다.' },
] as const;
