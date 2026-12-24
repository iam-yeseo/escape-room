import { useMemo, useState } from 'react';
import { boardFor, castName, pack, unpack, type Friend, type Guest } from '../../../shared/case';
import type { Stage } from '../EscapeGame';
import { pursuer } from './chief';
import { WallClock, Wires } from './Devices';
import { asides, doorstep, fled, homes, level, looks, notes, opening, talks, wallClock } from './ep01';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap, type Mark } from './Map';
import type { Choice } from './Talk';

const friends: Friend[] = ['si', 'min', 'ye'];
const first = ['c1-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0'];
const later = [...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)), 'c1-goi0', 'c1-goi1', 'c1-goi2',
  ...['door', 'portrait', 'sofa', 'shoes', 'radio', 'book', 'clock', 'fuse', 'soup', 'awards', 'stairs', 'letter', 'butler', 'flee', 'cellar'].map(n => 'c1-' + n)];
const end = { picture: 'c1-cellar', alt: '촛불 하나를 들고 서랍 가득한 지하실에 선 네 친구', title: '발인 거부 성공!', soon: '안치실에서는 조용히',
  text: '고인이 빈소를 걸어서 빠져나갔다. 〈영영상조〉 업무 일지에는 ‘외출’로 적혔다.' };

export default function Episode1(stage: Stage) {
  const { wait, busy, error } = stage.save;
  const g = useHouse<'wires' | 'clock'>(stage, { episode: 101, level, first, later, opening });
  const { has, count, say, quiet, open, learn, hear, heard, walk, known, play, names } = g;
  const [hands, setHands] = useState<[number, number]>([0, 0]);
  const [demo, setDemo] = useState<number[][] | null>(null);
  const chasing = has('M') && !has('N'), dawn = has('L');
  const chief = useMemo(() => chasing ? pursuer(homes.goi.at) : null, [chasing]);

  /** What can be asked now. Made while drawing, so what was just heard already looks heard. */
  const menu = (guest: Guest): Choice[] => {
    const who = guest as Friend;
    return [
      ...talks[who].topics.filter(t => !t.needs || has(t.needs)).map(t => ({
        label: t.ask, heard: t.fact ? has(t.fact) : t.id === 'book' ? has('G') : heard.includes(who + t.id),
        act: () => {
          if (t.id === 'book') { guestBook(who); return; }
          hear(who + t.id); learn(t.fact);
          say(t.lines, { menu: who });
        },
      })),
      { label: '물건 보여 주기', icon: 'bag', act: () => g.offer(who) },
      { label: '그만 이야기하기', quiet: true, act: quiet },
    ];
  };
  function greet(who: Friend) {
    const talk = talks[who];
    if (chasing) say(talk.flee);
    else say(has('L') ? talk.dawn : has('J') ? talk.hired : talk.hello, { menu: who });
  }
  function guestBook(who?: Friend) {
    const after = { menu: who };
    if (has('G')) say(asides.book, after);
    else if (!has('F')) say(asides.noMoney, after);
    else say(asides.askMoney, { choices: [
      { label: '500원 내기', icon: 'c1-i-coin', act: () => { learn('G'); play('pickup'); say(asides.pay, after); } },
      { label: '다음에 낼게', quiet: true, act: quiet },
    ] });
  }
  async function door() {
    if (!has('L')) { look('door'); return; }
    if (has('M')) { say(asides.outside); return; }
    const result = await wait({ type: 'operate', station: 'M', moves: [] });
    if (result?.run) { walk.current?.put(doorstep); say(result.pages?.M ?? [], { done: quiet }); }
  }
  async function stairs() {
    if (!has('M')) { look('stairs'); return; }
    const result = await wait({ type: 'operate', station: 'N', moves: [] });
    if (result?.run) g.finish(result.pages?.N ?? []);
  }
  function look(id: string) {
    const thing = looks[id]!, seen = has(thing.fact);
    say((seen ? thing.again : thing.lines).map(l => l.pic ? l : { ...l, pic: thing.pic }), { done: quiet });
    if (!seen) learn(thing.fact);
  }
  function clock() {
    hear('clock');
    if (has('L')) { say(asides.clockDone); return; }
    if (has('JK')) { say(asides.clockReady, { done: () => { quiet(); open('clock'); } }); return; }
    say([...asides.clock, ...(has('J') ? [] : [asides.clockLocked]), ...(has('K') ? [] : [asides.clockDead])]);
  }
  function inspect(place: Place) {
    if (busy || error) return;
    if (place.who) { greet(place.who as Friend); return; }
    play('tap');
    if (place.id === 'door') void door();
    else if (place.id === 'stairs') void stairs();
    else if (place.id === 'book') guestBook();
    else if (place.id === 'clock') clock();
    else if (place.id === 'fuse') {
      if (has('K')) say(asides.fuseDone);
      else if (!has('A')) say(asides.fuseEarly);
      else say(asides.fuseReady, { done: () => { quiet(); open('wires'); } });
    } else if (place.id === 'soup' && !has('K')) say(asides.soupDark);
    else if (place.id === 'portrait' && chasing) say(asides.portraitChase);
    else look(place.id);
  }
  async function show(item: string) {
    const result = await wait({ type: 'show', who: g.partner, item });
    if (!result) return;
    open(null);
    say(result.reply ?? result.pages?.J ?? [], { menu: g.partner });
  }
  async function connect(wires: number[][]) {
    const result = await wait({ type: 'operate', station: 'K', moves: pack(wires) });
    if (result?.run) { setDemo(null); open(null); say(asides.fuseFixed); }
  }
  async function setClock() {
    const result = await wait({ type: 'operate', station: 'L', moves: hands });
    if (!result) return;
    open(null);
    if (result.reply) say(result.reply, { done: () => { quiet(); open('clock'); } });
    else say(result.pages?.L ?? [], { done: quiet });
  }

  const mark = (place: Place): Mark => {
    if (place.who) return talks[place.who as Friend].topics.some(t => (!t.needs || has(t.needs)) && t.fact && !has(t.fact)) ? 'new' : 'seen';
    const ready: Record<string, boolean> = { book: has('F') && !has('G'), clock: has('JK') && !has('L'), door: has('L') && !has('M'), stairs: chasing, fuse: has('A') && !has('K'), soup: has('K') && !has('Q') };
    if (ready[place.id]) return 'ready';
    const fact = looks[place.id]?.fact ?? { book: 'G', clock: 'L', fuse: 'K' }[place.id];
    return fact && !has(fact) ? 'new' : 'seen';
  };
  const goal = !known ? '' : !has('A') ? '일단 나가자. 현관문 살펴보기' : !has('CDE') && !heard.includes('clock') && !count('CDEJ') ? '문이 믿는다는 휴게실 벽시계 살펴보기' : !has('CDE') ? `시계 열쇠를 가진 상주 찾기 · 셋에게 묻기 ${count('CDE')}/3`
    : !has('GHI') ? `셋의 말이 맞는지 증거 찾기 ${count('GHI')}/3` : !has('J') ? '앞뒤가 안 맞는 친구에게 물건 보여 주기' : !has('K') ? '멈춘 벽시계에 전기 넣기'
      : !has('L') ? '벽시계를 나갈 수 있는 시각으로 맞추기' : !has('M') ? '열린 현관문으로 나가기' : '고이 실장보다 먼저 지하 계단으로!';

  const people = friends.map(id => ({ id, at: chasing ? fled[id] : homes[id].at, face: g.face(id, chasing ? 1 : 0), label: castName(id, g.cast) }));
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오늘의 마지막 배달', look: () => look('letter') },
    { id: 'coin', name: '500원', icon: 'c1-i-coin', note: '소파가 준 용돈' },
    { id: 'boots', name: '장화 사진', icon: 'c1-i-boots', note: '바닥까지 바짝 말랐음' },
    { id: 'book', name: '방명록 기록', icon: 'journal', note: '누가 언제 왔는지', fact: true },
    { id: 'rain', name: '비 온 시각', icon: 'radio', note: '라디오가 알려 줌', fact: true },
    { id: 'key', name: '시계 열쇠', icon: 'c1-i-key', note: '상주에게 받음' },
  ];
  const times: [string, string, boolean][] = [
    ['23:10', '{si} 도착', has('J')], ['?', '{si} 도착', has('C') && !has('J')], ['23:20', '비가 쏟아지기 시작', has('I')],
    ['23:25', '{ye} 도착', has('G')], ['23:40', '{min} 도착', has('G')], ['23:50', '모루 도착', true],
  ];
  const wiresDemo = known?.tips.K?.demo;

  return <House g={g} stage={stage} goal={goal} menu={menu} things={things} show={item => void show(item)} notes={notes} end={end}
    diary={<><h3>그날 밤 시각</h3><ol>{times.filter(t => t[2]).map(([time, text]) => <li key={time + text}><b>{time}</b>{names(text)}</li>)}</ol></>}
    sheets={{
      wires: { title: '배전반', side: true, closed: () => setDemo(null), body: hints => known && <>
        <Wires board={boardFor(known.seed)} busy={busy} demo={demo} play={play} solve={wires => void connect(wires)} />
        {wiresDemo && <button className="primary-button" disabled={busy || !!demo} onClick={() => setDemo(unpack(wiresDemo))}>정답 시범 보기</button>}
        {hints('막혔어, 도와줘', 'K')}</> },
      clock: { title: '벽시계', side: true, body: () => <WallClock hands={hands} busy={busy} set={setHands} play={play} confirm={() => void setClock()} /> },
    }}>
    {known && <HouseMap key={known.id} id={known.id} level={level} scene={g.scene} people={people} solid={!chasing} chief={chief} mark={mark}
      lit={{ office: g.visited.includes('office'), kitchen: has('K') }} dawn={dawn} names={names} walk={walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={volume => { play('heels', 1, volume); }} enter={g.enter} visit={inspect}
      caught={() => say(asides.caught, { done: () => { walk.current?.put(level.returned); quiet(); } })}>
      {dawn && <svg className="hs-hands" viewBox="-24 -24 48 48" aria-hidden="true" style={dial}><path d="M0 0V13M0 0V-18" /></svg>}
    </HouseMap>}
  </House>;
}
const px = (n: number) => `calc(var(--k) * ${n}px)`;
const dial = { left: px(wallClock[0] - 24), top: px(wallClock[1] - 24), width: px(48), height: px(48) };
