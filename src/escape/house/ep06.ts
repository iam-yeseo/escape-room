import { n, say, type Line } from '../../../shared/case';
import { pad } from '../../../shared/puzzles/line';
import { place, type Level } from './level';
import type { Rounds } from './chief';
import type { Has, Tale } from './story';
import type { Point, Rect } from './walk';

/** Episode 6, "고객님의 사망은 소중합니다". Coordinates are three quarters of public/escape/art/c6-map.webp: 1536 by 1152.
 * Which call holds Goi, who sits where, the three answers and every hint are in worker/cases/106.ts. */
const lobby: Rect = [80, 712, 272, 1018], office: Rect = [362, 242, 1170, 1018], pantry: Rect = [1256, 234, 1462, 506], exchange: Rect = [1256, 772, 1462, 1018];
const walk: Rect[] = [lobby, office, pantry, exchange, [268, 890, 366, 962], [1166, 405, 1260, 476], [1166, 890, 1260, 962]];
/** The twelve desks, laid out like the buttons of a telephone. */
export const booths = Object.fromEntries(pad.map((id, i): [string, Rect] => { const x = [410, 670, 935][i % 3]!, y = [237, 430, 624, 820][Math.floor(i / 3)]!; return [id, [x, y, x + 187, y + 124]]; }));
/** Where to stand at a desk. */
export const seat = (id: string): Point => { const [x1, , x2, y2] = booths[id]!; return [(x1 + x2) / 2, y2 + 20]; };
const furniture: Rect[] = [
  ...Object.values(booths), [100, 818, 242, 860], [224, 748, 266, 782], // the desks, a bench, a plant
  [1262, 200, 1358, 266], [1408, 270, 1456, 304], [1290, 428, 1364, 496], [1264, 700, 1382, 792], // coffee, a plant, a table, the switchboard
];
export const beat: Rounds = {
  home: [1146, 596], desks: Object.fromEntries(pad.map(id => [id, seat(id)])), screens: Object.values(booths), floor: walk, lobby: [80, 700, 330, 1018], nooks: [pantry, exchange],
  round: [[1146, 590], [1146, 398], [634, 398], [634, 590], [386, 590], [386, 786], [634, 786], [634, 980], [898, 980], [898, 590]],
};
type Folk = 'han' | 'si' | 'min' | 'ye';
/** Oh sits at #. The others wait by the lift until Goi has somebody to talk to, then take their desks. */
export const cast = (has: Has): Record<Folk, Point> & { goi?: Point } => ({
  han: seat('#'),
  ...(has('K') ? { si: seat('2'), min: seat('8'), ye: seat('5') } : has('I') ? { si: [1420, 868], min: [1326, 946], ye: [1412, 960] } : { si: [112, 906], min: [166, 988], ye: [222, 912] }),
  ...(has('I') ? { goi: seat('9') } : {}),
});
const below = ([x, y]: Point, dx = 0, dy = 28): Point => [x + dx, y + dy];
export const levelAt = (has: Has): Level => {
  const at = cast(has), room = has('K') ? 'office' : has('I') ? 'exchange' : 'lobby';
  return {
    art: 'c6-', hall: 'office', dark: {}, start: [146, 744], returned: [146, 744], waiting: '상담원을 연결하는 중…', front: [],
    floor: { size: [1536, 1152], walk, block: furniture },
    rooms: [
      { id: 'lobby', name: '로비', at: [56, 548, 318, 1052], pin: [176, 890] }, { id: 'pantry', name: '탕비실', at: [1210, 100, 1486, 540], pin: [1360, 340] },
      { id: 'exchange', name: '교환실', at: [1210, 590, 1486, 1052], pin: [1360, 890] }, { id: 'office', name: '콜센터', at: [334, 100, 1198, 1052], pin: [766, 590] },
    ],
    places: [
      place('han', '오한기', 'office', [0, 0], below(at.han, -70, 6), 'han'),
      place('si', '{si}', room, [0, 0], has('K') ? below(at.si, 56, 6) : has('I') ? below(at.si, 0, 40) : [112, 940], 'si'),
      place('min', '{min}', room, [0, 0], has('K') ? below(at.min, 56, 6) : has('I') ? below(at.min, 0, 40) : [212, 984], 'min'),
      place('ye', '{ye}', room, [0, 0], has('K') ? below(at.ye, 56, 6) : has('I') ? below(at.ye, 0, 40) : [222, 946], 'ye'),
      ...pad.filter(id => id !== '#').map(id => place('d' + id, id + '번 자리', 'office', [booths[id]![0] + 132, booths[id]![1] + 62], has('I') && id === '9' ? below(seat(id), -60, 4) : seat(id))),
      place('lift', '승강기', 'lobby', [146, 646], [146, 734]), place('bench', '로비 벤치', 'lobby', [173, 822], [173, 800]), place('wreath', '문 옆의 화환', 'lobby', [234, 660], [204, 734]),
      place('coffee', '커피 기계', 'pantry', [1294, 190], [1310, 286]), place('notice', '탕비실 게시판', 'pantry', [1412, 178], [1380, 286]), place('round', '둥근 탁자', 'pantry', [1326, 436], [1400, 400]),
      place('board', '교환대', 'exchange', [1323, 700], [1323, 812]), place('memos', '벽의 메모지', 'exchange', [1421, 700], [1424, 800]),
    ],
    tall: { han: 88, goi: 104, si: 86, min: 86, ye: 90 },
  };
};

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const han = (text: string, face: 0 | 1 | 2 = 0, more: Partial<Line> = {}) => say('han', text, face, more);
const auto = (text: string, more: Partial<Line> = {}) => n(text, { name: '자동 응답', ...more });

