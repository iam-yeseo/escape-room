import { useEffect, useMemo, useRef, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { buttons, called, queue, type Spot } from '../../../shared/puzzles/queue';
import type { Stage } from '../EscapeGame';
import { homes, levelAt, notes, opening, rules, seat, spotAt, steps, tale, windows } from './ep04';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap, type Person } from './Map';
import { Buttons, Office, Signers, Ticket } from './Office';
import { useStory } from './story';
import type { Point } from './walk';

const first = ['c4-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c1-goi0', 'c4-mun0'];
const later = ['c4-mun1', 'c4-mun2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min', 'goi'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['round', 'eggs', 'wall', 'machine', 'queue', 'eighth', 'four', 'photo', 'plant', 'report', 'three', 'sign', 'pile', 'stop', 'bus', 'i-ticket'].map(n => 'c4-' + n), 'crate', 'c1-portrait', 'c1-letter'];
const end = { picture: 'c4-bus', alt: '고이 실장이 문을 잡아 주는 장의버스와, 운전석에서 천천히 손을 흔드는 나무늘보 기사', title: '접수 완료!', soon: '새벽 휴게소',
  text: '사망 취소 접수증을 받았다. 처리까지 영업일 7일, 발인까지 세 시간. 본사 가는 첫차는 조용하고, 창가 자리는 이미 정해져 있다.' };
const STEP_MS = 230, focus: Point = [815, 480];

