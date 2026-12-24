import { useEffect, useMemo, useState } from 'react';
import { castName, type Guest, type Line } from '../../../shared/case';
import type { Stage } from '../EscapeGame';
import { art } from '../pictures';
import { gloom, Lamps, roomName, Slip } from './Basement';
import { watchman } from './chief';
import { asides, backstage, beat, homes, level, looks, notes, opening, talks, type Cast, type Lamp } from './ep02';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap, type Mark } from './Map';
import type { Choice } from './Talk';

const guests: Cast[] = ['han', 'si', 'min', 'ye'];
const first = ['c2-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c2-han0', 'c1-goi2'];
const later = ['c2-han1', 'c2-han2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)), 'c1-goi0', 'c1-goi1',
  ...['garden', 'papers', 'breaker', 'plan', 'board', 'scale', 'lunch', 'lunchbox', 'shutter', 'store', 'doll', 'truck'].map(n => 'c2-' + n), 'c1-letter'];
const end = { picture: 'c2-truck', alt: '손난로를 안고 트럭 짐칸 상자에 앉은 모루와 커다란 선물 상자', title: '반출 성공!', soon: '유품 정리 중입니다',
  text: '곰 인형 한 점이 착불로 건물을 빠져나갔다. 배송비는 받는 분이 낸다. 받는 분은 곰 인형이다.' };

/** Which lamps were on, for this browser and this run only. */
const KEY = 'escape.lights';
function remembered(id: string | undefined): string[] {
  try { const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); if (saved?.id === id && Array.isArray(saved.on)) return saved.on.filter((l: string) => l in beat.lamps).slice(0, 2); } catch { /* the corridor, then */ }
  return ['ring'];
}

