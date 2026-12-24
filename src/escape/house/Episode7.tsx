import { useEffect, useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { packed, pushed, type Gaps } from '../../../shared/puzzles/stacks';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { cast, levelAt, notes, opening, propsAt, tale } from './ep07';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap } from './Map';
import { Dial, Overlay } from './Stacks';
import { useStory } from './story';

const first = ['c7-map', 'c7-case0', 'c7-case1', 'c7-case2', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c7-bit0'];
const later = ['c7-bit1', 'c7-bit2', 'c1-goi0', 'c1-goi1', 'c1-goi2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['table', 'shredder', 'papers', 'safe', 'tv', 'umbrella', 'refuse', 'spare', 'read', 'list', 'memo', 'watch'].map(n => 'c7-' + n), 'c1-letter'];
const end = { picture: 'c7-read', alt: '등불 아래에 모여 앉아 긴 명단을 읽는 모루와 친구 셋', title: '오늘 야식은 취소!', soon: '역세권 봉안당',
  text: '계약서와 해지 접수증이 만났다. 이제 남은 칸은 하나, 〈최종 확인: 대표〉. 7년째 통화 중인 분을 만나러 가야 한다. 출구는 매장을 지나게 되어 있다.' };

const SAVED = 'escape.stacks';
const remembered = (id: string | undefined): Gaps => { try { const old = JSON.parse(sessionStorage.getItem(SAVED) ?? 'null'); if (id && old?.id === id) return old.gaps; } catch { /* as they were */ } return packed; };

export default function Episode7(stage: Stage) {
  const run = stage.save.state?.run, known = ['E', 'H'].filter(id => run?.known.includes(id)).join('');
  // Kept with where he stands, so a reload never closes a row on him.
  const [gaps, move] = useState(() => remembered(run?.id));
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id)), gaps), [known, gaps]), props = useMemo(() => propsAt(gaps, known.includes('E')), [known, gaps]);
  const g = useHouse<'overlay' | 'dial'>(stage, { episode: 107, level, first, later, opening }), { has, say, open, play, quiet, walk } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy;
  const [digits, turn] = useState([0, 0, 0, 0]);
  useEffect(() => { try { sessionStorage.setItem(SAVED, JSON.stringify({ id: run?.id, gaps })); } catch { /* optional */ } }, [run?.id, gaps]);

  function push(place: Place) {
    const row = +place.id[4]!, to = place.sign === '→' ? gaps[row]! - 1 : gaps[row]! + 1;
    play('roll'); move(pushed(gaps, row, to));
  }
  async function leave() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  const inspect = (place: Place) => place.id.startsWith('push') ? push(place) : s.inspect(place, {
    safe: () => has('E') ? say(tale.asides.open!) : has('BCD') ? open('dial') : s.look('safe'),
    lift: has('H') && (() => void leave()),
  });
  const goal = !g.known ? '' : !has('A') ? '식탁에 앉은 직원에게 계약서 달라고 하기' : !has('B') ? '책장을 밀어 오른쪽 서류방 가기' : !has('C') ? '왼쪽 위 열람실에서 밝은 빛 찾기' : !has('G') ? '열람실의 낡은 서류철 읽기'
    : !has('D') ? '맨 위 금고방의 금고 살펴보기' : !has('E') ? '서명을 겹쳐 보고 금고 번호 알아내기' : !has('F') ? '계약서를 못 먹는 것으로 만들기' : !has('H') ? '울고 있는 한입만 대리와 이야기하기' : '승강기로 문서고 나가기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
    { id: 'cancel', name: '해지 접수증', icon: 'c6-i-cancel', note: '원본을 만나야 한다', look: note('cancel') },
    { id: 'umbrella', name: '하늘색 우산', icon: 'c7-i-umbrella', note: '{si} 것'.replace('{si}', g.label('si')), look: note('umbrella') },
    { id: 'signed', name: '결재 서류 일곱 장', icon: 'c7-i-signed', note: '파란 서명', look: () => has('C') ? open('overlay') : say(tale.asides.unlit!) },
    { id: 'torch', name: '손전등', icon: 'c7-i-torch', note: '종이가 비친다', look: () => has('B') ? open('overlay') : say(tale.asides.torch!) },
    { id: 'deed', name: has('F') ? '젖은 계약서' : '계약서 원본', icon: has('F') ? 'c7-i-wet' : 'c7-i-deed', note: has('F') ? '이제 국이다' : '4인분', look: () => say(has('F') ? tale.asides.deed! : tale.asides.fresh!) },
    { id: 'list', name: '직원 명단', icon: 'c7-i-list', note: '312명', look: note('list') },
    { id: 'note', name: '연필 메모', icon: 'c7-i-note', note: '명단 뒷면', look: note('note') },
  ];
  const free = !!g.known && !g.script && !g.panel, moved = gaps.join() !== packed.join();

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who)} things={things} show={item => void s.show(item, item === 'umbrella' ? quiet : undefined)} notes={[...notes]} end={end}
    diary={has('A') && <><h3>오늘의 식단</h3><ol className="plain"><li>03:50 간식 영수증 무침</li><li>{has('F') ? '04:20 야식 취소' : '04:20 야식 우리 계약서 4인분'}</li></ol></>}
    sheets={{
      overlay: { title: '서명 겹쳐 보기', body: hints => <><Overlay press={() => play('paper')} />{has('D') && !has('E') && hints('막혔어, 도와줘')}</> },
      dial: { title: '금고', body: hints => <><Dial digits={digits} set={turn} busy={busy} press={() => play('clack')} submit={moves => void s.answer('E', moves, quiet, () => { quiet(); open('dial'); })} />
        <button type="button" className="secondary-button" onClick={() => open('overlay')}><Icon name="c7-i-signed" size={26} />서명 겹쳐 보기</button>{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={s.folk(cast(has), who => who === 'bit' && has('F') && !has('H') ? 1 : 0)} props={props} chief={null}
      mark={place => place.id.startsWith('push') ? 'seen' : s.mark(place, { safe: has('BCD') ? !has('E') : has('A') && !has('D'), lift: has('H'), si: has('EG') && !has('F') })} names={g.names} walk={walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={() => {}} enter={g.enter} visit={inspect} caught={() => {}} lost={() => { if (!has('E')) say(tale.asides.nowhere!); }} />}
    {free && moved && !has('E') && <div className="hs-keys c7-keys"><button type="button" disabled={busy} onClick={() => { play('roll'); move(packed); walk.current?.put(level.start); }}><Icon name="c7-i-boxes" size={30} />책장 처음으로</button></div>}
  </House>;
}
