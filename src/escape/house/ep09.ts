import { n, say, type Line } from '../../../shared/case';
import type { Crew, Posts, Storey } from '../../../shared/puzzles/office';
import { place, type Level } from './level';
import type { Has, Tale } from './story';
import type { Point, Rect } from './walk';

/** Episode 9, "대표님은 부재중". Coordinates are three quarters of public/escape/art/c9-map.webp: 1536 by 1152.
 * What is written in the book, the visit and the machine, and what silences Goi, are in worker/cases/109.ts. */
const walk: Rect[] = [
  [96, 214, 1226, 340], [1220, 246, 1322, 332], [1320, 214, 1440, 340], // third floor, its bridge, the lift
  [96, 560, 1226, 686], [1220, 598, 1322, 680], [1320, 562, 1440, 686],
  [96, 904, 1226, 1032], [1220, 944, 1322, 1024], [1320, 908, 1440, 1034],
];
const still: Rect[] = [
  [122, 170, 264, 252], [322, 214, 362, 238], [428, 100, 456, 250], [684, 220, 928, 314], [980, 180, 1106, 242], [1138, 200, 1212, 258],
  [148, 520, 336, 612], [90, 600, 150, 668], [420, 520, 610, 594], [656, 440, 688, 602], [730, 520, 924, 624], [982, 470, 1072, 590], [1102, 480, 1200, 628],
  [116, 810, 490, 940], [524, 820, 738, 940], [752, 790, 784, 946], [820, 820, 956, 934], [1014, 836, 1160, 942],
];
/** In front of the lift, on each floor. */
export const landing: Record<Storey, Point> = { 1: [1380, 972], 2: [1380, 628], 3: [1380, 286] };
const posts: Record<Exclude<Crew, 'moru'>, Record<Storey, Point>> = {
  si: { 3: [560, 298], 2: [520, 652], 1: [1090, 990] }, min: { 3: [1050, 298], 2: [990, 650], 1: [640, 992] }, ye: { 3: [250, 300], 2: [400, 654], 1: [320, 994] },
};
export const cast = (has: Has, at: Posts): Record<'si' | 'min' | 'ye', Point> & { goi?: Point } => has('F')
  ? { si: [480, 300], min: [548, 312], ye: [616, 300], goi: [1010, 296] } : { si: posts.si[at.si], min: posts.min[at.min], ye: posts.ye[at.ye] };
const below = ([x, y]: Point): Point => [x, y + 28];
const names: Record<Storey, [string, string]> = { 3: ['녹음실', '대표실'], 2: ['서명실', '병실'], 1: ['창고', '기계실'] };
const top: Record<Storey, number> = { 3: 70, 2: 416, 1: 762 }, split: Record<Storey, number> = { 3: 442, 2: 672, 1: 768 };
const storeys: Storey[] = [3, 2, 1];
export const storeyAt = (y: number): Storey => y < top[2] ? 3 : y < top[1] ? 2 : 1;
const roomOf = ([x, y]: Point) => { const s = storeyAt(y); return (x < split[s] ? 'west' : 'east') + s; };
export const levelAt = (has: Has, at: Posts): Level => {
  const people = cast(has, at);
  return {
    art: 'c9-', hall: 'east3', dark: {}, start: landing[3], returned: landing[3], waiting: '대표실의 먼지를 가라앉히는 중…', front: [],
    floor: { size: [1536, 1152], walk, block: still },
    rooms: storeys.flatMap(s => [
      { id: 'west' + s, name: names[s][0], at: [60, top[s], split[s], top[s] + 320] as Rect, pin: [(90 + split[s]) / 2, top[s] + 150] as Point },
      { id: 'east' + s, name: names[s][1], at: [split[s], top[s], 1262, top[s] + 320] as Rect, pin: [(split[s] + 1230) / 2, top[s] + 150] as Point },
      { id: 'lift' + s, name: s + '층 승강기', at: [1262, top[s], 1500, top[s] + 320] as Rect, pin: [1380, top[s] + 150] as Point },
    ]),
    places: [
      ...(['si', 'min', 'ye'] as const).map(id => place(id, `{${id}}`, roomOf(people[id]), [0, 0], below(people[id]), id)),
      ...(people.goi ? [place('goi', '고이 실장', 'east3', [0, 0], [952, 300], 'goi')] : []),
      ...storeys.map(s => place('lift' + s, '승강기', 'lift' + s, [1380, top[s] + 96], [1380, top[s] + 176])),
      place('tape', '녹음기', 'west3', [192, 160], [192, 272]), place('mic', '마이크', 'west3', [340, 160], [376, 262]), place('chair', '대표님 의자', 'east3', [806, 186], [806, 330]),
      place('lunch', '서랍장', 'east3', [1044, 210], [1044, 262]), place('calendar', '벽의 달력', 'east3', [932, 148], [956, 262]),
      place('machine', '서명 기계', 'west2', [240, 520], [240, 632]), place('stack', '서류 더미', 'west2', [514, 560], [470, 618]), place('bed', '빈 침대', 'east2', [830, 566], [830, 648]), place('doctor', '약장', 'east2', [1028, 530], [1040, 616]),
      place('wreath', '화환', 'west1', [300, 866], [300, 962]), place('gifts', '선물 상자', 'west1', [630, 866], [580, 962]), place('winch', '승강기 기계', 'east1', [1086, 884], [1020, 966]), place('gauge', '계기판', 'east1', [888, 874], [888, 958]),
    ],
    tall: { goi: 104, si: 86, min: 86, ye: 90 },
  };
};

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const radio = (who: 'si' | 'min' | 'ye', text: string, face: 0 | 1 | 2 = 0) => say(who, '(무전) ' + text, face);