export const opening: Line[] = [
  n('영영상조 본사. 문이 열리자 전화 열두 대가 한꺼번에 울렸다. 새벽 3시 20분이다.', { pic: 'open', sound: 'ring' }),
  moru('이 시간에 누가 전화를 해?', { pic: 'open' }),
  say('min', '이 회사는 고객이 주로 밤에 생겨.', 0, { pic: 'open' }),
  say('goi', '저는 야간 순찰을 돌겠습니다. 고객님께서는 로비에서 기다려 주십시오. 사무실에서 뵈면 다시 로비로 모시겠습니다. 몇 번이든요.', 2),
  n('해지하러 왔는데 해지 창구가 없다. 똑같이 생긴 자리가 열두 개. 이름표는 하나도 없다.'),
  n('가방에는 하늘색 우산. 버스 짐칸 반품 상자에 있던 {si} 우산이다.'),
  moru('원본 파쇄까지 한 시간. 그 전에 해지만 하면 돼. 해지가 어려워 봤자 얼마나 어렵겠어.'),
];

/** What each number says when it is rung. The two lines that matter most are repeated by whoever sits there. */
export const calls: Record<string, { team: string; lines: Line[] }> = {
  1: { team: '대표 안내', lines: [auto('영영상조입니다. 고객님의 사망은 소중합니다. 가입은 1번, 추가 가입은 2번, 가족 가입은 3번을 눌러 주세요.'), moru('해지는요?'), auto('말씀하신 ‘해지’는 저희가 모르는 단어입니다. 비슷한 말로 ‘가입’이 있습니다.')] },
  2: { team: '사과팀', lines: [auto('죄송합니다. 사과팀입니다. 연결해 드려서 죄송합니다.'), auto('사과는 1절부터 4절까지 있습니다. 끝까지 들으시면 다음 부서로 넘어갑니다. 길어서 죄송합니다.')] },
  3: { team: '대기 음악', lines: [auto('모든 상담원이 통화 중입니다. 대기 인원 0명. 상담원 0명. 예상 대기 시간은 계산하지 않기로 했습니다.'), n('대기 음악이 나온다. 신나는 곡이다. 가사가 “어차피”로 시작한다.')] },
  4: { team: '없는 번호', lines: [auto('지금 거신 번호는 저희 업계에서 쓰지 않는 번호입니다. 다시 걸지 말아 주세요. 직원들이 놀랍니다.'), moru('상조 회사가 4를 무서워해?')] },
  5: { team: '만류팀', lines: [auto('가지 마세요. 만류팀입니다. 정말 끊으시려면 1번, 안 끊으시려면 가만히 계세요.'), auto('…가만히 계시는군요. 그럴 줄 알았습니다. 저희도 좋아합니다.')] },
  6: { team: '상품팀', lines: [auto('상품팀입니다. 오늘만 특가, 1인 가격에 1인 추가. 두 분이 덜 외롭습니다.'), moru('하나 사면 하나 더 주는 걸 왜 여기서 해.')] },
  7: { team: '분실물 센터', lines: [auto('분실물 센터입니다. 지금 보관 중인 물건은 우산 마흔한 개, 왼쪽 구두 열두 짝, 조문객 한 분입니다.'), auto('조문객께서는 잘 지내십니다. 아침도 드셨습니다.')] },
  8: { team: '정산팀', lines: [auto('정산팀입니다. 이 통화는 1초에 33원입니다. 방금 놀라신 것도 포함입니다.'), auto('해지하시면 돌려드릴 금액을 계산하고 있습니다. …계산했습니다. 안 듣는 편이 좋으십니다.')] },
  9: { team: '야간 당직', lines: [n('“야간 당직 고이입니다. 자리를 비웠습니다. 급하신 분은 뒤를 돌아봐 주십시오.”', { name: '고이 실장의 녹음' }), moru('안 돌아볼래.'), n('“이 번호는 직통입니다. 자동으로 끊기지 않습니다. 저도 먼저 끊지 않습니다.”', { name: '고이 실장의 녹음' })] },
  '*': { team: '고객 대기', lines: [auto('기다리는 고객이 한 분 계십니다. 잠안와요 님. 대기 시간 4시간 11분.'), n('“여보세요? 실장님? …아니네. 괜찮아요. 더 기다릴게요. 어차피 잠은 안 와요.”', { name: '잠안와요' })] },
  0: { team: '대표 직통', lines: [auto('뚜. 뚜. 뚜. 통화 중입니다.'), n('화면에 통화 시간이 떴다. 61,362시간 21분.'), moru('…7년? 누구랑 무슨 얘기를 하길래?')] },
  '#': { team: '해지 담당', lines: [han('네에… 해지 담당 오한기입니다…. 방금 출근해서 아직 졸려요.', 0), moru('찾았다! 저 해지할게요!'), han('앞 부서를 다 거쳐서 걸어 주세요. 저는 맨 끝이거든요. 줄을 서면 항상 그래요.', 1)] },
};

