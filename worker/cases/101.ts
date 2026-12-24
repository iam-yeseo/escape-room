import { boardFor, flip, knows, n, pack, say, unpack, wired, type Friend, type Line } from '../../shared/case';
import type { Case } from '../case';

/** Episode 1, "고인 오셨어요?": which accusation is right, what follows it, and every hint. */
const pages: Case['pages'] = {
  J: [
    say('moru', '비는 11시 20분부터 왔대. 그런데 네 장화는 바닥까지 말랐어.'),
    say('si', '…비 오기 전에 왔어. 11시 10분. 1등 해 본 거 처음인데 하필 이거야.', 1),
    say('moru', '왜 말 안 했어?'),
    say('si', '제일 먼저 온 사람이 상주잖아. 상주가 148만 원을 내는데, 내 통장에 3만 2천 원 있거든.', 1),
    say('si', '상주 완장 받을 때 시계 열쇠도 같이 주더라. 이거라도 가져갈래?', 2),
    n('시계 열쇠를 받았다. 고인에게 열쇠를 넘기는 상주는 개업 이래 처음일 것이다.', { sound: 'pickup' }),
  ],
  L: [
    n('긴바늘이 12에 닿자, 건물 전체가 한숨처럼 낮게 울린다.'),
    n('“06시 00분입니다. 고 모루 님의 발인을 시작하겠습니다. 유족께서는 고인을 놓치지 않게 주의해 주십시오.”', { name: '안내 방송', sound: 'chime' }),
    say('moru', '놓치지 않게?'),
    n('현관 쪽에서 철컥, 문이 풀렸다.', { sound: 'unlock' }),
  ],
  M: [
    n('손잡이를 잡으려는 순간, 바깥에서 누가 먼저 문을 연다.', { pic: 'butler', sound: 'door' }),
    say('goi', '어머, 서 계셨네요. 보통은 누워서 기다리시는데.', 0, { pic: 'butler' }),
    say('goi', '〈영영상조〉 의전실 고이 실장입니다. 고이 모시러 왔습니다.', 1, { pic: 'butler' }),
    say('moru', '저 살아 있는데요.', 0, { pic: 'butler' }),
    say('goi', '네. 다들 처음엔 그러세요.', 2, { pic: 'butler' }),
    say('goi', '차는 따뜻하게 데워 놨습니다. 천천히 나오세요. 저는 절대 뛰지 않습니다.', 2, { pic: 'butler' }),
    say('si', '모루야, 지하! 사무실에 지하 계단!', 1),
  ],
  N: [
    n('“산 사람 출입 금지.” 밧줄을 넘는 데 망설임은 없었다. 이번만큼은 자격이 충분했다.', { pic: 'flee' }),
    say('goi', '어머, 거기는 난방이 안 되는데.', 1, { pic: 'flee', sound: 'heels' }),
    say('moru', '너희는 왜 내려와? 산 사람 출입 금지라며.', 0, { pic: 'cellar' }),
    say('min', '걸리면 벌금 3만 원이야. 상주 앞으로 달아 뒀어.', 0, { pic: 'cellar' }),
    say('si', '흐어엉. 이제 2천 원 남았어.', 0, { pic: 'cellar' }),
    say('ye', '쉿. 저 서랍들… 방금 하나가 안에서 열렸어.', 1, { pic: 'cellar' }),
  ],
};

const shrug: Record<Friend, Record<string, Line>> = {
  si: {
    letter: say('si', '받는 사람이 안 보이네. 나한테 온 거면 반송해 줘. 요즘 오는 건 다 고지서야.'),
    coin: say('si', '오백 원? 그거면 양파 반 개야. 반 개면 20분은 울 수 있어.', 2),
    boots: say('si', '예쁘지? 비 올 때 신으려고 샀어.', 2),
    book: say('si', '내 이름이 없다고? 눈물이 앞을 가려서 못 적었어.', 1),
    rain: say('si', '11시 20분? 맞아, 그때 쏟아졌지. 나 그때… 뛰고 있었어. 아마도.', 1),
    key: say('si', '그거 이제 네 거야. 환불은 안 돼.', 2),
  },
  min: {
    letter: say('min', '받는 사람이 없으면 접수 못 해. 이름부터 말려 와.'),
    coin: say('min', '봉투에 넣어서 줘. 동전은 소리가 나서 다 알아.', 1),
    boots: say('min', '신발은 부의금으로 안 받아.'),
    book: say('min', '내가 관리하는 장부야. 11시 40분. 1분도 안 틀려.', 2),
    rain: say('min', '비 온 건 알아. 내 운동화가 증인이야.'),
    key: say('min', '시계 열쇠는 상주 물품이야. 대여 대장에 적어 둘게.', 1),
  },
  ye: {
    letter: say('ye', '오, 소품 좋다. 클라이맥스에 뜯자.', 2),
    coin: say('ye', '동전 던지기로 입장 순서 정하게? 나 그런 거 좋아해.', 2),
    boots: say('ye', '소품이야? 좋다, 2부에 쓰자.', 2),
    book: say('ye', '내 글씨 예쁘지. 이름 첫 줄에 쓰는 기분, 최고였어.', 2),
    rain: say('ye', '맞아, 딱 나올 때 쏟아졌어. 구두는 망했는데 등장 효과는 최고였지.'),
    key: say('ye', '시계는 12시에 맞추자. 꼭 12시. 이유는 묻지 말고.', 1),
  },
};
/** The one lie that can be proved: boots that stayed dry in the rain. A page id once everything is in hand. */
const boots: Case['show'][string][string] = run => {
  if (knows(run, 'J')) return say('si', '알았어, 알았다고. 1등은 나야. 이제 그 사진 좀 지워.', 1);
  if (!knows(run, 'C')) return shrug.si.boots!;
  if (!knows(run, 'I')) return say('si', '장화가 마른 게 뭐. 비 오기 전에 왔다는 증거라도 있어? 비가 언제 왔는지도 모르면서.', 1);
  if (!knows(run, 'G')) return say('si', '신발이 빨리 말랐을 수도 있지. 남들은 언제 왔는데? 적어 둔 거라도 있어?', 1);
  if (!knows(run, 'DE')) return say('si', '왜 나한테만 그래. 다른 애들한테도 누가 먼저 왔는지 물어봤어?', 1);
  return 'J';
};