export const opening: Line[] = [
  n('승강기 안에 작은 금색 판이 붙어 있다. “정원: 한 명(대표님)”.', { pic: 'open', sound: 'lift' }),
  say('ye', '우리 넷인데? 이거 규정 위반이야, 아니면 앙상블이야?', 1, { pic: 'open' }),
  n('승강기가 1층에서 {min을} 내려 주고, 2층에서 {ye을} 내려 줬다. 정중했다. 문이 두 번 다 인사를 했다.', { pic: 'open', sound: 'ding' }),
  say('min', '(무전) 나 1층. 이 승강기, 무게가 아니라 직급을 재는 것 같아.', 0),
  say('si', '우리는 3층까지 왔어. 왜 우리만? 흐엉, 더 무섭잖아.', 1),
  moru('04시 50분. 불 켜진 층마다 우리밖에 없어. 대표님만 만나면 끝이야.'),
];

export const tale: Tale = {
  looks: {
    machine: { fact: 'B', pic: 'machine' },
    lunch: { fact: 'X', lines: [
      n('서랍을 열었다. 보자기로 싼 도시락이 일곱 개 있다. 요일이 적혀 있다. 전부 이번 주 것이고, 전부 그대로다.'), moru('매일 새로 가져다 놓은 거야? 아무도 안 먹는데?'),
      n('맨 위의 쪽지. “오늘은 계란말이를 조금 덜 짜게 했습니다. - 고이”')],
      again: n('일요일 도시락에도 쪽지가 있다. “주말에도 드셔야 합니다.” 다음 날 치우고, 또 놓고. 그걸 7년.') },
    calendar: { fact: 'Y', lines: [n('벽 달력이 7년 전 7월에 멈춰 있다. 30일에 동그라미, 31일에도 동그라미. “휴가 하루 더!”라고 적혀 있다.'), moru('이다음 달을 아무도 안 넘겼네.'), n('달력 밑의 시계는 맞다. 매일 누가 밥을 주는 모양이다.')],
      again: n('31일 동그라미가 제일 크다. 엄청 기대했나 보다.') },
    wreath: { fact: 'Z', lines: [n('비닐도 안 뜯은 화환이다. 리본에 “대표님의 쾌유를 빕니다. 직원 일동”이라고 적혀 있다.'), n('밑에 메모. “전달 보류. 7년 전 7월 31일. 고이.”'), moru('보낸 사람은 있는데 받은 사람이 없네. 배달부로서 마음이 안 좋다.')],
      again: n('조화라서 시들지 않는다. 그래서 더 오래 기다린 것처럼 보인다.') },
  },
  asides: {
    letter: n('“받는 분: 오●● 귀하.” 이 건물에 오씨가 몇 명이지? 한기 씨는 아니라고 했다. 그럼 남는 사람은….', { pic: 'c1-letter' }),
    card: n('새 신분증이다. 대표실에 들어올 때는 아무도 검사하지 않았다. 검사할 사람이 아래층에 갇혀 있다.'),
    deed: n('젖은 계약서. 〈최종 확인: 대표〉 칸 하나만 비어 있다. 거의 다 말랐다. 서둘러야 한다.'),
    list: n('직원 312명의 명단. 뒷장에 이분들을 어디로 모셔야 할지 걱정하는 메모가 있다.', { pic: 'c7-list' }),
    log: n('승강기 운행 장부. 눈물로 닦은 자리가 아직 촉촉하다. 7년 치가 전부 “0회”다. 글씨는 매일 새로 썼다.'),
    reel: n('녹음 원본 한 통. 라벨은 “여름 인사 모음, 한 번에 다 녹음함. 덥다.”'),
    ink: n('빈 잉크병이다. 뚜껑에 “한 달에 한 병. 서명 약 900회”라고 적혀 있다.'),
    visit: n('의사의 왕진 기록. {min이} 옆에 깔끔한 글씨로 옮겨 적어 줬다. 다시 읽어도 조용해진다.', { pic: 'bed' }),
    lunches: n('도시락 일곱 개를 다 들고 왔다. 무겁다. 마음이.'), calendar: n('7년 전 7월. “휴가 하루 더!”가 제일 크게 적혀 있다.'), wreath: n('비닐이 바스락거린다. 받는 사람이 없는 화환이다.'),
    radio: n('꽃 모양 스티커가 붙은 무전기. 휴게소 뽑기 기계에서 네 개를 뽑았다. {min이} 영수증을 챙겨 뒀다.'),
    mic: n('마이크에 “대표님 전용”이라고 적혀 있다. 그런데 높이가 대표님 키가 아니다. 목이 긴 누군가의 키다.'),
    tape: n('커다란 녹음기에 테이프가 걸려 있다. 틀면 여름 인사가 나온다. 목소리를 잘 아는 사람이 들어 보면 좋겠다.', { pic: 'tape' }),
    tapeDone: n('녹음기에 “되감기 주의. 원본은 이것 하나뿐”이라고 적혀 있다. 조심히 놓아뒀다.', { pic: 'tape' }),
    doctor: n('약장에 의사의 왕진 기록이 꽂혀 있다. 글씨가 지렁이 같다. 어떤 영수증도 읽어 내는 사람이라면 읽을 수 있을지도.'),
    doctorDone: n('약장에 남은 건 비타민과 파스뿐이다. 파스는 전부 허리용이다. 오래 서 있는 사람이 쓴 것 같다.'),
    bed: n('침대가 아주 반듯하다. 베개 옆 화병에 오늘 꽂은 꽃이 있다. 침대 밑에 접이식 의자가 하나. 누가 옆을 지켰나 보다.', { pic: 'bed' }),
    stack: n('결재를 기다리는 서류다. 맨 위 제목은 〈서류 더미 정리 계획(안)〉. 이것도 기다리는 중이다.'),
    gifts: n('선물 상자마다 “생신 축하드립니다”가 적혀 있다. 해마다 하나씩, 일곱 개. 리본이 전부 그대로다.', { pic: 'gifts' }),
    winch: n('승강기 기계 옆에 장부가 있다. 먼지가 돌처럼 굳어서 글자가 안 보인다. 따뜻한 물로 살살 닦아야 한다는데, 어디서 구하지? 짠물도 되려나.', { pic: 'winch' }),
    winchDone: n('기계는 멀쩡하다. 7년 동안 안 움직였는데 기름칠은 매일 되어 있다.', { pic: 'winch' }),
    gauge: n('계기판에 바늘이 하나 있다. “대표님 기분: 맑음”. 바늘을 테이프로 붙여 놨다.'),
    chair: n('대표님 의자다. 등을 돌리고 있다. 함부로 돌려 봤다가 진짜로 계시면 큰일이다. 넷이 증거를 다 모은 다음에 보자.', { pic: 'chair' }),
    chairDone: n('빈 의자다. 앉은 자국이 7년 전 그대로다.', { pic: 'chair' }),
    floor: n('다른 층이다. 승강기를 타야 한다.'),
    going: n('증거는 다 말했다. 이제 결정은 고이 실장의 것이다.'),
    // Whoever is sent where nothing needs them says so.
    si3: radio('si', '3층이야. 창밖에 별이 예뻐. 의자가 뒤돌아 있는 건 안 예뻐. 흐엉.', 1), si2: radio('si', '2층이야. 침대가 너무 반듯해. 누가 맨날 정리했나 봐. 눈물 나. 근데 여기서는 필요 없대.', 0),
    min3: radio('min', '3층. 책상 하나가 우리 집 월세 열두 번이야. 내가 읽을 건 없어.', 0), min1: radio('min', '1층. 장부가 있는데 먼지가 굳었어. 나는 안 우니까 도움이 안 돼.', 0),
    ye2: radio('ye', '2층! 의사 글씨는 대본보다 어려워. 난 못 읽겠어.', 1), ye1: radio('ye', '1층! 화환 앞에서 시상식 소감 연습 중. 상은 아직 못 받았어.', 2),
  },
  talks: {
    si: { hello: has => has('J') ? say('si', '고이 실장님도 울어도 되는데. 내 우산 빌려드릴까?', 0) : has('F') ? say('si', '실장님 무서운데 불쌍해. 불쌍한데 무서워. 흐엉, 하나만 해 주세요.', 1) : say('si', '무전기 좋다. 우는 소리도 깨끗하게 들려.', 2), topics: [
      { id: 'cry', ask: '눈물 아직 남았어?', until: 'C', lines: [say('si', '그럼! 아까 물도 마셨어. 어디든 말만 해. 지금은 따뜻한 걸로 나와.', 2)] },
      { id: 'who', ask: '대표님은 어떤 사람일까?', until: 'F', lines: [say('si', '선물을 일곱 개나 받은 사람. 나쁜 사람은 아닐 거야. 나는 작년에 한 개 받았어. 모루가 준 거.', 0)] },
    ] },
    min: { hello: has => has('J') ? say('min', '312명 월급을 혼자 막았어. 정산으로는 말이 안 되는데, 이해는 돼.', 0) : has('F') ? say('min', '증거는 네 개. 말도 네 개. 하나씩 정산하자.', 0) : say('min', '이 회사 영수증을 다 봤어. 대표 식대가 매일 나가. 근데 먹었다는 기록은 없어.', 0), topics: [
      { id: 'read', ask: '의사 글씨도 읽을 수 있어?', until: 'D', lines: [say('min', '병원 영수증 7년 정리했어. 의사 글씨는 숫자처럼 읽어. 아픈 사람이 있으면 데려가 줘. 아니, 아픈 글씨.', 2)] },
      { id: 'rule', ask: '승강기 규칙 다시 알려 줘', until: 'F', lines: [say('min', '한 번에 한 명. 마지막 사람이 내리면 그 층은 불이 꺼져. 불이 꺼지면 실장님이 켜러 와.', 0), say('min', '그러니까 둘 이상 있는 층에서만 한 명이 나갈 수 있어. 어느 층으로든 돼.', 0)] },
    ] },
    ye: { hello: has => has('J') ? say('ye', '7년짜리 1인극이었어. 관객도 박수도 없는.', 0) : has('F') ? say('ye', '법정 드라마 클라이맥스야. 증거를 내밀 때는 천천히. 숨 한 번 쉬고.', 2) : say('ye', '대표실, 녹음실, 병실. 세트가 다 있는데 주연이 안 보여.', 0), topics: [
      { id: 'voice', ask: '목소리 구별 잘해?', until: 'E', lines: [say('ye', '연기 학원에서 배운 건 숨소리 듣기야. 같은 대사는 많아도 같은 숨은 없거든.', 2)] },
      { id: 'argue', ask: '고이 실장을 어떻게 설득하지?', needs: 'F', until: 'J', lines: [say('ye', '저 사람은 다른 설명을 끝없이 만들어. 그러니까 다른 설명이 아예 안 되는 걸 내밀어야 해.', 0)] },
    ] },
    goi: { hello: has => has('J') ? say('goi', '금방 일어나겠습니다. 일어나는 순서가 잠시 생각나지 않을 뿐입니다.', 0, { pic: 'sit' }) : say('goi', '대표님을 뵈러 오셨다면 돌아가 주십시오. 말씀은 제가 전해 드리겠습니다. 전부 다요.', 0, { pic: 'argue' }), topics: [
      { id: 'who', ask: '대표님은 어떤 분이셨어요?', fact: 'W', needs: 'J' },
      { id: 'wall', ask: '벽 뒤에서 어떻게 나오셨어요?', until: 'J', lines: [say('goi', '계단으로 왔습니다. 저는 이 건물의 모든 길을 압니다. 매일 걸으니까요. 하루 2만 보입니다.', 2)] },
      { id: 'rest', ask: '실장님은 언제 쉬세요?', until: 'J', lines: [say('goi', '04시 10분에서 20분입니다. 방금 쓰셨습니다.', 0)] },
    ] },
  },
};