export const tale: Tale = {
  looks: {
    bench: { fact: 'A', lines: [
      n('벤치 위에 무선 전화기가 있다. 사내 전용. 누르면 그 번호 자리에서 벨이 울린다.', { sound: 'pickup' }), say('ye', '실장님은 벨이 울리면 무조건 받으러 가. 쫓아오다가도 가. 아까 복도에서 봤어. 프로야.', 0),
      say('min', '일반 통화는 11초 뒤에 자동으로 끊긴대. 그동안은 등을 돌리고 계실 거고.', 0), moru('책상 열두 개가 전화기 숫자판이랑 똑같이 놓여 있네.')],
      again: n('벤치가 따뜻하다. 고이 실장이 방석을 데워 뒀다. 잡혀 올 걸 이미 알고 있다는 뜻이다.') },
    notice: { fact: 'G', pic: 'notice', lines: [
      n('이달의 직원: 고이. 지난달: 고이. 지지난달도. 액자 일곱 개가 전부 같은 얼굴이다. 뒷말이 나올 만한데 뒷말할 직원이 없다.'),
      n('“〈해지 요청 처리 순서〉\n하나. 먼저 사과드린다.\n둘. 돈 이야기로 겁을 드린다.\n셋. 온몸으로 붙잡는다.\n그래도 가시면 그때 해지 담당에게.”', { name: '업무 메모' }),
      n('“※ 한 부서라도 전화를 안 받으면 처음부터 다시.”', { name: '업무 메모' }), moru('밤에는 아무도 없잖아. 그럼 영원히 처음부터네.')],
      again: n('“하나, 사과. 둘, 돈. 셋, 온몸.” 회사의 온 마음이 세 줄에 들어 있다.', { pic: 'notice' }) },
    'd*': { fact: 'H', lines: [
      n('고객 대기 자리다. 메모가 붙어 있다.', { sound: 'pickup' }),
      n('“잠안와요 고객님. 매일 밤 전화하심. 평균 통화 3시간 50분. 용건 없음. 강아지 이야기 많음.”', { name: '응대 메모' }),
      n('“아무 자리로나 돌리지 말 것. 11초 뒤에 끊기면 서운해하심. 반드시 안 끊기는 번호로.”', { name: '응대 메모' }), moru('안 끊기는 번호라….')],
      again: n('전화기에서 작은 콧노래가 새어 나온다. 대기 음악을 따라 부르는 중이다. 4시간째면 외울 만하다.') },
    d0: { fact: 'X', pic: 'zero', lines: [
      n('대표 직통 전화다. 수화기가 내려져 있다. 먼지가 7년 치는 된다.'), n('귀에 대 봤다. 아무 소리도 안 난다. 숨소리도 안 난다. 그런데 초록 불은 켜져 있다.', { pic: 'zero' }),
      moru('대표님은 통화 중인 게 아니라… 그냥 수화기를 안 내려놓은 거 아니야?')],
      again: n('먼지 위에 손가락 자국이 하나 있다. 누가 매일 여기까지 와서, 수화기를 안 내려놓고 돌아간다.', { pic: 'zero' }) },
    d9: { fact: 'Y', pic: 'night', lines: [
      n('고이 실장의 자리다. 도시락, 흰 장갑, 회중시계, 하얀 국화. 전부 자로 잰 듯 놓여 있다.'), n('“내일 할 일. 하나, 계란말이. 둘, 대표님 서명. 셋, 꽃 물 갈기.”', { name: '탁상 메모', pic: 'night' }), moru('서명을 받는 게 아니라… 그냥 서명이라고만 적혀 있네.')],
      again: n('도시락에 손을 댔다가 뗐다. 아직 따뜻하다. 훔쳐 먹으면 정말로 장례가 필요해질 것 같다.', { pic: 'night' }) },
    coffee: { fact: 'Z', lines: [
      n('커피 기계다. 버튼이 세 개. “야근”, “철야”, “무기한”.'), n('컵 밑에 쪽지가 있다. “월급은 매달 나옵니다. 누가 주는지는 묻지 않기로 했습니다. — 낮 근무자 일동”', { name: '쪽지' }), moru('직원이 312명이라더니, 다 낮에만 있구나.')],
      again: n('“무기한”을 눌렀더니 커피가 계속 나온다. 컵을 치우고 도망쳤다.') },
  },
  asides: {
    letter: n('“받는 분: 오●● 귀하.” 여기는 오한기도 있고 오래오 대표도 있다. 후보가 둘이면 하나는 아니다.', { pic: 'c1-letter' }),
    card: n('새 신분증이다. 검은 리본이 있어서 로비 경비가 인사만 하고 보내 줬다.'),
    umbrella: n('하늘색 우산. {si} 것이다. 양파 냄새가 아직 안 빠졌다. 펴면 눈이 맵다.'),
    memo: n('“잠안와요 고객님. 평균 통화 3시간 50분. 반드시 안 끊기는 번호로.”', { name: '응대 메모' }),
    cancel: n('해지 접수증이다. “원본과 만나면 효력이 생깁니다.” 종이끼리 만나야 한다니 소개팅 같다.'),
    d1: n('대표 안내 자리다. 대본이 펴져 있다. “해지라는 말을 들으면: 못 들은 척한다.” 밑줄이 두 번 그어져 있다.'),
    d2: n('책상에 휴지가 여섯 상자. 의자 방석이 무릎 모양으로 꺼져 있다. 여기 직원은 앉지 않았다.'),
    d3: n('아무도 없는 자리에서 헤드셋이 대기 음악을 듣고 있다. 어깨가 있으면 들썩였을 것 같다.'),
    d4: n('4번 자리에는 이름표 대신 “3번 옆”이라고 적혀 있다. 의자에 소금이 뿌려져 있다.'),
    d5: n('책상 다리에 붙잡았던 손자국이 있다. 전화로 하는 일인데 왜 손자국이 있을까.'),
    d6: n('전단이 쌓여 있다. “지금 가입하시면 사은품: 우산.” 41개가 어디서 나왔는지 알겠다.'),
    d7: n('상자에 왼쪽 구두가 열두 짝. 오른쪽은 다들 신고 갔다고 한다. 어떻게 갔을까.'),
    d8: n('계산기 종이가 바닥까지 내려와 있다. 끝에 적힌 숫자는 0. 언제나 회사가 이긴다.'),
    round: n('둥근 탁자다. 의자는 없다. “휴식은 서서, 짧게, 감사하게.”'),
    memos: n('메모지 아홉 장. 다 같은 글씨다. “웃으며 받자.” “울면서 끊지 말자.” “고이야, 밥은 먹었니.”'),
    wreath: n('화환이다. “축 개업”에 줄을 긋고 “삼가”라고 고쳐 썼다. 재활용을 아주 잘하는 회사다.'),
    lift: n('승강기다. 지하 버튼에 “직원 카드를 대세요”라고 적혀 있다. 올라가는 버튼은 아예 없다.', { sound: 'clack' }),
    boardEarly: n('옛날 교환대다. 선을 꽂으면 어느 자리 전화든 다른 자리로 돌릴 수 있다. 지금은 돌릴 전화가 없다.', { pic: 'board' }),
    boardDone: n('선 하나가 *에서 9로 이어져 있다. 선이 가끔 떨린다. 강아지 이야기가 재미있는 대목인가 보다.', { pic: 'board' }),
    held: [say('goi', '네, 고객님. …그래서 그 강아지가요? …저런. 처음부터 다시 말씀해 주십시오.', 2, { pic: 'hold' }), n('고이 실장이 전화선에 감긴 채로 고개를 숙였다. 이쪽을 봤다. 웃었다. 그래도 끊지는 않았다.', { pic: 'hold' })],
    talking: n('고이 실장이 통화 중이다. 옆에 서 있어도 뒤를 안 본다. 통화 예절이 완벽하다. 지금 지나가자.', { pic: 'answer' }),
    caught: [say('goi', '여기 계셨군요. 로비로 모시겠습니다.', 2), n('정중하게 들려서 로비로 옮겨졌다. 발이 바닥에 한 번도 안 닿았다.', { sound: 'heels' })],
    welcome: say('min', '전화기 있잖아. 멀리 있는 번호로 걸고, 그동안 움직여. 통화료는 회사 거야.', 0),
    again: say('si', '또 왔어? 방석이 아직 따뜻해. 우리 여기서 잘 지내.', 0),
    askAgain: n('마지막 확인 멘트가 처음부터 다시 나온다. 지치지도 않는다. 기계니까.', { pic: 'ask' }),
  },
  talks: {
    han: { hello: has => has('L') ? han('첫 해지예요. 액자 하려고요. 벽은 없지만요.', 2) : has('K') ? han('확인 멘트만 끝나면 돼요. 저도 끝까지 들어 본 적은 없어요.', 1) : has('J') ? han('기다릴게요. 저는 기다리는 건 3년째 잘하고 있어요.', 0) : han('어, 모루 님! 살아서 또 뵙네요. 여기서는 드문 일이에요.', 2, { pic: 'penguin' }), topics: [
      { id: 'cancel', ask: '해지 좀 해 주세요!', fact: 'J', lines: [
        han('그럼요. 전화 주세요.'), moru('지금 앞에 있잖아요.'), han('앞에서 하시면 그건 대화예요. 해지는 전화로만 받아요. 규정이에요.', 1),
        han('그것도 세 부서를 차례로 거쳐야 제 전화가 울려요. 근데 밤에는 그 자리가 다 비어요. 그래서 3년 동안 한 번도 안 울렸어요.', 0),
        moru('그럼 그 자리에 누가 앉아서 받으면 되네?'), han('실장님이 순찰 도시는 동안은 안 돼요. 앉자마자 로비로 모셔 가요. 실장님이 아주 긴 전화를 받으시면 모를까요.', 0)] },
      { id: 'chief', ask: '실장님은 왜 저렇게까지 해요?', lines: [han('전에 여쭤봤어요. 왜 혼자 다 하시냐고요.', 0), han('“제가 멈추면 312명이 멈춥니다.” 그러셨어요. 그러고는 제 연하장을 주셨어요.', 1), moru('무서운 사람인지 좋은 사람인지 모르겠어.'), han('둘 다 하시는 것 같아요. 겸직이요.', 2)] },
      { id: 'boss', ask: '대표님 본 적 있어요?', lines: [han('아뇨. 근데 매달 월급 명세서에 서명은 있어요. 3년 동안 한 획도 안 흔들려요. 건강하신가 봐요.', 0), moru('한 획도?'), han('네. 부러워요. 저는 제 이름도 매번 다르게 써요.', 0)] },
      { id: 'sleep', ask: '전화가 안 울리면 뭐 해요?', until: 'K', lines: [han('안 울리는 걸 지켜봐요. 그게 업무예요.', 0), han('가끔 제가 저한테 걸어요. 통화 중이래요. 그럼 조금 바쁜 것 같아서 좋아요.', 2)] },
    ] },
    si: { hello: has => has('K') ? say('si', '죄송합… 아, 너구나. 나 잘했지? 휴지 두 상자 썼어.', 2) : has('I') ? say('si', '실장님 강아지 이야기 듣고 있어. 나도 듣고 싶어. 흐엉.', 0) : say('si', '방석이 따뜻해서 더 무서워. 누가 데운 거야….', 0), topics: [
      { id: 'job', ask: '전화 받을 수 있어?', until: 'K', lines: [say('si', '나는 “죄송합니다”밖에 못 해. 다른 말을 하면 울어. “죄송합니다”를 해도 울긴 우는데 그건 잘 어울려.', 0)] },
      { id: 'umb', ask: '이 우산 네 거지?', lines: [say('si', '응. 아직 주지 마. 지금 받으면 감동받아서 울 거야. 나중에, 울어도 될 때 줘.', 1), moru('울어도 될 때가 따로 있어?'), say('si', '있어. 나도 아무 때나 우는 거 아니야. …아무 때나 우는구나.', 0)] },
      { id: 'dog', ask: '실장님 무슨 얘기 중이야?', fact: 'W', needs: 'I', lines: [
        say('si', '강아지가 소파 밑에 양말을 숨긴대. 실장님이 “소중한 것을 모아 두시는군요” 그랬어. 흐어엉. 너무 다정해.', 0),
        say('si', '그리고 마지막에 이러셨어. “저도 못 보낸 분이 계셔서, 밤이 깁니다.”', 1), moru('…또 그 얘기네.')] },
    ] },
    min: { hello: has => has('K') ? say('min', '상담 1건당 수당이 있대. 나 오늘 3건 했어. 두 건은 연습.', 2) : has('I') ? say('min', '지금 통화료 계산 중이야. 회사가 내는 거라 기분 좋아.', 2) : say('min', '여기 방석 대여료가 분당 0원이야. 무료면 의심해야 해.', 0), topics: [
      { id: 'job', ask: '전화 받을 수 있어?', until: 'K', lines: [say('min', '숫자 나오는 전화만. 감정 나오는 전화는 단가가 안 맞아.', 0)] },
      { id: 'price', ask: '해지하면 돈 내야 해?', until: 'K', lines: [say('min', '무료 상품 해지 위약금이 148만 원이래. 무료인데 비싸. 이런 걸 만든 사람은 천재거나 감옥에 있어야 해.', 1)] },
    ] },
    ye: { hello: has => has('K') ? say('ye', '방금 내 연기 봤어? 고객이 진짜로 안 가고 싶어졌을걸?', 2) : has('I') ? say('ye', '무대 비었다. 배역 줘. 대사 많은 걸로.', 2) : say('ye', '벨 소리에 등장하고 벨 소리에 퇴장하고. 실장님 동선이 완벽해.', 0), topics: [
      { id: 'job', ask: '전화 받을 수 있어?', until: 'K', lines: [say('ye', '붙잡는 역할이면 나야. “가지 마!” 이거 하나로 3막까지 갈 수 있어.', 2)] },
      { id: 'move', ask: '들키지 않고 가는 법 있어?', until: 'I', lines: [say('ye', '저 사람 시선 앞을 막는 건 칸막이뿐이야. 등 뒤로 걷고, 급하면 전화를 걸어. 벨이 울리면 너를 보다가도 가.', 0), say('ye', '교환실이랑 탕비실 안쪽은 안 들여다봐. 거긴 순찰표에 없거든.', 0)] },
    ] },
  },
};

