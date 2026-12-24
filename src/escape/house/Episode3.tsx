import { useMemo, useState } from 'react';
import { castName, knows, type Guest, type Line } from '../../../shared/case';
import type { Stage } from '../EscapeGame';
import { Chat, Cheeks, Live, Photos, Rooms, Stars } from './Clearing';
import { asides, cast, levelAt, looks, notes, opening, photos, rules, talks, type Cast } from './ep03';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap, type Mark } from './Map';
import type { Choice } from './Talk';

const guests: Cast[] = ['dam', 'si', 'min', 'ye'];
const first = ['c3-map', 'c3-bare', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c3-dam0'];
const later = ['c3-dam1', 'c3-dam2', 'c3-door', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)), 'c1-goi0', 'c1-goi2',
  ...[0, 1, 2, 3].flatMap(n => ['p' + n, 'n' + n]).concat(['roster', 'table', 'basket', 'phones', 'weigh', 'cheeks', 'wall', 'size', 'memo', 'wallet', 'below', 'sell', 'visit', 'empty', 'hole']).map(n => 'c3-' + n), 'c1-letter'];
const end = { picture: 'c3-hole', alt: '집 앞 돌계단에 나란히 앉아 신분증을 들여다보는 네 친구', title: '반품 성공!', soon: '본인이 오셔야 합니다',
  text: '〈싹다정리〉 방송 기록에 반품 한 건이 남았다. 개업 이래 처음이다. 집은 비었고, 지갑은 찾았고, 얼굴에는 구멍이 났다.' };
/** Which photo belongs to which piece of furniture. */
const frames: Record<string, number> = { drawer: 0, sink: 1, basin: 2, night: 3 };
const START = 60_000;