export const notes = [
  { id: 'A', from: 'talk', title: '승강기 규칙', text: '정원 한 명. 아무도 없는 층은 불이 꺼지고, 꺼지면 고이 실장이 켜러 온다. 1층 장부는 먼지를 녹일 따뜻한 물이, 2층 기록은 어떤 글씨든 읽는 사람이, 3층 테이프는 목소리를 아는 사람이 필요하다.' },
  { id: 'B', from: 'thing', title: '서명 기계', text: '2층에서 결재 서류에 똑같은 서명을 찍고 있다. 한 달에 잉크 한 병. 잉크가 떨어졌다.' },
  { id: 'C', from: 'thing', title: '승강기 운행 장부', text: '대표 전용 승강기가 7년 동안 움직인 횟수가 적혀 있다.' },
  { id: 'D', from: 'thing', title: '왕진 기록', text: '7년 전 7월 31일 새벽, 2층 병실에 온 의사의 기록이다.' },
  { id: 'E', from: 'thing', title: '녹음 원본', text: '매주 나가는 라디오 인사의 원본. 테이프는 하나뿐이다.' },
  { id: 'F', from: 'thing', title: '빈 의자', text: '대표실 의자는 비어 있다. 고이 실장이 도시락을 놓으러 왔다.' },
  { id: 'G', from: 'talk', title: '첫 번째 말', text: '대표님은 매일 출근하신다. → 아니다.' }, { id: 'H', from: 'talk', title: '두 번째 말', text: '인사는 매주 새로 녹음한다. → 아니다.' },
  { id: 'I', from: 'talk', title: '세 번째 말', text: '결재는 손수 하신다. → 아니다.' }, { id: 'J', from: 'talk', title: '네 번째 말', text: '고이 실장이 다 말해 줬다. 접수가 안 됐으니 돌아가신 적이 없다고 했다.' },
  { id: 'W', from: 'talk', title: '대표님이라는 사람', text: '휴가를 하루 더 줘 놓고, 정작 그 하루를 못 쓴 사람.' },
  { id: 'X', from: 'thing', title: '도시락 일곱 개', text: '매일 새로 놓고 매일 치운다. 아무도 안 먹었다.' }, { id: 'Y', from: 'thing', title: '멈춘 달력', text: '7년 전 7월. 31일에 “휴가 하루 더!”.' }, { id: 'Z', from: 'thing', title: '안 뜯은 화환', text: '쾌유를 빕니다. 전달 보류.' },
  { id: '1', from: 'talk', title: '고이 실장과 봉투', text: '고이 실장은 봉투를 보고 한참 말이 없었다. “그건 받을 수 없습니다. 제가 받을 것이 아닙니다.”' },
] as const;