export const notes = [
  { id: 'A', from: 'thing', title: '무선 전화기', text: '누른 번호의 자리에서 벨이 울린다. 고이 실장은 반드시 받으러 간다. 일반 통화는 11초.' },
  { id: 'C', from: 'talk', title: '2번', text: '사과팀. 1절부터 4절까지.' },
  { id: 'D', from: 'talk', title: '8번', text: '정산팀. 1초에 33원.' },
  { id: 'E', from: 'talk', title: '5번', text: '만류팀. 가지 말라고 한다.' },
  { id: 'F', from: 'talk', title: '#번', text: '해지 담당 오한기. 맨 끝이다.' },
  { id: 'J', from: 'talk', title: '해지는 전화로만', text: '세 부서를 차례로 거쳐야 오한기의 전화가 울린다. 밤에는 세 자리가 다 빈다.' },
  { id: 'G', from: 'thing', title: '해지 처리 순서', text: '하나, 사과드린다. 둘, 돈 이야기로 겁을 드린다. 셋, 온몸으로 붙잡는다.' },
  { id: 'H', from: 'thing', title: '잠안와요 고객님', text: '*번에서 기다린다. 평균 통화 3시간 50분. 안 끊기는 번호로 돌려야 한다.' },
  { id: 'W', from: 'talk', title: '고이 실장의 통화', text: '“저도 못 보낸 분이 계셔서, 밤이 깁니다.”' },
  { id: 'X', from: 'thing', title: '대표 직통', text: '7년째 통화 중. 수화기에서는 아무 소리도 안 난다. 먼지가 7년 치.' },
  { id: 'Y', from: 'thing', title: '고이 실장의 할 일', text: '계란말이, 대표님 서명, 꽃 물 갈기.' },
  { id: 'Z', from: 'thing', title: '낮 근무자의 쪽지', text: '월급은 매달 나온다. 누가 주는지는 묻지 않기로 했다.' },
  { id: 'L', from: 'thing', title: '해지 접수증', text: '계약서 원본과 만나야 효력이 생긴다. 원본은 지하 문서고, 파쇄는 04시 20분.' },
] as const;
