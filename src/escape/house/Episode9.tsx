import { useEffect, useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { claims, dropped, evidence, ride, type Crew, type Posts, type Storey } from '../../../shared/puzzles/office';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { cast, landing, levelAt, notes, opening, tale } from './ep09';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { Bits, HouseMap } from './Map';
import { Argue, Storeys } from './Storeys';
import { useStory } from './story';

const first = ['c9-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0'];
const later = ['c1-goi0', 'c1-goi1', 'c1-goi2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['machine', 'chair', 'bed', 'winch', 'gifts', 'tape', 'sign', 'lunch', 'argue', 'sit', 'past', 'staff', 'four'].map(n => 'c9-' + n), 'c1-letter', 'c7-list'];
const end = { picture: 'c9-four', alt: '빈소 문을 열고 공손히 안내하는 고이 실장과, 문 앞에 멈춰 선 모루와 친구 셋', title: '처음으로 돌아왔다', soon: '발인',
  text: '마감까지 30분. 다섯 개가 준비돼 있고, 하나는 샘플이라고 한다. 가방에는 7년 동안 아무도 안 받은 봉투가 하나 남아 있다.' };

const SAVED = 'escape.floors';
const remembered = (id: string | undefined): Posts => { try { const old = JSON.parse(sessionStorage.getItem(SAVED) ?? 'null'); if (id && old?.id === id) return old.posts; } catch { /* as they were let out */ } return dropped; };
/** What each friend finds, and on which floor. */
const finds: Record<string, string> = { si1: 'C', min2: 'D', ye3: 'E' };

export default function Episode9(stage: Stage) {
  const run = stage.save.state?.run, known = ['F', 'J'].filter(id => run?.known.includes(id)).join('');
  const [posts, set] = useState(() => remembered(run?.id));
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id)), posts), [known, posts]);
  const g = useHouse<'lift' | 'argue'>(stage, { episode: 109, level, first, later, opening }), { has, say, open, play, quiet, walk } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy;
  useEffect(() => { try { sessionStorage.setItem(SAVED, JSON.stringify({ id: run?.id, posts })); } catch { /* optional */ } }, [run?.id, posts]);
  const again = () => { quiet(); open('lift'); };

  function send(who: Crew, to: Storey) {
    play('lift'); set(ride(posts, who, to)); open(null);
    if (who === 'moru') { walk.current?.put(landing[to]); return; }
    const fact = finds[who + to];
    // The last of the three has nobody left to wait for.
    if (fact && !has(fact)) void s.tell(fact, 'CDE'.replace(fact, '').split('').every(has) ? quiet : again); else say(tale.asides[who + to] ?? tale.asides.floor!, { done: again });
  }
  async function leave() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  const lift = () => !has('A') ? void s.tell('A') : has('J') ? void leave() : has('F') ? say(tale.asides.floor!) : open('lift');
  const argue = () => { quiet(); open('argue'); };
  const inspect = (place: Place) => s.inspect(place, {
    lift1: lift, lift2: lift, lift3: lift,
    machine: () => void (has('A') ? s.tell('B') : s.tell('A')),
    tape: () => say(tale.asides[has('E') ? 'tapeDone' : 'tape']!), doctor: () => say(tale.asides[has('D') ? 'doctorDone' : 'doctor']!), winch: () => say(tale.asides[has('C') ? 'winchDone' : 'winch']!),
    chair: () => has('F') ? say(tale.asides.chairDone!) : has('BCDE') ? void s.tell('F') : say(tale.asides.chair!),
  });

  const left = claims.filter(c => !has(c.id)).length;
  const goal = !g.known ? '' : !has('A') ? '승강기 안내문 읽기' : !has('CDE') ? `친구들을 맞는 층으로 보내기 ${g.count('CDE')}/3` : !has('B') ? '2층 서명실 살펴보기' : !has('F') ? '3층 대표님 의자 돌려 보기'
    : left ? `고이 실장에게 증거 내밀기 ${claims.length - left}/${claims.length}` : '승강기로 돌아가기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const found = (id: string, item: string): Thing => { const e = evidence.find(e => e.id === id)!; return { id: item, name: e.name, icon: e.icon, note: e.note, look: note(item) }; };
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
    { id: 'deed', name: '젖은 계약서', icon: 'c7-i-wet', note: '빈칸 하나', look: note('deed') },
    { id: 'list', name: '직원 명단', icon: 'c7-i-list', note: '312명', look: note('list') },
    { id: 'radio', name: '무전기', icon: 'c9-i-radio', note: '네 개 세트', look: note('radio') },
    found('C', 'log'), found('D', 'visit'), found('E', 'reel'), found('B', 'ink'), found('X', 'lunches'), found('Y', 'calendar'), found('Z', 'wreath'),
  ];
  const free = !!g.known && !g.script && !g.panel;

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'goi' && left > 0 && { label: '증거 내밀기', act: argue }])} things={things} show={item => void s.show(item)} notes={[...notes]} end={end}
    diary={has('F') && <><h3>고이 실장의 말</h3><ol className="plain">{claims.map(c => <li key={c.id}>{has(c.id) ? <s>{c.text}</s> : claims.findIndex(d => !has(d.id)) === claims.indexOf(c) ? c.text : '…'}</li>)}</ol></>}
    sheets={{
      lift: { title: '승강기 태우기', side: true, body: hints => <><Storeys posts={posts} named={who => who === 'moru' ? '모루' : g.label(who)} busy={busy} press={() => play('clack')} send={send} />{hints('막혔어, 도와줘')}</> },
      argue: { title: '증거 내밀기', body: hints => <>{g.known && <Argue run={g.known} busy={busy} submit={(claim, card) => void s.answer(claim, [card], claim === 'J' ? quiet : argue, argue)} />}{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={s.folk(cast(has, posts), who => who === 'goi' && has('J') ? 1 : 0)} chief={null}
      mark={place => s.mark(place, { lift1: has('A') && !has('F') || has('J'), lift2: has('A') && !has('F') || has('J'), lift3: !has('F') || has('J'), chair: has('BCDE') && !has('F'), goi: has('F') && left > 0 })} names={g.names} walk={walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={() => {}} enter={g.enter} visit={inspect} caught={() => {}} lost={() => say(tale.asides.floor!)}>
      <Bits list={[!has('X') && ['c9-i-lunches', 1044, 196, 50], ['c9-i-calendar', 932, 178, 44], !has('C') && ['c9-i-log', 1000, 946, 34], !has('D') && ['c9-i-visit', 1012, 560, 28], has('F') && ['c9-i-lunches', 806, 250, 48]]} />
    </HouseMap>}
    {free && has('A') && !has('F') && <div className="hs-keys"><button type="button" disabled={busy} onClick={() => open('lift')}><Icon name="c9-i-radio" size={30} />승강기 태우기</button></div>}
  </House>;
}
