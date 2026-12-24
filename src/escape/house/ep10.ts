import { castName, n, say, type Guest, type Line } from '../../../shared/case';
import { level as first } from './ep01';
import { place, type Level } from './level';
import type { Has, Tale } from './story';
import type { Point } from './walk';

/** Episode 10, "발인". The first episode's building at dawn: its painting, floor and things, with everybody in it.
 * Who the envelope is for, what the report concludes, and the letter itself are in worker/cases/110.ts. */
/** Where Goi goes when he would rather not be handed anything. */
export const retreats: { at: Point; stand: Point; room: string }[] = [
  { at: [812, 312], stand: [812, 350], room: 'hall' }, { at: [380, 290], stand: [380, 326], room: 'lounge' }, { at: [292, 690], stand: [292, 724], room: 'office' },
  { at: [600, 720], stand: [600, 754], room: 'kitchen' }, { at: [1040, 440], stand: [1000, 466], room: 'entrance' },
];
const around: Record<Exclude<Guest, 'goi'>, Point> = {
  ye: [900, 470], min: [566, 420], si: [790, 436], mun: [640, 500], han: [246, 760], ahn: [1150, 406], dam: [1066, 500], bit: [776, 702], nam: [388, 470],
};
/** Everybody at a door, and Goi in the middle with nowhere to excuse himself to. */
const holding: Record<Guest, Point> = {
  goi: [694, 318], ye: [880, 440], min: [660, 510], si: [800, 500], mun: [279, 566], han: [214, 756], ahn: [1084, 404], dam: [1120, 500], bit: [740, 606], nam: [470, 460],
};
/** After the letter: in the lounge, in front of the clock. */
const gathered: Record<Guest, Point> = {
  goi: [352, 260], ye: [420, 330], min: [214, 330], si: [214, 440], mun: [470, 480], han: [350, 480], ahn: [560, 480], dam: [640, 470], bit: [720, 480], nam: [800, 470],
};
export const cast = (has: Has, away: number): Record<Guest, Point> =>
  has('K') ? gathered : has('J') ? holding : { ...around, goi: retreats[has('I') ? 1 + away % 4 : 0]!.at };
const areas = [...first.rooms.filter(r => r.id !== 'hall'), ...first.rooms.filter(r => r.id === 'hall')];
const roomAt = ([x, y]: Point) => areas.find(({ at: [x1, y1, x2, y2] }) => x >= x1 && x <= x2 && y >= y1 && y <= y2)?.id ?? 'hall';
export const levelAt = (has: Has, away: number): Level => {
  const people = cast(has, away), kept = first.places.filter(p => !p.who);
  return { ...first, art: 'c10-', painting: 'c1-', dark: {}, start: [694, 420], returned: [694, 420], waiting: '조문객 신발을 정리하는 중…',
    places: [
      ...(Object.keys(people) as Guest[]).map(id => place(id, id === 'ye' || id === 'min' || id === 'si' ? `{${id}}` : castName(id, ['', '', '']), roomAt(people[id]), [0, 0], id === 'goi' && !has('J') ? retreats[has('I') ? 1 + away % 4 : 0]!.stand : [people[id][0], people[id][1] + 26], id)),
      ...kept],
    tall: { ye: 98, min: 92, si: 90, goi: 104, mun: 96, han: 92, ahn: 102, dam: 92, bit: 94, nam: 96 } };
};

const moru = (text: string, more: Partial<Line> = {}) => say('moru', text, 0, more);
const pic = (name: string, lines: Line[]) => lines.map(line => ({ ...line, pic: name }));