export default function Episode4(stage: Stage) {
  const [lit, light] = useState('a'), [calling, setCalling] = useState(false);
  const run = stage.save.state?.run, saved = (ids: string) => !!run && [...ids].every(id => run.known.includes(id));
  // The line stands until window 4 is reached, and comes back while Goi waits in it.
  const line = calling ? lit : saved('K') ? null : lit, known = ['I', 'Q', 'R', 'U'].filter(saved).join('');
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id)), line), [known, line]);
  const g = useHouse<'ticket' | 'bail'>(stage, { episode: 104, level, first, later, opening }), { has, say, open, play, quiet, walk } = g;
  const s = useStory(g, stage, tale);
  const [desk, setDesk] = useState('w2');
  const [chief, setChief] = useState<{ spot: Spot; at: Point; moves: number[]; idle: number }>({ spot: queue.chief, at: spotAt(queue.chief), moves: [], idle: 0 });
  const [moving, setMoving] = useState(false), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const line4 = () => { light('c'); setChief({ spot: queue.chief, at: spotAt(queue.chief), moves: [], idle: 0 }); };
  const sit = () => { line4(); setCalling(true); walk.current?.put(seat); };
  async function press(id: string) {
    if (moving || !calling && id === line) return;
    play('reel'); light(id);
    if (!calling) return;
    const spot = called(chief.spot, id), way = steps(chief.spot, spot, id), moves = [...chief.moves, buttons.findIndex(b => b.id === id)], idle = way.length ? 0 : chief.idle + 1;
    setMoving(true);
    for (const at of way) {
      setChief(old => ({ ...old, at })); play('step', .8);
      await new Promise(done => setTimeout(done, STEP_MS));
      if (!alive.current) return;
    }
    setChief({ spot, at: spotAt(spot), moves, idle }); setMoving(false);
    if (spot[0] === queue.desk[0] && spot[1] === queue.desk[1]) void s.answer('R', moves, () => { setCalling(false); quiet(); });
    else if (idle >= 3 || moves.length >= 38) { say(tale.asides.stuck!); line4(); }
  }
  const bail = () => { quiet(); open('bail'); };
  function window4() {
    if (!has('K')) void s.tell('K');
    else if (!has('L')) say(tale.asides.noPhoto!, { menu: 'mun' });
    else if (!has('N')) say(tale.asides.noBank!, { menu: 'mun' });
    else if (!has('M')) { if (g.heard.includes('photo')) bail(); else { g.hear('photo'); say(tale.asides.photo!, { done: bail }); } }
    else if (!has('O')) say(tale.asides.plantFirst!, { menu: 'mun' });
    else if (!has('P')) say(tale.asides.reportFirst!, { menu: 'mun' });
    else if (!has('Q')) bail();
    else if (!has('R')) sit();
    else say(tale.asides.window4!, { menu: 'mun' });
  }
  async function leave() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  function inspect(place: Place) {
    if (place.id in windows) setDesk(place.id);
    const paper = { w1: 'T', w2: 'S', w5: has('O') && !has('P') ? 'P' : 'U' }[place.id], ready = !!paper && !has(paper) && has({ T: 'S', S: 'R', U: 'T', P: 'O' }[paper]!);
    s.inspect(place, {
      ...(/^w[1235]$/.test(place.id) ? { [place.id]: ready ? () => void s.tell(paper!) : has('U') ? () => say(tale.asides.done!, { menu: 'mun' }) : () => s.look(place.id, 'mun') } : {}),
      w4: window4, sign: has('U') && (() => void leave()), bus: () => void leave(),
    });
  }
  const sign = (at: number) => void s.answer(has('P') ? 'Q' : 'M', [at], () => { if (has('P')) { quiet(); sit(); } else quiet(); }, bail);

  const goal = !g.known ? '' : !has('A') ? '99번 번호표로 66번이 되기' : !has('BCDE') ? `창구 네 곳에 모두 물어보기 ${g.count('BCDE')}/4` : !has('F') ? '문서팔 주임의 다리 세어 보기'
    : !has('G') ? '안 보이는 여덟 번째 다리 찾기' : !has('I') ? '번호표 기계에서 ‘고인’ 버튼 찾기' : !has('K') ? '줄의 색을 바꿔 가며 4번 창구까지 걷기' : !has('L') ? '얼굴 사진 구하기'
      : !has('N') ? '누가 얼마를 갖고 있는지 알아보기' : !has('M') ? '4번 창구에서 보증인 고르기' : !has('O') ? '화분 뒤의 네 번째 조건 읽기' : !has('P') ? '5번 창구에서 누가 신고했는지 보기'
        : !has('Q') ? '네 조건을 다 채우는 보증인 고르기' : !has('R') ? '방석에 앉아 고이 실장을 4번 창구로 부르기' : !has('S') ? '임시 신분증으로 막힌 고리 풀기' : !has('T') ? '1번 창구에서 새 신분증 받기'
          : !has('U') ? '5번 창구에서 사망 취소하기' : '정류장에서 본사행 첫차 타기';

  const people: Person[] = [
    ...s.folk({ min: homes.min, si: homes.si, ye: homes.ye, goi: calling ? chief.at : homes.goi }),
    { id: 'mun', at: calling ? windows.w4! : desk === 'w4' && !has('I') ? windows.w2! : windows[desk]!, face: g.face('mun'), label: g.label('mun') },
  ];
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'ticket', name: '번호표', icon: 'c4-i-ticket', note: has('A') ? '66번' : '99번', look: () => open('ticket') },
    { id: 'wallet', name: '구멍 난 신분증', icon: 'c3-i-wallet', note: '통풍이 잘됨', look: note('wallet') },
    { id: 'temp', name: '체온표', icon: 'c4-i-temp', note: '36.5도', look: note('temp') },
    { id: 'bank', name: '명세표 네 장', icon: 'c4-i-bank', note: '다들 두고 감', look: note('bank') },
    { id: 'portrait', name: '영정', icon: 'c4-i-portrait', note: '액자째', look: note('portrait') },
    { id: 'pass', name: '임시 신분증', icon: 'c4-i-pass', note: '고인용', look: note('pass') },
    { id: 'alive', name: '생존확인서', icon: 'c4-i-alive', note: '살아 있음을 확인함', look: note('alive') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
  ];
  const learned = rules.filter(([, ids]) => has(ids));
  const busy = g.blocked || moving;

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'ye' && !has('A') && { label: '번호표 꺼내 보기', act: () => { quiet(); open('ticket'); } }])}
    things={things} show={item => void s.show(item)} notes={[...notes]} end={end}
    diary={learned.length > 0 && <><h3>이 민원실의 규칙</h3><ol className="plain">{learned.map(([text]) => <li key={text}>{text}</li>)}</ol></>}
    sheets={{
      ticket: { title: '번호표', body: () => <Ticket turned={has('A')} turn={over => { play('paper'); if (over && !has('A')) { g.learn('A'); play('ding'); } }} /> },
      bail: { title: '보증인 고르기', body: hints => <><Signers key={has('P') ? 4 : 3} has={has} cast={g.cast} busy={stage.save.busy} sign={sign} />{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={people} chief={null} mark={place => s.mark(place, {
      w1: has('S') && !has('T'), w2: has('R') && !has('S'), w3: false, w5: has('O') && !has('P') || has('T') && !has('U'), w4: true, bus: true, sign: has('U'), wall: has('BCDEF'),
      ...Object.fromEntries(['w1', 'w2', 'w3', 'w5'].filter((_, i) => has('A') && !has('BCDE'[i]!)).map(id => [id, true])),
    })} names={g.names} walk={walk} lift={g.lift} blocked={busy || calling} focus={calling ? focus : null} step={() => play('step')} heels={() => {}} enter={g.enter} visit={inspect} caught={() => {}}
      lost={() => { if (has('I') && !has('K')) say(tale.asides.lost!); }}>
      <Office number={has('P') ? 68 : 66} lit={line} open={has('I')} />
    </HouseMap>}
    {g.known && !g.script && !g.panel && (calling || has('I') && !has('K')) && <Buttons low={calling} lit={line} press={id => void press(id)} busy={busy}>
      {calling && <><button type="button" disabled={busy} onClick={() => { play('reel'); line4(); }}>줄 다시 세우기</button><button type="button" disabled={busy} onClick={() => setCalling(false)}>잠깐 일어나기</button></>}
    </Buttons>}
  </House>;
}
