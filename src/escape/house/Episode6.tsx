import { useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { pad, teams } from '../../../shared/puzzles/line';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { art } from '../pictures';
import { clerk } from './chief';
import { beat, booths, calls, cast, levelAt, notes, opening, tale } from './ep06';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { Bits, HouseMap, px } from './Map';
import { useStory } from './story';
import { Asks, beam, Cord, Dial, Keys, nobody, Relay } from './Switch';

const first = ['c6-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c1-goi0', 'c1-goi2', 'c2-han0'];
const later = ['c2-han1', 'c2-han2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), 'c1-goi1', ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['answer', 'penguin', 'relay', 'hold', 'ask', 'done', 'down', 'board', 'zero', 'notice', 'night'].map(n => 'c6-' + n), 'c1-letter'];
const end = { picture: 'c6-done', alt: '분홍 접수증을 들고 기뻐하는 모루와 오한기, 뒤에서 만세를 부르는 친구 셋', title: '해지 접수 완료!', soon: '파쇄 예정 문서',
  text: '네 명의 해지 접수증을 받았다. 이제 계약서 원본만 만나면 된다. 원본은 지하 문서고에 있고, 거기 직원은 종이를 아주 좋아한다. 여러 가지 뜻으로.' };

export default function Episode6(stage: Stage) {
  const run = stage.save.state?.run, known = ['I', 'K', 'L'].filter(id => run?.known.includes(id)).join('');
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id))), [known]);
  const g = useHouse<'dial' | 'cord' | 'relay' | 'asks'>(stage, { episode: 106, level, first, later, opening }), { has, say, open, play, quiet, walk } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy;
  const [ringing, ring] = useState<{ desk: string; n: number } | null>(null), [seats, sit] = useState(nobody);
  const chief = useMemo(() => clerk(beat), []), night = useMemo(() => beam(chief), [chief]), held = has('I');
  const named = (id: string) => (teams[id] ? has(teams[id]) : g.heard.includes('call' + id)) ? calls[id]!.team : undefined;
  const sheet = (id: 'dial' | 'cord' | 'relay' | 'asks') => () => { quiet(); open(id); };

  function call(id: string) {
    play('ring'); open(null); g.hear('call' + id); g.learn(teams[id]);
    if (id === '#' && has('K') && !has('L')) { open('asks'); return; }
    if (!held) { chief.ring(id); ring({ desk: id, n: (ringing?.n ?? 0) + 1 }); }
    say(held && id === '9' ? tale.asides.held! : calls[id]!.lines);
  }
  async function down() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  const desk = (id: string) => () => {
    if (id === '9' && held) say(tale.asides.held!);
    else if (!held && chief.talking && chief.line === id) say(tale.asides.talking!);
    else if ('d' + id in tale.looks) s.look('d' + id); else say(tale.asides['d' + id]!);
  };
  const inspect = (place: Place) => s.inspect(place, {
    ...(/^d.$/.test(place.id) ? { [place.id]: desk(place.id.slice(1)) } : {}),
    board: () => has('K') ? say(tale.asides.boardDone!) : held ? has('CDEFGJ') ? open('relay') : say(tale.asides.boardDone!) : has('AH') ? open('cord') : say(tale.asides.boardEarly!),
    lift: has('L') && (() => void down()),
  });
  const caught = () => say([...[tale.asides.caught!].flat(), g.heard.includes('caught') ? tale.asides.again! : tale.asides.welcome!].flat(), { done: () => { g.hear('caught'); walk.current?.put(level.returned); quiet(); } });

  const goal = !g.known ? '' : !has('A') ? '로비 벤치의 전화기 챙기기' : !has('CDEF') ? `전화를 걸어 부서 알아내기 ${g.count('CDEF')}/4` : !has('J') ? '# 자리의 오한기에게 해지 부탁하기' : !has('G') ? '탕비실 게시판에서 해지 순서 읽기'
    : !has('H') ? '* 자리에서 기다리는 고객 알아보기' : !has('I') ? '교환실에서 고이 실장에게 아주 긴 전화 이어 주기' : !has('K') ? '교환대에서 친구들 자리 정하기' : !has('L') ? '마지막 확인 멘트에 대답하기' : '로비 승강기로 지하 문서고 가기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
    { id: 'umbrella', name: '하늘색 우산', icon: 'c5-i-umbrella', note: '양파 냄새', look: note('umbrella') },
    { id: 'handset', name: '무선 전화기', icon: 'c6-i-handset', note: '사내 전용', look: () => open('dial') },
    { id: 'memo', name: '응대 메모', icon: 'c6-i-memo', note: '잠안와요 고객님', look: note('memo') },
    { id: 'cancel', name: '해지 접수증', icon: 'c6-i-cancel', note: '네 명 몫', look: note('cancel') },
  ];
  const free = !!g.known && !g.script && !g.panel, bell = ringing && !held ? booths[ringing.desk]! : null;

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'han' && has('K') && !has('L') && { label: '마지막 확인 멘트 듣기', act: sheet('asks') }])}
    things={things} show={item => void s.show(item)} notes={[...notes]} end={end}
    diary={has('A') && <><h3>전화번호부</h3><ol className="plain">{pad.filter(named).map(id => <li key={id}>{id}번: {calls[id]!.team}</li>)}{!pad.some(named) && <li>아직 아무 데도 안 걸었다.</li>}</ol></>}
    sheets={{
      dial: { title: '사내 전화', body: () => <Dial named={named} busy={busy} call={call} /> },
      cord: { title: '교환대', body: hints => <><Cord named={named} busy={busy} submit={moves => void s.answer('I', moves, () => { quiet(); ring(null); }, sheet('cord'))} />{hints('막혔어, 도와줘')}</> },
      relay: { title: '누가 어디에 앉을까', body: hints => <><Relay named={named} cast={g.cast} busy={busy} seats={seats} set={v => { play('tap'); sit(v); }} submit={moves => void s.answer('K', moves, sheet('asks'), sheet('relay'))} />{hints('막혔어, 도와줘')}</> },
      asks: { title: '해지 담당 연결됨', body: hints => <><Asks busy={busy} press={() => play('clack')} submit={moves => void s.answer('L', moves, quiet, sheet('asks'))} />{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={s.folk(cast(has), who => has('L') && who !== 'goi' ? 2 : 0)} chief={held ? null : chief} night={held ? undefined : night} mark={place => s.mark(place, {
      board: held ? has('CDEFGJ') && !has('K') : has('AH'), lift: has('L'), han: has('K') && !has('L') })} names={g.names} walk={walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={volume => play('heels', volume)} enter={g.enter} visit={inspect} caught={caught}>
      <Bits list={[!has('A') && ['c6-i-handset', 168, 838, 34]]} />
      {bell && <img key={ringing!.n} className="c6-bell" src={art('c6-i-bell')} alt="" style={{ left: px(bell[0] + 132), top: px(bell[1] + 40), width: px(46) }} />}
    </HouseMap>}
    {free && has('A') && !(has('L')) && <Keys><button type="button" disabled={busy} onClick={() => open('dial')}><Icon name="c6-i-handset" size={30} />전화 걸기</button></Keys>}
  </House>;
}