export default function Episode3(stage: Stage) {
  const { wait, state, busy, error } = stage.save;
  // Only the server's word empties a room, so the floor plan follows the save and not what was just read.
  const sold = [...'JKLMPU'].filter(id => state?.run && knows(state.run, id)).join('');
  const onAir = (ids: string) => [...ids].every(id => sold.includes(id)), level = useMemo(() => levelAt(onAir), [sold]);
  const g = useHouse<'photo' | 'cheeks' | 'stars' | 'chat'>(stage, { episode: 103, level, first, later, opening });
  const { has, count, say, quiet, open, learn, hear, heard, walk, known, play, names } = g;
  const [shot, setShot] = useState(0), [found, setFound] = useState<string[]>([]);
  const [chosen, choose] = useState<number[]>([]);
  const [picked, pick] = useState<number | null>(null), [doubled, setDoubled] = useState(0);
  const accepted = count('STU'), auction = has('P') && !has('U');

  /** An action only the server can judge. Hands over the answer, unless there was none. */
  const act = async (station: string, moves: number[] = []) => {
    const result = await wait({ type: 'operate', station, moves });
    return result?.run ? result : null;
  };
  const page = (result: { pages?: Record<string, Line[]> } | null, id: string) => result?.pages?.[id] ?? [];

  const menu = (who: Guest): Choice[] => [
    ...(who === 'ye' && has('AEI') && !has('J') ? [{ label: '체중계 시연해 줘', act: () => void weigh() }] : []),
    ...(who === 'dam' && has('CDEFGHJ') && !has('K') ? [{ label: '볼에 든 거, 맞혀 볼까요?', act: () => { quiet(); open('cheeks'); } }] : []),
    ...(who !== 'dam' || !auction ? talks[who as Cast].topics : []).filter(t => (!t.needs || has(t.needs)) && !(t.until && has(t.until))).map(t => ({
      label: t.ask, heard: t.fact ? has(t.fact) : heard.includes(who + t.id),
      act: () => { hear(who + t.id); learn(t.fact); say(t.lines, { menu: who }); },
    })),
    { label: '물건 보여 주기', icon: 'bag', act: () => g.offer(who) },
    { label: '그만 이야기하기', quiet: true, act: quiet },
  ];
  async function weigh() {
    const result = await act('J');
    if (result) say(page(result, 'J'), { done: quiet });
  }
  function look(id: string) {
    const thing = looks[id]!, seen = has(thing.fact);
    say((seen ? thing.again : thing.lines).map(l => l.pic || !thing.pic ? l : { ...l, pic: thing.pic }), { done: quiet });
    if (!seen) learn(thing.fact);
  }
  /** Pages the server keeps until they are earned, and hands over again afterwards. */
  async function peek(id: string, then: () => void = quiet) {
    const lines = has(id) ? state?.pages[id] : page(await act(id), id);
    if (lines?.length) say(lines, { done: then });
  }
  /** The photo on the sheet: what was pressed in it, and what that settles. */
  const gone = (at: number) => photos[at]!.things.filter(t => t.gone).map(t => t.name);
  function compare(name: string) {
    const { things, fact } = photos[shot]!, thing = things.find(t => t.name === name)!;
    if (thing.fact) learn(thing.fact);
    if (!thing.gone) { play('tap'); return; }
    play('glint');
    const all = [...new Set([...found, name])];
    setFound(all);
    if (gone(shot).every(n => all.includes(n))) learn(fact);
  }
  function closePhotos() {
    if (has('CDEF') && !heard.includes('five')) { hear('five'); if (!has('J')) say(asides.five, { done: quiet }); }
  }
  async function guess() {
    const result = await act('K', chosen);
    if (!result) return;
    open(null);
    if (result.reply) say(result.reply, { done: () => { quiet(); open('cheeks'); } });
    else say(page(result, 'K'), { done: quiet });
  }
  async function wallet() {
    if (has('P')) { say(asides.wallet); return; }
    if (!has('NR')) { say(asides.walletLater); return; }
    const result = await act('P');
    if (result) say(page(result, 'P'), { done: () => { walk.current?.put(level.returned); quiet(); open('stars'); } });
  }
  async function complain() {
    const id = 'STU'[accepted]!, result = await act(id, [picked!]);
    if (!result) return;
    pick(null); open(null);
    if (result.reply) { setDoubled(n => n + 1); say(result.reply, { done: () => { quiet(); open('stars'); } }); }
    else say(page(result, id), { done: () => { quiet(); if (id === 'U') walk.current?.put(level.returned); else open('stars'); } });
  }
  async function leave() {
    const result = await act('W');
    if (result) g.finish(page(result, 'W'));
  }
  function inspect(place: Place) {
    if (busy || error) return;
    const { id } = place;
    if (place.who) { say(talks[place.who as Cast].hello(has), { menu: place.who }); return; }
    play('tap');
    if (id in frames) { if (has('A')) { setShot(frames[id]!); open('photo'); play('paper'); } else say(asides.early); }
    else if (id === 'monitor') { learn('Y'); open('chat'); }
    else if (id === 'stage' && auction) open('stars');
    else if (id === 'phones' && has('P')) say(asides.phonesNine);
    else if (id === 'hatch') void peek('M');
    else if (id === 'wall') void peek('N');
    else if (id === 'size') void peek('O');
    else if (id === 'memo') void peek('R');
    else if (id === 'wallet') void wallet();
    else if (id === 'steps') say(asides.steps, { done: () => void leave() });
    else if (id in looks) look(id);
    else say(asides[id as keyof typeof asides]);
  }
  async function show(item: string) {
    const who = g.partner, swap = who === 'dam' && item === 'warm' && has('K');
    const result = await wait({ type: 'show', who, item });
    if (!result) return;
    open(null);
    if (swap) say(page(result, 'L'), { done: quiet });
    else say(result.reply ?? page(result, '1'), { menu: who });
  }
  function enter(room: string) {
    g.enter(room);
    if (room !== 'attic' || !has('M') || heard.includes('attic') || has('NR')) return;
    hear('attic'); say(asides.attic);
  }

  const mark = (place: Place): Mark => {
    const { id, who } = place;
    if (who === 'dam' && (has('CDEFGHJ') && !has('K') || has('K') && !has('L')) || who === 'ye' && has('AEI') && !has('J')) return 'new';
    if (who) return !(who === 'dam' && auction) && talks[who as Cast].topics.some(t => t.fact && !has(t.fact) && (!t.needs || has(t.needs)) && !(t.until && has(t.until))) ? 'new' : 'seen';
    if (id in frames) return has('A') && !has(photos[frames[id]!]!.fact) ? 'ready' : 'seen';
    const ready: Record<string, boolean> = { stage: auction, hatch: true, wallet: has('NR') && !has('P'), steps: true, roster: has('CDEF') && !has('G'), scale: has('CDEFGH') && !has('I') };
    if (ready[id]) return 'ready';
    const facts: Record<string, string> = { wall: 'N', size: 'O', memo: 'R', monitor: 'Y', wallet: 'P' }, fact = facts[id] ?? looks[id]?.fact;
    return fact && !has(fact) ? 'new' : 'seen';
  };
  const goal = !known ? '' : !has('A') ? '노란 조끼를 입은 반장에게 여기가 누구 집인지 묻기' : !has('CDEF') ? `방마다 정리 전 사진과 견줘 보기 ${count('CDEF')}/4`
    : !has('G') ? '반장님이 출근할 때 몇 그램이었는지 알아보기' : !has('H') ? '{min}에게 감정표 보여 달라고 하기' : !has('I') ? '욕실에서 몸무게 잴 것 찾기'
      : !has('J') ? '{ye}에게 체중계 시연 부탁하기' : !has('K') ? '반장님 볼에 든 것 맞히기' : !has('L') ? '열쇠와 같은 무게, 유품이 아닌 것과 바꾸기'
        : !has('M') ? '침실 옷장 자리의 다락문 열기' : !has('NR') ? `다락 벽 살펴보기 ${count('NR')}/2` : !has('P') ? '다락 탁자에서 지갑 챙기기'
          : !has('U') ? `별점 1점으로 하자 세 건 만들기 ${accepted}/3` : '집 앞 돌계단에서 지갑 펴 보기';

  const at = cast(has), people = guests.filter(id => at[id]).map(id => ({ id, at: at[id]!, face: g.face(id), label: castName(id, g.cast) }));
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: () => say(asides.letter) },
    { id: 'warm', name: '손난로', icon: 'c2-i-warm', note: has('H') ? '35g · 내 것' : '죽은 다음에 받은 선물', look: () => say(asides.warm) },
    { id: 'snaps', name: '정리 전 사진', icon: 'c3-i-snaps', note: '방마다 한 장씩', look: () => say(asides.snaps) },
    { id: 'list', name: '감정표', icon: 'c3-i-list', note: '무게는 그램, 추억은 0원', look: () => say(asides.list) },
    { id: 'key', name: '다락 열쇠', icon: 'c3-i-key', note: '살짝 축축함', look: () => say(asides.key) },
    { id: 'wallet', name: '지갑', icon: 'c3-i-wallet', note: '신분증이 들었음', look: () => say(asides.wallet) },
  ];
  const learned = rules.filter(([, fact]) => has(fact));

  return <House g={g} stage={stage} goal={goal} menu={menu} things={things} show={item => void show(item)} notes={notes} end={end}
    diary={learned.length > 0 && <><h3>이 집의 규칙</h3><ol className="plain">{learned.map(([text]) => <li key={text}>{text}</li>)}</ol></>}
    pins={level.rooms.filter(r => sold.includes({ bath: 'J', kitchen: 'K', bed: 'L', living: 'U' }[r.id] ?? '-')).map(r => { const [w, h] = level.floor.size;
      return <em key={r.id} className="hs-sold" style={{ left: r.pin[0] / w * 100 + '%', top: (r.pin[1] - 78) / h * 100 + '%' }}>판매 완료</em>; })}
    sheets={{
      photo: { title: photos[shot]!.room + ' 사진', closed: closePhotos, body: () => <>
        <Photos key={shot} at={shot} found={has(photos[shot]!.fact) ? gone(shot) : found} seen={has} look={compare} />
        <button type="button" className={has(photos[shot]!.fact) ? 'primary-button' : 'secondary-button'} onClick={() => { open(null); closePhotos(); }}>{has(photos[shot]!.fact) ? '다 찾았다' : '사진 덮기'}</button></> },
      cheeks: { title: '반장님 볼에 든 것', body: hints => <>
        <Cheeks chosen={chosen} busy={busy} ask={() => void guess()} toggle={i => { play('tap'); choose(old => old.includes(i) ? old.filter(n => n !== i) : [...old, i]); }} />
        {hints('막혔어, 도와줘')}</> },
      stars: { title: '바람잡이용 휴대폰', body: hints => <>
        <Stars done={accepted} price={START / 2 ** accepted * 2 ** doubled} picked={picked} pick={pick} names={names} cast={g.cast} busy={busy} play={play} post={() => void complain()} />
        {hints('막혔어, 도와줘')}</> },
      chat: { title: '방송 채팅', body: () => <><Chat has={has} /><button type="button" className="primary-button" onClick={() => open(null)}>그만 보기</button></> },
    }}>
    {known && <HouseMap key={known.id} id={known.id} level={level} scene={g.scene} people={people} chief={null} mark={mark} lit={{ attic: has('M'), front: has('U') }}
      names={names} walk={walk} lift={g.lift} blocked={g.blocked} step={() => play('step')} heels={() => {}} enter={enter} visit={inspect} caught={() => {}}>
      <Rooms has={onAir} /></HouseMap>}
    {known && <Live has={onAir} />}
  </House>;
}
