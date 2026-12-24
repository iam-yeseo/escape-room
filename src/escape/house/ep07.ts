import { n, say, type Line } from '../../../shared/case';
import { SLOTS, type Gaps } from '../../../shared/puzzles/stacks';
import { place, type Level, type Place, type Prop } from './level';
import type { Has, Tale } from './story';
import type { Point, Rect } from './walk';

/** Episode 7, "파쇄 예정 문서". Coordinates are three quarters of public/escape/art/c7-map.webp: 1536 by 1152.
 * The number of the safe, who is told what and every hint are in worker/cases/107.ts. */
const lobby: Rect = [86, 772, 324, 1028], reading: Rect = [92, 320, 330, 504], vault: Rect = [1212, 206, 1458, 362], papers: Rect = [1214, 580, 1458, 698], dining: Rect = [1214, 866, 1462, 1036], stacks: Rect = [418, 220, 1120, 998];
const walk: Rect[] = [lobby, reading, vault, papers, dining, stacks, [320, 846, 422, 930], [326, 400, 422, 486], [1116, 214, 1216, 298], [1116, 610, 1216, 694], [1116, 896, 1216, 976]];
/** The rows of shelves, nearest the lift first: the back and the front of the ground they stand on. */
const rows = [[738, 806], [528, 597], [316, 384]] as const;
const LEFT = 412, WIDE = 118;
const still: Rect[] = [
  [508, 384, 552, 528], [870, 384, 912, 528], [870, 597, 912, 738], // three pillars, with no squeezing past
  [224, 930, 312, 984], [92, 990, 152, 1022], [118, 300, 314, 328], [92, 440, 196, 506], [110, 388, 156, 416], // television, a box, books, the desk and its chair
  [1332, 200, 1456, 252], [1222, 322, 1282, 364], [1280, 560, 1450, 598], [1304, 936, 1460, 1036], [1262, 850, 1334, 888], [1398, 850, 1452, 902], // safe, a box, cabinets, the table, a stool, a plant
];
/** The shelves of a row, by the slot each stands in. One that has been eaten is gone. */
const shelves = (row: number, gaps: Gaps, eaten: boolean) => Array.from({ length: SLOTS - 1 }, (_, i) => ({ i, slot: i < gaps[row]! ? i : i + 1 })).filter(s => !eaten || s.slot !== SLOTS - 1);
const left = (slot: number) => LEFT + slot * WIDE;
/** Tall cases drawn on the floor, so they can slide. */
export const propsAt = (gaps: Gaps, eaten: boolean): Prop[] => rows.flatMap(([, foot], row) => shelves(row, gaps, eaten).map(({ i, slot }): Prop => {
  const kind = (i * 2 + row) % 5 === 3 ? 1 : (i + row) % 3 === 0 ? 2 : 0;
  return { id: `r${row}s${i}`, art: 'c7-case' + kind, x: left(slot), foot: foot + 6, wide: WIDE, tall: [111, 117, 122][kind]! };
}));
type Folk = 'bit' | 'si' | 'min' | 'ye';
/** The goat is at the table until the safe opens. Then everybody is upstairs of the shelves, and the goat has eaten the way. */
export const cast = (has: Has): Record<Folk, Point> & { goi?: Point } => ({
  ...(has('H') ? { bit: [1254, 1004], si: [560, 958], min: [650, 946], ye: [740, 962] } : has('E') ? { bit: [1088, 252], si: [1000, 254], min: [930, 250], ye: [860, 256] } : { bit: [1254, 1004], si: [560, 958], min: [650, 946], ye: [740, 962] }),
  ...(has('H') ? { goi: [470, 858] } : {}),
});
const below = ([x, y]: Point, dx = 0, dy = 28): Point => [x + dx, y + dy];
/** The two shelves beside each gap can be leaned on, from either side. */
const levers = (gaps: Gaps): Place[] => rows.flatMap(([back, foot], row) => [gaps[row]! - 1, gaps[row]! + 1].filter(slot => slot >= 0 && slot < SLOTS).map(slot => {
  const x = left(slot) + WIDE / 2, shelf = slot < gaps[row]! ? slot : slot - 1;
  const right = slot < gaps[row]!;
  return { ...place(`push${row}-${shelf}`, right ? '책장 오른쪽으로 밀기' : '책장 왼쪽으로 밀기', 'stacks', [x, foot - 52], [x, foot + 24]), also: [x, back - 16] as Point, sign: right ? '→' : '←' };
}));
export const levelAt = (has: Has, gaps: Gaps): Level => {
  const at = cast(has), eaten = has('E'), here = has('E') && !has('H');
  const block = rows.flatMap(([back, front], row) => shelves(row, gaps, eaten).map(({ slot }): Rect => [left(slot), back, left(slot) + WIDE, front]));
  return {
    art: 'c7-', hall: 'stacks', dark: {}, start: [158, 790], returned: [158, 790], waiting: '먼지를 후후 부는 중…', front: [],
    floor: { size: [1536, 1152], walk, block: [...still, ...block] },
    rooms: [
      { id: 'lobby', name: '승강기 앞', at: [50, 620, 370, 1066], pin: [204, 890] }, { id: 'reading', name: '열람실', at: [56, 160, 370, 546], pin: [210, 400] },
      { id: 'vault', name: '금고방', at: [1160, 76, 1490, 404], pin: [1336, 290] }, { id: 'papers', name: '서류방', at: [1160, 456, 1490, 740], pin: [1336, 640] },
      { id: 'dining', name: '식탁', at: [1160, 770, 1490, 1076], pin: [1336, 910] }, { id: 'stacks', name: '레일 서가', at: [392, 76, 1150, 1042], pin: [766, 880] },
    ],
    places: [
      place('bit', '한입만 대리', here ? 'stacks' : 'dining', [0, 0], below(at.bit, here ? 0 : -6, here ? 34 : -40), 'bit'),
      place('si', '{si}', 'stacks', [0, 0], below(at.si, 0, here ? 34 : 28), 'si'), place('min', '{min}', 'stacks', [0, 0], below(at.min, 0, here ? 34 : 28), 'min'), place('ye', '{ye}', 'stacks', [0, 0], below(at.ye, 0, here ? 34 : 28), 'ye'),
      ...(at.goi ? [place('goi', '고이 실장', 'stacks', [0, 0], below(at.goi, 58, 4), 'goi')] : []),
      place('lift', '승강기', 'lobby', [158, 704], [158, 786]), place('tv', '텔레비전', 'lobby', [262, 906], [204, 966]), place('box', '승강기 앞 상자', 'lobby', [122, 986], [170, 1008]),
      place('books', '낡은 서류철', 'reading', [216, 250], [216, 346]), place('desk', '열람실 책상', 'reading', [132, 446], [214, 470]),
      place('safe', '금고', 'vault', [1392, 184], [1392, 272]), place('vbox', '금고 옆 상자', 'vault', [1252, 334], [1302, 344]),
      place('cabinet', '결재 서류함', 'papers', [1364, 566], [1364, 616]), place('table', '식탁', 'dining', [1384, 962], [1384, 922]), place('stool', '간식 상자', 'dining', [1298, 842], [1298, 906]),
      ...(eaten ? [] : levers(gaps)),
    ],
    tall: { bit: 96, goi: 104, si: 86, min: 86, ye: 90 },
  };
};

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const bit = (text: string, face: 0 | 1 | 2 = 0, more: Partial<Line> = {}) => say('bit', text, face, more);