export default function Episode2(stage: Stage) {
  const { wait, state, busy, error } = stage.save;
  const g = useHouse<'lights' | 'slip'>(stage, { episode: 102, level, first, later, opening });
  const { has, count, say, quiet, open, learn, hear, heard, walk, known, play, names } = g;
  const [lights, setLights] = useState(() => remembered(state?.run?.id));
  const [phone, setPhone] = useState(false), [tripped, setTripped] = useState(false);
  const [written, setWritten] = useState<(number | null)[]>([null, null, null, null]);
  const chief = useMemo(() => watchman(beat, lights), []);
  chief.lights = lights;
  const night = useMemo(() => gloom(lights, chief), [lights, chief]);
  useEffect(() => { if (known) try { sessionStorage.setItem(KEY, JSON.stringify({ id: known.id, on: lights })); } catch { /* optional */ } }, [lights, known?.id]);

  function press(lamp: Lamp) {
    if (lights.includes(lamp)) { setLights(lights.filter(l => l !== lamp)); play('tap'); }
    else if (lights.length > 1) { setTripped(true); play('oops'); return; }
    else { setLights([...lights, lamp]); play('unlock'); }
    setTripped(false);
  }
  const panel = (call: boolean) => { setPhone(call); setTripped(false); open('lights'); play(call ? 'phone' : 'clack'); };
  /** Whether something can be read or signed here now, or the lines that say why not. */
  const seen = (lamp: Lamp, dark: Line[], watched: Line[]) => !lights.includes(lamp) ? dark : chief.watches(lamp) ? watched : null;

  const menu = (who: Guest): Choice[] => [
    ...(who === 'si' && has('I') && !has('J') ? [{ label: '여기 서명 좀 해 줘', act: () => void sign() }] : []),
    ...talks[who as Cast].topics.filter(t => (!t.needs || has(t.needs)) && !(t.until && has(t.until))).map(t => ({
      label: t.ask, heard: t.fact ? has(t.fact) : heard.includes(who + t.id),
      act: () => {
        if (t.id === 'lights') { breaker({ menu: who }); return; }
        hear(who + t.id); learn(t.fact);
        say(t.lines, { menu: who });
      },
    })),
    { label: '물건 보여 주기', icon: 'bag', act: () => g.offer(who) },
    { label: '그만 이야기하기', quiet: true, act: quiet },
  ];
  function breaker(after: { menu: Guest } | { done: () => void }) { learn('B'); say(asides.breaker, after); }
  function look(id: string) {
    const thing = looks[id]!, known = has(thing.fact);
    say((known ? thing.again : thing.lines).map(l => l.pic || !thing.pic ? l : { ...l, pic: thing.pic }), { done: quiet });
    if (!known) learn(thing.fact);
  }
  async function sign() {
    const no = seen('cold', asides.signDark, asides.signWatched);
    if (no) { open(null); say(no, { menu: 'si' }); return; }
    const result = await wait({ type: 'show', who: 'si', item: 'form' });
    if (!result?.run) return;
    open(null);
    say([...result.pages?.J ?? [], ...asides.lunchTime], { choices: hiding() });
  }
  /** Lunch comes whatever the lights say. Every answer ends in the same drawer. */
  const hiding = (): Choice[] => [
    { label: '18호 서랍에 숨기', act: () => void hide() },
    { label: '{si} 뒤에 숨기', act: () => say(asides.lunchBehind, { choices: hiding() }) },
    { label: '가만히 서 있기', act: () => say(asides.lunchStand, { choices: hiding() }) },
  ];
  async function hide() {
    const result = await wait({ type: 'operate', station: 'K', moves: [] });
    if (!result?.run) return;
    walk.current?.put(level.returned);
    setLights(lights.filter(l => l !== 'cold'));
    say([...result.pages?.K ?? [], ...asides.lunchAfter], { done: quiet });
  }
  async function board() {
    if (!has('L')) { say(has('J') ? asides.beltActor : asides.beltIdle); return; }
    if (!lights.includes('ship') || !lights.includes('dock')) { say(asides.beltDark); return; }
    if (chief.watches('ship') && !has('M')) { say(asides.beltWatched); return; }
    if (has('M')) { perform(state?.pages?.M ?? []); return; }
    const result = await wait({ type: 'operate', station: 'M', moves: [] });
    if (result?.run) perform(result.pages?.M ?? []);
  }
  /** Doing nothing, three times. A slip starts the scene over, without the briefing. */
  function perform(lines: Line[], from = 0) {
    say(lines.slice(from), {
      done: () => void leave(),
      slip: at => {
        play('oops');
        say([{ who: 'goi', face: 1, pic: 'doll', text: lines[from + at]!.hold!.slip }, ...asides.slipped], { done: () => perform(lines, 2) });
      },
    });
  }
  async function leave() {
    const result = await wait({ type: 'operate', station: 'N', moves: [] });
    if (result?.run) g.finish(result.pages?.N ?? []);
  }
  function inspect(place: Place) {
    if (busy || error) return;
    if (place.who) { say(talks[place.who as Cast].hello(has), { menu: place.who }); return; }
    play('tap');
    const { id } = place;
    if (id.startsWith('phone')) { if (has('B')) panel(true); else say(asides.phoneEarly); }
    else if (id === 'breaker') { if (has('B')) panel(false); else breaker({ done: () => { quiet(); panel(false); } }); }
    else if (id === 'belt') void board();
    else if (id === 'spare') {
      if (has('J') && !has('K')) say(asides.lunchTime, { choices: hiding() });
      else say(has('K') ? asides.shelfAfter : asides.shelf);
    } else if (id === 'one' && !has('K')) say(asides.one);
    else if (id === 'scale' && has('I')) say(asides.scaleDone);
    else if (['scale', 'blank', 'board'].includes(id)) {
      const no = seen('ship', asides.dark, asides.watched);
      if (no) say(no);
      else if (id !== 'scale') look(id);
      else if (!has('CFG')) say(has('F') ? asides.scaleBare : [...asides.scale, ...asides.scaleBare]);
      else say(asides.scaleReady, { done: () => { quiet(); open('slip'); } });
    } else look(id);
  }
  async function show(item: string) {
    const who = g.partner;
    if (who === 'si' && item === 'form' && !has('J')) { void sign(); return; }
    const result = await wait({ type: 'show', who, item });
    if (!result) return;
    open(null);
    say(result.reply ?? result.pages?.Q ?? [], { menu: who });
  }
  async function hand() {
    const result = await wait({ type: 'operate', station: 'I', moves: written as number[] });
    if (!result) return;
    open(null);
    if (result.reply) say(result.reply, { done: () => { quiet(); open('slip'); } });
    else say(result.pages?.I ?? [], { done: quiet });
  }
  function enter(room: string) {
    g.enter(room);
    // Once, while the way to the breakers is still ahead: a bow through the glass.
    if (room !== 'ring' || !known || has('B') || heard.includes('glass')) return;
    hear('glass'); chief.reset();
    say(asides.glass);
  }
  function caught() {
    say([...asides.caught, heard.includes('caught') ? asides.again : asides.welcome], { done: () => {
      hear('caught'); walk.current?.put(level.returned);
      if (chief.target === 'cold') setLights(lights.filter(l => l !== 'cold'));
      quiet();
    } });
  }

  const boarding = has('L') && !has('N');
  const mark = (place: Place): Mark => {
    const { id, who } = place;
    if (who) return who === 'si' && has('I') && !has('J') || talks[who as Cast].topics.some(t => t.fact && !has(t.fact) && (!t.needs || has(t.needs)) && !(t.until && has(t.until))) ? 'new' : 'seen';
    const ready: Record<string, boolean> = { breaker: !has('B'), scale: has('CFG') && !has('I'), spare: has('J') && !has('K'), belt: boarding, blank: has('B') && !has('F'), board: has('B') && !has('G') };
    if (ready[id]) return 'ready';
    if (id === 'one') return has('K') && !has('H') ? 'new' : 'seen';
    return looks[id] && !has(looks[id].fact) ? 'new' : 'seen';
  };
  const goal = !known ? '' : !has('A') ? '17호 이웃 오한기에게 나가는 길 묻기' : !has('B') ? '유리 정원 건너편 기계실에서 배전반 찾기'
    : !has('C') ? '오한기가 세 번 떨어진 이유 들어 보기' : !has('FG') ? `발송실에서 빈 용지와 시간표 읽기 ${count('FG')}/2` : !has('I') ? '접수 저울에서 반출증 쓰기'
      : !has('J') ? '안치실에서 상주에게 서명받기' : !has('K') ? '도시락 시간이다! 18호 서랍에 숨기' : !has('L') ? '화환 창고에서 {ye}에게 인형 연기 배우기'
        : !has('M') ? '발송실과 하역장 불을 켜고 컨베이어에 타기' : '인형은 아무것도 누르지 않는다';

  const people = guests.map(id => ({ id, at: id === 'ye' && has('L') ? backstage : homes[id], face: g.face(id), label: castName(id, g.cast) }));
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: () => say(asides.letter) },
    { id: 'papers', name: '반려된 반출증', icon: 'c2-i-papers', note: '세 장, 세 가지 이유', look: () => say(asides.papers) },
    { id: 'blank', name: '빈 반출증', icon: 'c2-i-form', note: '빈칸이 네 개' },
    { id: 'times', name: '트럭 시간표', icon: 'journal', note: '1시 차는 고인 자택', look: () => say(asides.times) },
    { id: 'form', name: '반출증', icon: 'c2-i-form', note: has('J') ? '상주 서명 완료' : '상주 서명이 비었음', look: () => say(asides.form) },
  ];
  const rules: [string, boolean][] = [
    ['어두운 곳에 있으면 고이 실장이 못 본다', has('A')], ['불은 두 개까지만 켜진다', has('B')], ['고이 실장은 가장 나중에 켜진 불로 간다', has('B')], ['셔터와 컨베이어는 발송실, 하역장 불이 모두 필요하다', has('S')]];

  return <House g={g} stage={stage} goal={goal} menu={menu} things={things} show={item => void show(item)} notes={notes} end={end}
    diary={rules.some(r => r[1]) && <><h3>지하의 규칙</h3><ol className="plain">{rules.filter(r => r[1]).map(([text]) => <li key={text}>{text}</li>)}</ol></>}
    pins={has('B') && lights.map(id => { const [x, y] = level.rooms.find(r => r.id === id)!.pin, [w, h] = level.floor.size;
      return <img key={id} className="hs-bulb" src={art('c2-i-bulb')} alt={roomName(id) + ' 불 켜짐'} style={{ left: x / w * 100 + '%', top: (y - 90) / h * 100 + '%' }} />; })}
    sheets={{
      lights: { title: phone ? '벽 전화' : '배전반', side: true, body: () => <>
        <p>{phone ? <>“기계실. 어디 켤까?” <small>{castName('min', g.cast)}</small></> : '방을 누르면 불이 켜지고 꺼져요.'}</p>
        <Lamps lights={lights} press={press} tripped={tripped} />
        <button type="button" className="primary-button" onClick={() => open(null)}>{phone ? '전화 끊기' : '다 됐어'}</button></> },
      slip: { title: '반출증', body: hints => <>
        <Slip written={written} busy={busy} names={names} play={play} hand={() => void hand()} write={(row, choice) => setWritten(old => old.map((c, i) => i === row ? choice : c))} />
        {hints('막혔어, 도와줘')}</> },
    }}>
    {known && <HouseMap key={known.id} id={known.id} level={level} scene={g.scene} people={people} chief={chief} night={night} mark={mark}
      names={names} walk={walk} lift={g.lift} blocked={g.blocked} step={() => play('step')} heels={volume => { play('heels', 1, volume); }} enter={enter} visit={inspect} caught={caught} />}
  </House>;
}