export const opening: Line[] = [
  ...pic('open', [
    n('05시 30분. 1호 빈소. 이번에는 네 명이 누워 있다. 푹신하다. 그게 제일 기분 나쁘다.'),
    say('goi', '조문은 30분입니다. 06시 정각에 전산이 마감되면, 네 분을 고이 모시겠습니다.', 0),
    say('ye', '저 누워서 하는 연기는 처음인데, 이쪽 얼굴이 나아요? 이쪽?', 0),
    say('si', '흐엉, 이름표에 하트가 그려져 있어. 정성이 들어가서 더 무서워.', 1),
  ]),
  ...pic('guests', [
    n('문이 열렸다. 조문객 여섯 분. 밤새 만난 얼굴들이다.', { sound: 'door' }),
    say('dam', '유품 정리하러 왔습니다! …가 아니라, 오늘은 조문이요!', 2),
    say('han', '지상은 3년 만이에요. 눈부시네요. 아직 해도 안 떴는데.', 0),
  ]),
  moru('…근데 우리, 뚜껑이 열려 있는데 왜 누워 있지?'),
  n('네 명이 일어났다. 말리는 사람은 없었다. 규정에 “일어나시면 안 됩니다”가 없다고 한다.'),
];

const help = (who: Exclude<Guest, 'goi'>, lines: Line[]) => ({ id: 'help', ask: '문 하나만 지켜 주실래요?', needs: 'I', until: 'J', lines: lines.map(l => l.who ? l : { ...l, who }) });
export const tale: Tale = {
  looks: {
    book: { fact: 'A', lines: [
      n('방명록에 조문객 여섯 분의 이름이 적혀 있다. 그 옆에 {min이} 직원 312명의 명단을 펼쳐 놨다.', { sound: 'paper' }),
      say('min', '번진 봉투, 받는 분이 “오●● 귀하”잖아. 명단에서 오 씨만 뽑았어. 네 분이야.', 0),
      n('“오늘만, 오한기, 오래오, 오지마.”', { name: '오 씨 네 분' }),
      say('min', '봉투를 본 분들이 오늘 다 왔어. 물어보고 아닌 분부터 지우자. 셋을 지우면 하나가 남아.', 2),
      moru('오늘 밤 마지막 배달이야. 06시 전에 끝낸다.')] },
    awards: { fact: 'H', needs: 'F' },
    soup: { fact: 'X', pic: 'c1-soup', lines: [
      n('육개장 300인분이 아직 끓고 있다. 이제 조문객이 여섯이니 294인분이 남는다.'),
      n('뚜껑의 쪽지. “초는 몇 개 꽂아? 나이대로?” 밑에 답이 적혀 있다. “여섯 개만. 케이크가 작아.”'),
      moru('…이거 그냥 밤새 케이크 얘기였네.')],
      again: n('294인분이 남을 예정이다. 아직은.') },
    radio: { fact: 'Y', pic: 'c1-radio', lines: [
      n('“올여름은 유난히 덥죠? 청취자 여러분, 건강 챙기시고요.”', { name: '라디오' }), moru('이제 누구 목소리인지 안다.'),
      n('오늘은 끄지 않고 끝까지 들었다. 인사 뒤에 작은 소리가 더 있다. “고이 실장, 다 됐나? 자네도 앉아서 듣게.”', { name: '라디오' }),
      n('서서 듣는 사람의 구두 소리가 한 번. 그리고 테이프가 끝났다.', { sound: 'reel' })],
      again: n('“…자네도 앉아서 듣게.” 다들 인사까지만 듣고 껐나 보다. 7년 동안.') },
    sofa: { fact: 'Z', pic: 'c1-sofa', lines: [
      n('쿠션 틈에 손을 넣었다. 또 500원이다.'), moru('이 소파, 하룻밤 이자가 100퍼센트네.', { sound: 'pickup' }), n('이번에는 방명록 옆 부의함에 넣었다. 받을 분이 따로 계시니까.')],
      again: n('이제 진짜 비었다. 소파도 오늘은 퇴근이다.') },
  },
  asides: {
    list: n('직원 312명의 명단. 뒷장의 메모는 이제 외웠다. 오늘 밤에 답을 드리게 될 것 같다.', { pic: 'c7-list' }),
    letter: n('“오●● 귀하. 로열층 1호.” 밤새 들고 다녔더니 이제는 잘 말랐다. 글씨는 여전히 번져 있다.', { pic: 'c1-letter' }),
    known: n('번진 세 글자가 또렷하다. 알고 보면 그렇게 읽힌다. 모르고 볼 때는 왜 그렇게 안 보였을까.', { pic: 'c1-letter' }),
    form: n('사망 신고서. 결론 세 줄은 다 썼다. 신고인 칸이 비어 있다. 상주만 쓸 수 있다.'),
    band: n('노란 줄무늬 완장. 안쪽에 “상주: 제일 먼저 온 사람”이라고 박음질되어 있다.'),
    photo: n('대표님 사진이다. 웃고 계신다. 액자 뒤에 “아직은 걸 수 없음. 고이”라고 적혀 있다.'),
    portrait: n('영정 속 모루가 웃고 있다. 하룻밤 사이에 제일 많이 본 얼굴이다. 이제 그만 내려오고 싶다.', { pic: 'c1-portrait' }),
    portraitReady: n('여기 걸려 있어야 할 사진은 따로 있다. 어딘가에 있을 텐데.', { pic: 'c1-portrait' }),
    portraitDone: n('대표님이 웃고 계신다. 7년 만에 제자리다.', { pic: 'altar' }),
    awards: n('우수 사원 표창장이 일곱 장. 수상자 칸이 전부 “고이”다. 어젯밤에는 서명만 보느라 못 봤다.', { pic: 'c1-awards' }),
    awardsDone: n('표창장 일곱 장. 7년 연속 수상자가 상을 준 사람보다 먼저 울 수는 없었나 보다.', { pic: 'c1-awards' }),
    bookDone: n('방명록 맨 아랫줄이 비어 있다. 제일 가까이 있던 사람이 아직 이름을 안 적었다.', { pic: 'c1-book' }),
    clock: n('벽시계가 05시 30분을 조금 넘겼다. 이 건물의 시각은 전부 이 시계를 따른다.', { pic: 'c1-clock' }),
    door: n('문밖이 푸르스름하다. 버스가 한 대 서 있다. 시동은 켜져 있고, 기사님은 여기 계신다.', { pic: 'c1-door' }),
    shoes: n('신발이 가득하다. 물갈퀴 모양 슬리퍼, 장화, 빨판 자국이 난 덧신 네 켤레. 고이 실장의 구두만 유난히 반짝인다.', { pic: 'c1-shoes' }),
    fuse: n('배전반은 어젯밤에 고친 그대로다. 옆에 새 쪽지가 있다. “수리해 주셔서 감사합니다. 고인께서 손재주가 좋으시네요. - 고이”', { pic: 'c1-fuse' }),
    stairs: n('“지하 안치실. 산 사람 출입 금지.” 어젯밤에는 여기로 도망쳤다. 오늘은 도망칠 사람이 따로 있다.', { pic: 'c1-stairs' }),
    slips: [say('goi', '아, 배달이십니까. 죄송합니다. 갑자기 국이 걱정되어서요.', 1), n('눈을 깜빡이니 없다. 뛰지는 않았다. 문이 아주 조용히 닫혔을 뿐이다.', { sound: 'heels' })],
    slips1: [say('goi', '제가 받을 물건이 아닌 것 같습니다. 잠시 화분에 물을 주고 오겠습니다.', 1), n('화분은 전부 조화다. 고이 실장은 이미 없다.', { sound: 'heels' })],
    slips2: [say('goi', '실례하겠습니다. 손님 구두를 닦아 드려야 해서요. 여섯 켤레입니다. 아니, 스물네 짝입니다.', 1), n('또 놓쳤다. 이렇게 공손하게 도망가는 사람은 처음 본다.', { sound: 'heels' })],
    slips3: [say('goi', '전화가 온 것 같습니다.', 1), n('안 왔다. 하지만 고이 실장은 받으러 갔다.', { sound: 'heels' })],
    plan: [say('ye', '저분은 나갈 문만 있으면 핑계가 생겨. 그러니까 문을 전부 막자. 대역은 많아. 무려 여섯 분!', 2), n('“작전 짜기”로 여섯 문에 한 분씩 세울 수 있다. 누가 어디에 맞을지는 직접 물어보면 된다.')],
  },
  talks: {
    si: { hello: has => has('K') ? say('si', '흐어엉. 이번엔 진짜로 울어도 되는 거지? 시급 없어도 울 거야.', 0) : has('I') ? say('si', '실장님 또 도망갔어? 나 도망가는 사람 보면 눈물 나.', 1) : say('si', '모루야, 내 자리 푹신했어. 그래서 무서웠어.', 0), topics: [
      { id: 'band', ask: '그 완장, 아직 차고 있네?', fact: 'G', needs: 'F' },
      { id: 'heart', ask: '이름표에 왜 하트가 있어?', until: 'F', lines: [say('si', '모루 건 별이고 {min} 건 계산기야. 한 명씩 다르게 그렸어. 이런 걸 보면 화를 못 내겠어. 흐엉.', 0)] },
    ] },
    min: { hello: has => has('K') ? say('min', '7년 치 정산이 한 줄로 끝났어. 오늘 최고로 깔끔해.', 2) : has('I') ? say('min', '문 여섯, 사람 여섯. 딱 떨어지는 계산이야.', 2) : say('min', '마감까지 30분. 남은 배달 한 건. 순서대로 하자.', 0), topics: [
      { id: 'short', ask: '왜 하필 네 건이 모자랄까?', until: 'F', lines: [say('min', '매달 모자랐을 거야. 매달 혼자 채웠을 거고. 봉안당 자리도 실장님이 샀잖아. 그것도 실적이야.', 0), moru('…자기 회사 물건을 자기가 산 거네.')] },
      { id: 'after', ask: '접수가 취소되면 우리는 어떻게 돼?', needs: 'F', until: 'K', lines: [say('min', '살아나지. 대신 밀린 것도 같이 살아나. 카드값, 월세, 네가 나한테 빌린 2만 원.', 2)] },
    ] },
    ye: { hello: has => has('K') ? say('ye', '7년짜리 1인극의 커튼콜이야. 박수는 아직. 하나가 남았어.', 2) : has('I') ? say('ye', '도망치는 상대역을 붙잡는 법? 퇴장로를 없애는 거야.', 2) : say('ye', '마지막 화야. 표정 관리해. 특히 눈썹.', 2), topics: [
      { id: 'cake', ask: '어젯밤 큐카드는 어떻게 했어?', until: 'I', lines: [say('ye', '스물네 장 다 갖고 있어. 1번이 “짠!”이야. 아직도 1번을 못 했어.', 1)] },
      { id: 'plan', ask: '실장님을 어떻게 붙잡지?', needs: 'I', until: 'J', lines: [say('ye', '성격으로 배역을 정하는 거야. 느린 분은 느린 자리, 말 많은 분은 말하는 자리. 물어보면 다 자기 입으로 말해 줘.', 2)] },
    ] },
    han: { hello: has => has('K') ? say('han', '저 정정 서류가 통과됐대요. 3년 만에 살아났어요. 축하 인사는 처음 받아 봐서 연습 중이에요.', 2) : say('han', '오, 여기 볕이 드네요. 17호에는 없던 거예요.', 0), topics: [
      { id: 'mail', ask: '이 봉투, 한기 씨 건 아닌 거죠?', fact: 'B', needs: 'A' },
      help('han', [say('han', '저는 계단이면 어디든 좋아요. 특히 아래로 가는 거요. 저는 서류상 사망자라서 못 들어가는 데가 거의 없거든요.', 2)]),
      { id: 'up', ask: '지상은 어때요?', until: 'I', lines: [say('han', '시끄럽고 따뜻해요. 다들 한 번에 말하네요. 아래층은 한 분씩도 안 하시거든요.', 0)] },
    ] },
    ahn: { hello: has => has('K') ? say('ahn', '출발은… 천천히… 하겠습니다…. 이제… 급할… 일이… 없네요….', 2) : say('ahn', '조문… 왔습니다…. 2번 국도로… 왔는데도… 제가… 1등으로… 출발… 했습니다….', 0), topics: [
      { id: 'mail', ask: '느린 우체통 편지, 언제 넣은 걸까요?', fact: 'C', needs: 'A' },
      help('ahn', [say('ahn', '비켜… 드리는… 건… 잘합니다…. 다만…', 0), n('11초 뒤에 이어졌다.'), say('ahn', '…11분… 걸립니다….', 0)]),
      { id: 'bus', ask: '버스는 누가 지키고 있어요?', until: 'I', lines: [say('ahn', '아무도… 안… 훔쳐 갑니다…. 훔쳐도… 저보다… 느립니다….', 2)] },
    ] },
    mun: { hello: has => has('K') ? say('mun', '접수 완료 도장을 이렇게 세게 찍어 본 건 처음입니다. 책상에도 찍혔네요.', 2) : say('mun', '문상 왔습니다. 봉투는 있는데 번호표가 없어서 줄을 못 섰네요. 뽑는 데가 없더라고요.', 0), topics: [
      { id: 'mail', ask: '이 봉투 받는 분, 민원 낸 적 있어요?', fact: 'D', needs: 'A' },
      help('mun', [say('mun', '저는 급하다고 하셔도 순서대로 모십니다. 대통령님이 오셔도 번호표부터예요. 팔이 여덟 개라 서류는 한 장도 못 빠져나가고요.', 2)]),
      { id: 'stamp', ask: '조문 오면서 도장은 왜 가져왔어요?', until: 'E', lines: [say('mun', '집에 두고 오면 허전해서요. 산책할 때도 가져갑니다. 가로수에 접수해 드렸어요.', 1)] },
    ] },
    bit: { hello: has => has('K') ? say('bit', '아까 그 편지, 냄새가 빠졌습니다. 읽힌 부고는 담백하군요.', 2) : say('bit', '국 냄새를 따라왔습니다. 저도 이제 종이 말고 다른 걸 먹어 보려고요. 떨리네요.', 0), topics: [
      { id: 'taste', ask: '육개장 맛은 어때요?', until: 'I', lines: [say('bit', '첫맛은 고사리, 중간은 대파, 끝은… 쪽지. 쪽지는 제가 습관적으로 먹었습니다. 죄송합니다.', 1)] },
      help('bit', [say('bit', '저는 국솥 앞을 안 떠날 겁니다. 태풍이 와도요. 아직 한입만 먹었거든요.', 2)]),
    ] },
    nam: { hello: has => has('K') ? say('nam', '로열층 1호, 드디어 입주예요! 7년 공실이 풀렸어요! 저 지금 울면서 웃는 거예요! 표정이 하나 더 필요해요!', 2) : say('nam', '어머, 빈소도 남향이네요! 채광 보세요! 아직 해는 안 떴지만 가능성이 보이잖아요!', 2), topics: [
      { id: 'royal', ask: '로열층 1호는 아직 비어 있죠?', until: 'I', lines: [say('nam', '네! 7년째요! 꽃은 매일 바뀌는데 주인만 안 오세요! 관리비는 꼬박꼬박 들어와요! 이런 고객님이 제일 좋은데 제일 걱정돼요!', 0)] },
      help('nam', [say('nam', '문이요? 저는 가만히 서 있는 건 못해요! 대신 말은 안 끊겨요! 제 앞을 지나가시려면 납부 일정표 420회차를 다 들으셔야 해요!', 2)]),
    ] },
    dam: { hello: has => has('K') ? say('dam', '오늘은 하나도 안 챙겨 갈게요. 이 집 물건은 전부 임자가 있네요. 최고예요.', 2) : say('dam', '이 집 신발장 정리 상태가 훌륭해요. 유품이 될 뻔한 네 켤레도 가지런하고요.', 0), topics: [
      { id: 'return', ask: '우리 집 물건은 어떻게 됐어요?', until: 'I', lines: [say('dam', '걱정 마세요! 고인이 아니시면 전부 반품이에요. 이따 댁으로 보내 드릴게요. 조금 많아요. 아주 조금.', 2)] },
      help('dam', [say('dam', '지키는 것보다 숨기는 걸 잘해요. 제 볼에 못 넣은 건 지금까지 피아노밖에 없어요. 구두 같은 건 껌이죠.', 2)]),
    ] },
    goi: { hello: has => has('K') ? say('goi', '앉아서 보니 천장이 높군요. 7년 동안 몰랐습니다.', 2) : has('J') ? say('goi', '…나갈 문이 없군요. 훌륭한 동선입니다.', 1, { pic: 'block' }) : say('goi', '불편하신 데는 없으십니까. 베개는 메밀로 준비했습니다.', 0), topics: [
      { id: 'mourner', ask: '대표님 상주는 누구예요?', fact: 'W', until: 'I' },
      { id: 'five', ask: '다섯 번째 자리는 정말 샘플이에요?', until: 'I', lines: [say('goi', '예. …제 치수로 만든 샘플입니다. 회사가 문을 닫으면 저도 갈 곳이 없어서요.', 0), moru('실장님.'), say('goi', '농담입니다. 반은요.', 2)] },
    ] },
  },
};

