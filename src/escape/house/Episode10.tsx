import { useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { exits } from '../../../shared/puzzles/farewell';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { art } from '../pictures';
import { WallClock } from './Devices';
import { wallClock } from './ep01';
import { cast, levelAt, notes, opening, tale } from './ep10';
import { Plot, Receivers, Report } from './Farewell';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { HouseMap, px } from './Map';
import { useStory } from './story';

const first = ['c1-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c1-goi0', 'c2-han0', 'c3-dam0', 'c4-mun0', 'c5-ahn0', 'c7-bit0', 'c8-nam0'];
const later = ['c10-portrait', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['c1-ye', 'c1-si', 'c1-min', 'c1-goi', 'c2-han', 'c3-dam', 'c4-mun', 'c5-ahn', 'c7-bit', 'c8-nam'].flatMap(w => [w + 1, w + 2]),
  ...['altar', 'block', 'deliver', 'card', 'read', 'party', 'soup', 'boxes'].map(n => 'c10-' + n), 'c9-oh0', 'c1-letter', 'c1-clock', 'c1-awards', 'c1-portrait', 'c7-list'];
const end = { picture: 'c10-party', alt: '초를 부는 모루와, 케이크를 둘러싼 친구들과 밤새 만난 손님들, 뒤에 선 고이 대표', title: '배달 완료', soon: '',
  text: '받는 분에게는 편지를, 상주에게는 의자를, 모루에게는 여섯 시간 늦은 생일을. 오늘 밤 배달은 이것으로 끝이다.' };
/** Where the frame over the altar opens, on the painting's own scale. */
const frame = { left: px(644.375), top: px(65.625), width: px(83.125), height: px(67.5) };
const dial = { left: px(wallClock[0] - 24), top: px(wallClock[1] - 24), width: px(48), height: px(48) };

export default function Episode10(stage: Stage) {
  const run = stage.save.state?.run, known = ['I', 'J', 'K'].filter(id => run?.known.includes(id)).join('');
  const [away, flee] = useState(0), [hands, turn] = useState<[number, number]>([5, 8]), [posts, post] = useState<(number | null)[]>(exits.map(() => null));
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id)), away), [known, away]);
  const g = useHouse<'names' | 'report' | 'plot' | 'clock'>(stage, { episode: 110, level, first, later, opening }), { has, say, open, play, quiet } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy;
  const back = (panel: 'names' | 'report' | 'plot' | 'clock') => () => { quiet(); open(panel); };

  async function midnight() {
    const result = await s.act('V', hands);
    if (!result) return;
    open(null);
    if (result.reply) say(result.reply, { done: back('clock') }); else g.finish(s.page(result, 'V'));
  }
  /** Politely, he is somewhere else by the time the sentence is over. */
  const slip = () => say(tale.asides[away % 4 ? 'slips' + away % 4 : 'slips']!, { done: () => { flee(away + 1); if (away === 1 && has('G')) say(tale.asides.plan!); else quiet(); } });
  const inspect = (place: Place) => s.inspect(place, {
    goi: has('I') && !has('J') && slip,
    book: has('F') ? () => say(tale.asides.bookDone!) : has('E') ? () => open('report') : has('BCD') ? () => open('names') : false,
    portrait: () => has('I') ? say(tale.asides.portraitDone!) : has('H') ? void s.tell('I') : say(tale.asides[has('F') ? 'portraitReady' : 'portrait']!),
    awards: has('H') && (() => say(tale.asides.awardsDone!)),
    clock: () => has('K') ? open('clock') : say(tale.asides.clock!),
  });

  const goal = !g.known ? '' : !has('A') ? '접수대의 방명록 살펴보기' : !has('BCD') ? `봉투를 본 조문객에게 묻기 ${g.count('BCD')}/3` : !has('E') ? '방명록에서 받는 분 정하기' : !has('F') ? '사망 신고서의 결론 채우기'
    : !has('GH') ? `진짜 상주와 진짜 영정 찾기 ${g.count('GH')}/2` : !has('I') ? '빈소의 영정 바꿔 걸기' : !has('J') ? '고이 실장이 못 나가게 문 여섯 개 막기' : !has('K') ? '고이 실장에게 봉투 전하기' : '벽시계를 파티 시각으로 맞추기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: has('E') ? '주인을 찾은 편지' : '번진 봉투', icon: has('K') ? 'c10-i-opened' : 'c10-i-letter', note: has('K') ? '배달 완료' : has('E') ? '이제 전하기만 하면 된다' : '오●● 귀하', look: note(has('E') ? 'known' : 'letter') },
    { id: 'list', name: '직원 명단', icon: 'c7-i-list', note: '312명', look: note('list') },
    { id: 'form', name: '사망 신고서', icon: 'c2-i-form', note: has('K') ? '접수 완료' : '신고인 칸이 비었음', look: note('form') },
    { id: 'band', name: '상주 완장', icon: 'c10-i-band', note: '제일 먼저 온 사람의 것', look: note('band') },
    { id: 'photo', name: '대표님 사진', icon: 'c9-oh2', note: '아직은 걸 수 없음', look: note('photo') },
  ];
  const plotting = has('GI') && !has('J'), clue = (id: string) => notes.find(n => n.id === id)!.text;
  const free = !!g.known && !g.script && !g.panel;

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'ye' && plotting && { label: '작전 짜기', act: back('plot') }])} things={things} show={item => void s.show(item, quiet)} notes={[...notes]} end={end}
    diary={has('A') && <><h3>마지막 배달</h3><ol className="plain">{([['F', '사망 신고서'], ['G', '상주'], ['I', '영정'], ['K', '배달']] as const).map(([id, text]) => <li key={id}>{has(id) ? <s>{text}</s> : text}</li>)}</ol></>}
    sheets={{
      names: { title: '받는 분은 누구일까', body: hints => <><Receivers clues={['B', 'C', 'D'].map(clue)} busy={busy} choose={i => void s.answer('E', [i], quiet, back('names'))} />{hints('막혔어, 도와줘')}</> },
      report: { title: '사망 신고서', body: hints => <><Report busy={busy} press={() => play('tap')} submit={picks => void s.answer('F', picks, quiet, back('report'))} />{hints('막혔어, 도와줘')}</> },
      plot: { title: '문 막기 작전', body: hints => <><Plot posts={posts} set={post} named={g.label} busy={busy} press={() => play('tap')} submit={() => void s.answer('J', posts as number[], quiet, back('plot'))} />{hints('막혔어, 도와줘')}</> },
      clock: { title: '벽시계', side: true, body: () => <WallClock hands={hands} busy={busy} set={turn} play={play} confirm={() => void midnight()} /> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={s.folk(cast(has, away), who => who === 'goi' && has('I') && !has('K') ? 1 : 0)} solid={false} chief={null} dawn
      mark={place => s.mark(place, { ...(has('A') ? { book: has('BCD') && !has('F') } : {}), ...(has('F') && !has('H') ? {} : { awards: false }), portrait: has('H') && !has('I'), clock: has('K'), goi: has('J') && !has('K') })} names={g.names} walk={g.walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={() => {}} enter={g.enter} visit={inspect} caught={() => {}}>
      {has('I') && <img className="c10-portrait" src={art('c10-portrait')} alt="" style={frame} />}
      <svg className="hs-hands" viewBox="-24 -24 48 48" aria-hidden="true" style={dial}><path d="M0 0L2 13M0 0L-15.6 9" /></svg>
    </HouseMap>}
    {free && plotting && <div className="hs-keys"><button type="button" disabled={busy} onClick={() => open('plot')}><Icon name="journal" size={30} />작전 짜기</button></div>}
  </House>;
}