function wrongTime(hour: number, minute: number): Line[] {
  if (!hour && !minute) return [
    n('건물 불이 한꺼번에 꺼질 뻔했다. 친구 셋이 동시에 소리친다.'), n('“아직 아니야!”', { name: '셋이 동시에' }),
    say('moru', '뭐가 아직인데?'), n('셋 다 갑자기 천장을 본다.')];
  if (hour === 6) return [n('단말이 빨갛게 깜빡인다. “지각하신 고인은 퇴실하실 수 없습니다. 정각에 맞춰 주십시오.”', { name: '출입 단말' })];
  if (hour > 6) return [n('식당에서 육개장 300인분을 데우기 시작했다. 얼른 되돌렸다.')];
  return [n(`건물이 ${hour || 12}시 ${minute ? minute * 5 + '분' : '정각'}이 됐다. 아무 일도 없다. 고인에게는 정말 시간이 많다.`)];
}

const guide: Case['guide'] = {
  A: ['나가는 문은 저쪽이야! 퇴장은 아직 이르지만.', '현관문이 언제 열리는지 단말에 적혀 있어. 흐엉.', '현관문 옆 단말. 읽어.'],
  F: ['방명록에 누가 언제 왔는지 다 적혀 있어. {min이} 그냥은 안 보여 주지만.', '돈이 없으면 소파 틈을 봐. 나도 자주 그래.', '휴게실 초록 소파. 500원.'],
  CDE: ['셋한테 똑같은 걸 물어봐. 대답이 재밌을 거야.', '누가 제일 먼저 왔는지… 나한테도 물어봐 줘. 떨린다.', '우리 셋한테 전부 “누가 제일 먼저 왔어?”'],
  G: ['방명록은 꼭 봐야지. 내 글씨가 있는데.', '500원이면 부의금 되는 거 알아? 표정은 좀 안 좋아지지만.', '접수대에서 500원 내고 방명록.'],
  H: ['의상은 발끝부터야. 다들 뭘 신고 왔게?', '신발장은… 안 봐도 되지 않을까? 흐엉.', '현관 신발장. 젖은 것과 안 젖은 것.'],
  I: ['배경 음악이 필요하면 휴게실로 가 봐.', '비가 언제부터 왔는지 라디오가 계속 말해 줘.', '휴게실 라디오. 비 시작 시각.'],
  J: ['한 명은 의상이 대사랑 안 맞아. 젖었다는데 안 젖었어.', '비는 11시 20분부터래. 그런데 장화가 말랐으면… 아니야, 아무것도 아니야.', '{si}한테 장화 사진을 보여 줘.'],
  K: ['조명 감독이 필요해. 사무실에 배전반이 있던데.', '벽시계가 안 가. 전기가 끊겼나 봐. 사무실 빨간 레버 쪽.', '사무실 오른쪽 벽 배전반. 전선 세 가닥.'],
  L: ['6시는 싫은데… 12시로 하면 안 돼?', '현관문은 6시에만 열린댔지. 열쇠는 너한테 있고.', '벽시계를 6시 정각으로.'],
  M: ['문 열렸다! 퇴장 음악 준비할게.', '현관문은 열렸는데… 구두 소리 들리지 않아?', '현관문으로 가.'],
  N: ['뛰어! 아니, 우아하게 뛰어!', '실장님은 안 뛰어. 그러니까 우리가 뛰면 돼!', '사무실 왼쪽 아래 지하 계단.'],
};
const fuse: [string, string, string] = ['벽에 붙은 단자부터 봐. 가장자리로 크게 도는 선이 하나 있어.', '제일 짧아 보이는 길로 이으면 다른 색이 갇혀. 한 가닥은 바깥으로 돌려.', '정답 시범을 재생하면 세 가닥이 차례로 이어져.'];
const answers = [
  [[23, 24, 19, 14], [0, 5, 10, 15, 16, 17, 18, 13, 8, 9], [12, 11, 6, 1, 2, 3]],
  [[23, 18, 19, 14, 9], [5, 0, 1, 2, 3, 8, 13, 12, 17, 22], [7, 6, 11, 10, 15, 20, 21]],
];
export function wiring(seed: number) {
  const { size } = boardFor(seed);
  return answers[(seed >>> 1) % answers.length]!.map(wire => seed & 1 ? wire.map(cell => flip(cell, size)) : wire);
}

export const one: Case = {
  pages, guide, show: { ...shrug, si: { ...shrug.si, boots } },
  machines: { K: { words: fuse, demo: run => pack(wiring(run.seed)) } },
  judge: {
    K: (run, moves, reject) => { if (!wired(boardFor(run.seed), unpack(moves))) return reject('WRONG', '아직 이어지지 않은 전선이 있어.'); },
    L: (_, moves, reject) => {
      const [hour, minute] = moves as number[];
      if (moves.length !== 2 || ![hour, minute].every(v => Number.isInteger(v) && v! >= 0 && v! < 12)) return reject('INVALID_ACTION', '바늘을 다시 맞춰 줘.');
      if (hour !== 6 || minute !== 0) return wrongTime(hour!, minute!);
    },
  },
};