export const notes = [
  { id: 'A', from: 'thing', title: '오 씨 네 분', text: '오늘만, 오한기, 오래오, 오지마. 봉투를 본 적 있는 조문객에게 물어보면 아닌 분부터 지울 수 있다.' },
  { id: 'B', from: 'talk', title: '오한기의 말', text: '사망 처리된 사람의 우편은 전부 반송된다. 봉투가 여기까지 왔으니 받는 분은 서류상 살아 있다.' },
  { id: 'C', from: 'talk', title: '안서둘의 말', text: '7년 전 7월에 넣은 편지다. 그때 이 회사에 있던 분에게 보냈다.' },
  { id: 'D', from: 'talk', title: '문서팔의 말', text: '받는 분은 7년 동안 민원이 0건이다. 경비실 오지마 님은 하루에 세 건씩 낸다.' },
  { id: 'E', from: 'thing', title: '배달부 수칙 3조', text: '받는 분이 돌아가셨으면 상주에게 전한다. 그러려면 먼저 사망 신고가 되어야 한다.' },
  { id: 'F', from: 'thing', title: '사망 신고서', text: '결론 세 줄은 채웠다. 신고인 칸에는 상주가 서명해야 한다.' },
  { id: 'G', from: 'talk', title: '상주 완장', text: '제일 먼저 온 사람이 상주가 된다. 7년 전 그날 밤, 제일 먼저 와서 밤새 서 있던 사람이 있다.' },
  { id: 'H', from: 'thing', title: '돌아앉은 액자', text: '표창장 뒤에 대표님 사진이 벽을 보고 걸려 있었다. “아직은 걸 수 없음. 고이.”' },
  { id: 'I', from: 'thing', title: '새 영정', text: '제자리에 제 사진이 걸렸다. 고이 실장은 그 뒤로 나를 정중하게 피한다.' },
  { id: 'J', from: 'thing', title: '문 여섯 개', text: '여섯 분이 문마다 섰다. 고이 실장은 빈소 한가운데에 있다.' },
  { id: 'K', from: 'talk', title: '7년 늦은 배달', text: '7년 걸렸다. 받는 분 대신 상주가 받았다. 배달 완료.' },
  { id: 'W', from: 'talk', title: '상주 칸', text: '고이 실장은 상주가 정해지지 않았다고 했다. 7년째.' },
  { id: 'X', from: 'thing', title: '국솥 쪽지의 답', text: '“초는 여섯 개만. 케이크가 작아.”' },
  { id: 'Y', from: 'thing', title: '라디오의 끝', text: '“고이 실장, 자네도 앉아서 듣게.”' },
  { id: 'Z', from: 'thing', title: '또 500원', text: '이번에는 부의함에 넣었다.' },
] as const;
