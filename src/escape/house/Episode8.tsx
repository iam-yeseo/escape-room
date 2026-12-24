import { useEffect, useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { asBuilt, sunny, type Walls } from '../../../shared/puzzles/showroom';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { keeper } from './chief';
import { cast, gx, gy, levelAt, notes, opening, propsAt, shrine, showroom, tale } from './ep08';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { Bits, HouseMap, px } from './Map';
import { Asking, beams, Model } from './Showroom';
import { useStory } from './story';

const first = ['c8-map', 'c8-wallh1', 'c8-wallh2', 'c8-wallv1', 'c8-wallv2', 'c8-mirror', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c8-nam0'];
const later = ['c8-nam1', 'c8-nam2', 'c1-goi0', 'c1-goi1', 'c1-goi2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['model', 'turn', 'niche', 'visit', 'radar', 'pitch', 'beam', 'mine', 'sky', 'win', 'up'].map(n => 'c8-' + n), 'c1-letter', 'c7-list'];
const end = { picture: 'c8-up', alt: '햇빛이 쏟아지는 금색 승강기 앞에 나란히 선 모루와 친구 셋의 뒷모습', title: '햇빛 인증 완료', soon: '대표님은 부재중',
  text: '승강기 바닥에 먼지가 하얗다. 마지막 운행은 7년 전 7월. 대표님은 주무시고 계신다는데, 아무도 안 계신다고도 한다. 둘 중 하나는 가서 보면 안다.' };

const SAVED = 'escape.showroom';
interface Set { walls: Walls; mirror: number }
const remembered = (id: string | undefined): Set => { try { const old = JSON.parse(sessionStorage.getItem(SAVED) ?? 'null'); if (id && old?.id === id) return old; } catch { /* as it was built */ } return { walls: asBuilt, mirror: 0 }; };

export default function Episode8(stage: Stage) {
  const run = stage.save.state?.run, known = ['E', 'F'].filter(id => run?.known.includes(id)).join('');
  const [{ walls, mirror }, set] = useState(() => remembered(run?.id));
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id)), walls), [known, walls]), props = useMemo(() => propsAt(walls, mirror), [walls, mirror]);
  const g = useHouse<'model' | 'asking'>(stage, { episode: 108, level, first, later, opening }), { has, say, open, play, quiet, walk } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy, chief = useMemo(() => keeper(shrine, showroom), []);
  useEffect(() => { try { sessionStorage.setItem(SAVED, JSON.stringify({ id: run?.id, walls, mirror })); } catch { /* optional */ } }, [run?.id, walls, mirror]);
  const out = has('D') && !has('F'), outside = () => { walk.current?.put(level.returned); quiet(); };

  async function leave() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  const shutIn = () => chief.at[0] < gx[2]! && chief.at[1] < gy[1]!;
  function lift() {
    if (has('F')) void leave();
    else if (!has('E')) say(tale.asides.dark!);
    else if (!sunny(walls, mirror)) say(tale.asides.shade!);
    else if (!has('D')) say(tale.asides.nocard!);
    else if (!shutIn()) say(tale.asides.crowd!);
    else void s.answer('F', [...walls, mirror]);
  }
  const inspect = (place: Place) => s.inspect(place, {
    lift, niche: () => has('D') ? say(tale.asides.flowers!) : void s.tell('D', outside),
    model: () => has('F') ? say(tale.asides.settled!) : has('B') ? open('model') : s.look('model'),
    mirror: () => { if (has('F')) say(tale.asides.settled!); else { play('swing'); set({ walls, mirror: 1 - mirror }); } },
  });
  const caught = () => say([tale.asides.caught!, g.heard.includes('caught') ? tale.asides.welcome! : tale.asides.again!].flat(), { done: () => { g.hear('caught'); outside(); } });

  const goal = !g.known ? '' : !has('A') ? '남향이 팀장에게 금색 승강기 물어보기' : !has('B') ? '상담실 가운데의 모형 살펴보기' : !has('D') ? '모형의 벽을 돌려 꽃이 있는 칸까지 가기' : !has('C') ? '상담원들이 보는 안내문 찾기'
    : !has('E') ? '{ye}에게 끝나지 않을 질문 시키기' : !has('F') ? '햇빛을 승강기 옆 유리까지 보내기' : '금색 승강기에 타기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
    { id: 'deed', name: '젖은 계약서', icon: 'c7-i-wet', note: '빈칸 하나', look: note('deed') },
    { id: 'list', name: '직원 명단', icon: 'c7-i-list', note: '312명', look: note('list') },
    { id: 'gold', name: '금색 카드', icon: 'c8-i-card', note: '대표실 전용', look: note('gold') },
    { id: 'remote', name: '태양 리모컨', icon: 'c8-i-sun', note: '분양 모드', look: note('remote') },
  ];
  const free = !!g.known && !g.script && !g.panel;

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'ye' && has('A') && !has('E') && { label: '팀장님께 뭐 좀 물어봐 줘', act: () => { if (has('C')) { quiet(); open('asking'); } else say(tale.asides.ask!, { menu: 'ye' }); } }])}
    things={things} show={item => void s.show(item)} notes={[...notes]} end={end}
    diary={has('A') && <><h3>햇빛 인증 준비물</h3><ol className="plain"><li>해 {has('E') ? '떴음' : '리모컨이 팀장님 손에'}</li><li>카드 {has('D') ? '있음' : '로열층 1호 앞?'}</li><li>실장님 {has('F') ? '꽃 앞에서 쉬시는 중' : '안 마주치기'}</li></ol></>}
    sheets={{
      model: { title: '견본관 모형', side: true, body: hints => <><Model walls={walls} mirror={mirror} sun={has('E')} moru={walk.current?.at()} goi={out ? chief.at : null} busy={busy} turn={i => { play('swing'); set({ walls: walls.map((w, n) => n === i ? 1 - w : w), mirror }); }} />
        <p className="eg-caption">번호를 누르면 벽이 돌아가요. 좌우가 뒤집혀 있어요.</p>{hints('막혔어, 도와줘')}</> },
      asking: { title: '무엇을 물어볼까', body: hints => <><Asking busy={busy} submit={which => void s.answer('E', [which], quiet, () => { quiet(); open('asking'); })} />{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={s.folk(cast(has), who => who === 'nam' && has('E') ? 1 : 0)} props={props} chief={out ? chief : null}
      mark={place => s.mark(place, { model: has('A') && !has('F') && (!has('B') || !has('D')), lift: has('F') || has('E') && sunny(walls, mirror), mirror: has('E') && !mirror, ye: has('AC') && !has('E') })} names={g.names} walk={walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={volume => play('heels', volume)} enter={g.enter} visit={inspect} caught={caught} lost={() => say(tale.asides.walled!)}>
      {has('E') && beams(walls, mirror).map(([x1, y1, x2, y2], i) => <i key={i + walls.join('') + mirror} className="c8-beam" style={{ left: px(x1), top: px(y1), width: px(x2 - x1), height: px(y2 - y1) }} />)}
      <Bits list={[['c8-i-flowers', 988, 298, 46], ['c8-i-ribbon', 1236, 236, 34], ['c9-i-radio', 836, 298, 40], ['c8-i-lamp', 792, 520, 54], !has('E') && ['c8-i-sun', 236, 346, 24]]} />
    </HouseMap>}
    {free && has('B') && !has('F') && <div className="hs-keys"><button type="button" disabled={busy} onClick={() => open('model')}><Icon name="c8-i-compass" size={30} />모형 보기</button></div>}
  </House>;
}