export const opening: Line[] = [
  n('B3. 승강기 버튼에 없는 층이다. 문이 열리자 종이 냄새가 났다. 그리고 씹는 소리도.', { pic: 'open', sound: 'munch' }),
  bit('어서 오세요. 문서고 한입만 대리입니다. 입에 뭐가 있어서 죄송합니다. 업무 중이라서요.', 0, { pic: 'open' }),
  moru('지금… 종이를 드시는 거예요?', { pic: 'open' }),
  bit('파쇄입니다. 기계가 7년 전에 고장 났는데 수리 결재가 안 나서요. 그때부터 제가 직접 합니다.', 0, { pic: 'open' }),
  say('min', '인건비가 전부 식비네.', 0),
  n('벽에 식단표가 있다. “03시 50분 간식: 영수증 무침. 04시 20분 야식: 합동 장례 계약서 원본, 4인분.”'),
  moru('저 4인분이 우리야.'),
  say('ye', '메뉴판에 이름이 올라간 건 처음이야. 생각보다 안 기뻐.', 1),
];

export const tale: Tale = {
  looks: {
    cabinet: { fact: 'B', needs: 'A', pic: 'papers', early: n('파란 서류함이다. 〈대표님 결재 서류〉. 손잡이에 “식사 전입니다”라는 쪽지가 걸려 있다. 한입만 대리에게 먼저 물어보자.'), lines: [
      n('〈대표님 결재 서류〉 칸을 열었다. 일곱 장이 남아 있다. 나머지는 이 자국이 난 끈만 있다.', { pic: 'papers', sound: 'paper' }),
      n('“직원 식당 반찬 하나 늘리기.” “여름휴가 하루 늘리기.” “대표실 정숙.” 장마다 끝에 파란 서명이 있다.', { pic: 'papers' }),
      moru('서명이 다 비슷해 보여. 겹쳐 보면 뭔가 보일 텐데, 종이가 두꺼워서 안 비쳐.')],
      again: n('빈칸에 메모가 있다. “어떤 해부터 서명 맛이 다 똑같습니다. 담백합니다. 사람 맛이 안 납니다. — 한입만”', { pic: 'papers' }) },
    desk: { fact: 'C', needs: 'A', early: n('책상 서랍에 뭔가 들어 있다. 뒤지기 전에 한입만 대리에게 먼저 물어보는 게 좋겠다. 주인이 포크를 들고 있으니까.'), lines: [
      n('책상 서랍에 손전등이 있다. 켜 보니 엄청 밝다. 종이에 대면 뒤 장까지 비친다.', { sound: 'pickup' }), n('손잡이에 “읽을 때 쓰세요”라고 적혀 있다. 새것이다. 이 방에는 읽을 사람이 없다. 먹을 사람만 있다.'),
      moru('이걸로 서류를 겹쳐 볼 수 있겠다. 가방에서 결재 서류를 꺼내면 돼.')],
      again: n('책상에 자국이 남아 있다. 팔꿈치 두 개, 턱 하나. 누가 여기서 아주 오래 졸았다.') },
    books: { fact: 'G', needs: 'A', early: n('이 자국이 난 서류철이 꽂혀 있다. 한입만 대리와 먼저 이야기해 보자. 남의 책장을 뒤지다 식단에 오르면 안 된다.'), lines: [
      n('“〈문서 섭취 규정〉\n제1조. 하루 세 끼를 지킨다. 야식은 결재받은 것만.\n제2조. 스테이플러 심은 뺀다. 철분은 따로 챙긴다.”', { name: '낡은 서류철', sound: 'paper' }),
      n('“제3조. 남의 접시를 넘보지 않는다.\n제4조. 젖은 문서는 문서가 아니라 국이다. 국은 2층 식당 담당이므로, 절대 먹지 않는다.”', { name: '낡은 서류철' }),
      moru('젖으면 안 먹는다고? 근데 이 건물 지하에 물이 어디 있어.'),
      n('맨 뒤에 “이 문서고는 물, 음료, 눈물을 가지고 들어올 수 없습니다”라고 적혀 있다. 눈물에 밑줄이 있다.')],
      again: n('“제4조. 젖은 문서는 국이다.” 규정집 모서리에 이 자국이 있다. 규정도 간식이었던 모양이다.') },
    safe: { fact: 'D', needs: 'A', early: n('커다란 금고다. 안에서 종이가 바스락거린다. 뭐가 들었는지 한입만 대리에게 먼저 물어보자.'), lines: [
      n('커다란 금고다. 안에서 종이가 바스락거린다. 숙성 중이라고 적혀 있다.'), n('“번호는 내가 마지막으로 손수 서명한 서류의 번호 네 자리. 난 손이 떨려서 두 번 똑같이는 못 쓴다네. — 오래오”', { name: '금고 옆 쪽지' }),
      moru('마지막으로 서명한 거면 제일 최근 서류잖아?'), n('다이얼 아래에 메모가 더 있다. “최근 번호로는 안 열렸습니다. 84번 해 봤습니다. — 한입만”')] },
    tv: { fact: 'X', pic: 'tv', lines: [
      n('〈새벽 목장〉이 나온다. 양들이 풀을 뜯는다. 화면 앞에 방석이 하나 놓여 있다.', { pic: 'tv' }), n('방석 옆에 연필 메모. “언젠가 저도 풀을 먹어 보고 싶습니다. 건강에 좋다고 들었습니다.”', { name: '메모' })],
      again: n('목장 주인이 말한다. “우리 애들은 종이를 안 먹어요.” 누가 화면에 작은 가림 종이를 붙여 놨다.', { pic: 'tv' }) },
    table: { fact: 'Y', pic: 'table', lines: [
      n('흰 식탁보, 포크, 소금. 접시마다 이름표가 있다. “품의서 말이”, “시말서 튀김”, “사과문 수프”.', { pic: 'table' }), n('소금 통에 적혀 있다. “시말서는 이미 짭니다. 치지 마세요.”'), moru('눈물로 쓴 거라서?')],
      again: n('빈 접시가 네 개 더 놓여 있다. 가운데 카드에 “야식”이라고 적혀 있다. 4인분이다.', { pic: 'table' }) },
    box: { fact: 'Z', lines: [
      n('상자에 “7년째 수리 결재 대기: 파쇄기”라고 적혀 있다. 열어 보니 파쇄기에 얼음주머니와 반창고가 붙어 있다.', { pic: 'shredder' }), n('메모. “고장 난 게 아니라 쉬는 겁니다. 이 회사에서 유일하게요.”', { name: '메모', pic: 'shredder' })],
      again: n('파쇄기가 자는 것 같다. 이불을 다시 덮어 줬다.', { pic: 'shredder' }) },
  },
  asides: {
    letter: n('“받는 분: 오●● 귀하.” 7년 전 우표. 여기 있는 서류들도 7년 전부터 이상하다.', { pic: 'c1-letter' }),
    card: n('새 신분증이다. 검은 리본에 냅킨 냄새가 밴 것 같다. 여기서는 신분증도 메뉴다.'),
    cancel: n('해지 접수증. “원본과 만나면 효력이 생깁니다.” 아직 못 만났다. 상대가 금고 안에 있다.'),
    umbrella: n('하늘색 우산. {si} 것이다. 울어도 될 때 돌려주기로 했다.'),
    unlit: n('결재 서류 일곱 장. 겹쳐 봤지만 종이가 두꺼워서 안 비친다. 아주 밝은 빛이 있으면 좋겠다.', { pic: 'papers' }),
    torch: n('손전등이다. 끄는 버튼이 없다. 이 회사는 손전등도 야근을 한다.'),
    deed: n('눈물에 푹 젖은 계약서. 해지 접수증이 달라붙어서 한 장이 됐다. 맨 아래 〈최종 확인: 대표〉 칸만 비어 있다.'),
    fresh: n('합동 장례 계약서 원본. 넷의 이름이 나란히 적혀 있다. 한입만 대리의 눈이 이쪽을 떠나지 않는다.', { pic: 'safe' }),
    list: n('직원 312명의 명단. 이름마다 연필로 한 줄씩 적혀 있다. 잉크는 바랬는데 연필은 새것이다.', { pic: 'list' }),
    note: n('실장님의 메모. 글씨가 아주 반듯하다. 끝의 물음표에서 딱 한 번 흔들렸다.', { name: '메모', pic: 'memo' }),
    vbox: n('상자에 “숙성 3년 미만. 아직 떫음”이라고 적혀 있다.'), stool: n('간식 상자다. 영수증이 종류별로 들어 있다. 편의점, 문구점, 세탁소. 세탁소 것이 제일 많이 남았다.'),
    lift: n('승강기다. 버튼이 하나뿐이다. “견본관.” 눌러도 불이 안 들어온다. “직원과 이야기를 마치신 뒤에 누르세요.”', { sound: 'clack' }),
    open: n('금고는 비었다. 벨벳 위에 계약서 모양 자국만 남았다.', { pic: 'safe' }),
    way: n('이 줄은 아까 한입만 대리가 지나온 줄이다. 책장이 있던 자리에 냅킨 한 장만 남아 있다.'),
    nowhere: n('책장에 막혔다. 틈 옆의 책장을 밀어서 길을 옮기자.'),
  },
  talks: {
    bit: { hello: has => has('H') ? bit('오늘은 여기까지 하겠습니다. 배가 부르네요. 7년 만에 처음입니다.', 2) : has('F') ? bit('오늘 야식은 취소입니다. 국은 제 담당이 아니라서요.', 1) : has('E') ? bit('기다리고 있습니다. 급하지 않습니다. 배만 고픕니다.', 0) : has('A') ? bit('천천히 둘러보세요. 침만 흘리지 말아 주세요. 젖으면 곤란하거든요.', 0) : bit('네, 한입만입니다. 이름은 성이 한, 이름이 입만입니다. 업무랑은 우연입니다.', 0), topics: [
      { id: 'contract', ask: '우리 계약서 좀 주세요', fact: 'A', lines: [
        bit('금고에 있습니다. 04시 20분에 먹을 거라서 재우고 있어요. 원본은 재우면 부드럽습니다.', 0),
        moru('먹지 말고 주시면 안 돼요?'), bit('드리면 파쇄 실적이 하나 빕니다. 빈칸이 생기면 제가 시말서를 써야 하고, 그 시말서도 제가 먹습니다.', 1),
        moru('그럼 저희가 먼저 꺼내면요?'), bit('그건 말릴 규정이 없네요. 근데 번호는 저도 모릅니다. 금고는 책장 세 줄 너머, 맨 위 오른쪽 방이에요.', 0),
        bit('책장은 레일 위에 있어서 옆에서 밀면 움직입니다. 줄마다 빈틈이 한 칸이에요. 두 칸은 결재가 안 났습니다.', 0)] },
      { id: 'taste', ask: '제일 맛있는 서류는 뭐예요?', until: 'E', lines: [bit('사직서요. 쓴 사람의 마음이 바삭하게 살아 있습니다. 다만 다음 날 꼭 돌려 달라고 오세요. 곤란합니다.', 2), bit('제일 싫은 건 개인정보 동의서입니다. 깁니다. 끝까지 먹어 본 사람이 없습니다.', 1)] },
      { id: 'boss', ask: '대표님 서명은 어떤 맛이에요?', needs: 'B', lines: [bit('예전에는 달았어요. 잉크가 번지고, 가끔 커피 맛도 났습니다. 언제부턴가 매달 똑같은 맛입니다.', 0), moru('언제부터요?'), bit('글쎄요. 여름휴가 지나고부터였나. 저는 날짜는 안 먹습니다. 숫자는 살찌거든요.', 0)] },
      { id: 'spare', ask: '한입만 대리님, 울어요?', fact: 'H', needs: 'F' },
      { id: 'out', ask: '여기서 나가는 길은요?', needs: 'H', lines: [bit('승강기에 버튼이 하나 있습니다. 견본관이요. 해지하신 고객님은 바로 견본관으로 모시게 돼 있어요. 다시 가입하시라고요.', 0), moru('해지한 사람이 나가는 길이 매장이라고?'), bit('네. 출구를 그렇게 지으면 매출이 는대요. 그 보고서가 참 느끼했습니다.', 1)] },
    ] },
    si: { hello: has => has('H') ? say('si', '아, 시원하다. 울 수 있다는 건 좋은 거구나. 흐엉. 좋아서 우는 거야.', 2) : has('F') ? say('si', '흐어어엉! 안 멈춰! 근데 기분 좋아! 흐어어엉!', 0) : say('si', '나… 큰일 났어. 눈물이 안 나와.', 1), topics: [
      { id: 'dry', ask: '눈물이 안 나온다고?', until: 'F', lines: [say('si', '사과팀에서 다 썼나 봐. 슬픈 생각을 해도 그냥 슬퍼. 물이 안 나와. 나 이제 뭐로 살아?', 1), moru('보통 사람들은 그렇게 살아.'), say('si', '너무해…. 그것도 울 일인데 안 나와.', 0)] },
      { id: 'cry', ask: '뭘 보면 울 것 같아?', needs: 'E', until: 'F', lines: [say('si', '슬픈 건 이제 안 통해. 고마운 거. 아주 오래 기다렸는데 돌아오는 거. 그런 거면… 아, 말만 해도 코끝이 조금 와.', 0)] },
      { id: 'shelf', ask: '책장 같이 밀어 줄래?', until: 'E', lines: [say('si', '밀어 봤어. 책장이 나를 밀었어. 사이즈가 비슷하면 책장이 이겨.', 1)] },
    ] },
    min: { hello: has => has('H') ? say('min', '312명. 월급만 계산해도 머리가 아파. 근데 실장님은 그걸 혼자 7년을 했어.', 0) : has('F') ? say('min', '야식 취소. 4인분 환불. 완벽해.', 2) : say('min', '여기 종이 값만 따져도 우리보다 비싸. 우리가 싼 거지만.', 0), topics: [
      { id: 'shelf', ask: '책장은 어떻게 밀어야 해?', until: 'E', lines: [
        say('min', '빈칸이 줄마다 하나야. 빈칸 옆 책장을 밀면 빈칸이 한 칸 옮겨 가. 결국 책장이 아니라 빈칸을 옮기는 거지.', 0),
        say('min', '빈칸은 네가 서 있는 통로에서만 옮길 수 있어. 기둥에 막히면 못 가고. 그러니까 위로 올라가기 전에 미리 챙겨.', 0),
        say('min', '꼬이면 처음부터 버튼을 눌러. 무료야. 여기서 유일하게.', 2)] },
      { id: 'sign', ask: '서명 어떻게 봐야 해?', needs: 'BC', until: 'E', lines: [say('min', '사람은 자기 이름도 두 번 똑같이 못 써. 겹쳐서 딱 맞으면 그건 솜씨가 아니라 기계야.', 0), say('min', '종이가 비뚤게 들어갔을 수도 있으니까 옆으로 밀어서 맞춰 봐.', 0)] },
    ] },
    ye: { hello: has => has('H') ? say('ye', '악역인 줄 알았는데 사연이 있네. 이러면 결말이 어려워지는데.', 0) : has('F') ? say('ye', '봤어? 저게 진짜 눈물이야. 나는 죽어도 못 이겨.', 2) : say('ye', '조명 좋고, 먼지 좋고. 근데 배우가 먹힐 수도 있는 무대는 처음이야.', 0), topics: [
      { id: 'cry', ask: '네가 대신 울어 줄 수 있어?', needs: 'E', until: 'F', lines: [say('ye', '당연하지. 봐. (운다) …어때?', 0), n('완벽한 울음이었다. 물은 한 방울도 안 나왔다.'), say('ye', '나는 눈물을 연기하지 않아. 눈물의 느낌을 연기해.', 2)] },
      { id: 'goat', ask: '대리님 시간 좀 끌어 줘', until: 'E', lines: [say('ye', '이미 하고 있어. 메뉴를 하나씩 설명해 달라고 했어. 품의서 말이만 11분째야.', 2)] },
      { id: 'list', ask: '실장님을 어떻게 해야 할까?', needs: 'H', lines: [say('ye', '나쁜 사람이 나쁜 짓을 하면 쉬워. 착한 사람이 나쁜 짓을 하면 3부작이 돼.', 0)] },
    ] },
    goi: { hello: () => say('goi', '모루 고객님. 지금은 쉬는 시간입니다. 04시 10분부터 04시 20분까지. 7년 만에 처음 써 봅니다.', 2), topics: [
      { id: 'break', ask: '전화는 끝났어요?', fact: 'W', lines: [
        say('goi', '잠안와요 고객님께서 잠드셨습니다. 7년 만에 처음이십니다. 제가 자장가를 불러 드렸습니다. 전화비는 제 월급에서 뺐습니다.', 2),
        moru('왜 안 잡아요?'), say('goi', '쉬는 시간에는 일하면 안 됩니다. 법입니다. 저는 법을 지킵니다. …대체로요.', 0),
        say('goi', '다만 10분이 지나면 다시 모시러 가겠습니다. 천천히 가 주십시오. 뛰시면 다칩니다.', 2)] },
      { id: 'list', ask: '그 명단은 뭐예요?', lines: [say('goi', '…읽으셨군요. 이 회사 직원 312명입니다. 아침을 거르는 분, 무릎이 안 좋은 분, 따님이 내년에 학교에 가는 분이 있습니다.', 0), moru('회사가 문을 닫아요?'), say('goi', '닫지 않습니다. 제가 있는 동안은요. 그래서 오늘 네 분 계약이 꼭 필요했습니다. 이번 달 실적이 네 건 모자랍니다.', 0), moru('…딱 네 건이요?'), say('goi', '네. 정중하게 부탁드렸으면 들어주셨을까요.', 1)] },
    ] },
  },
};

export const notes = [
  { id: 'A', from: 'talk', title: '04시 20분 야식', text: '계약서 원본은 맨 위 오른쪽 방 금고에 있다. 한입만 대리가 04시 20분에 먹는다. 번호는 대리도 모른다.' },
  { id: 'B', from: 'thing', title: '결재 서류 일곱 장', text: '장마다 번호 네 자리와 대표의 파란 서명이 있다.' },
  { id: 'C', from: 'thing', title: '손전등', text: '아주 밝다. 가방에서 결재 서류를 꺼내면 두 장을 겹쳐 볼 수 있다.' },
  { id: 'G', from: 'thing', title: '문서 섭취 규정', text: '제4조. 젖은 문서는 문서가 아니라 국이다. 절대 먹지 않는다.' },
  { id: 'D', from: 'thing', title: '금고 번호', text: '대표가 마지막으로 손수 서명한 서류의 번호. 손이 떨려서 두 번 똑같이는 못 쓴다고 한다. 가장 최근 번호로는 안 열렸다.' },
  { id: 'E', from: 'thing', title: '계약서 원본', text: '꺼냈다. 그런데 한입만 대리가 냅킨을 매고 기다린다. 이대로는 야식이다.' },
  { id: 'F', from: 'thing', title: '국이 된 계약서', text: '해지 접수증이 원본과 만났다. 마지막 칸 하나, 대표의 최종 확인만 남았다.' },
  { id: 'H', from: 'talk', title: '312명', text: '한입만 대리가 차마 못 먹은 종이. 직원 312명 명단과 고이 실장의 메모.' },
  { id: 'W', from: 'talk', title: '실장님의 쉬는 시간', text: '잠안와요 고객님이 잠들었다. 고이 실장은 04시 20분까지 쉰다.' },
  { id: 'X', from: 'thing', title: '새벽 목장', text: '한입만 대리가 즐겨 본다. 풀이 부러운 모양이다.' },
  { id: 'Y', from: 'thing', title: '오늘의 식탁', text: '품의서 말이, 시말서 튀김, 사과문 수프.' },
  { id: 'Z', from: 'thing', title: '쉬는 파쇄기', text: '7년 전에 고장 났다. 수리 결재가 아직도 안 났다.' },
  { id: '1', from: 'talk', title: '번진 봉투의 맛', text: '“슬픈 소식 냄새가 납니다. 저는 부고는 안 먹습니다.” 한입만 대리의 말이다.' },
] as const;
