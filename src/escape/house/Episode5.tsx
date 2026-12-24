import { useMemo, useState } from 'react';
import type { Guest } from '../../../shared/case';
import { shops, sayings } from '../../../shared/puzzles/rest';
import type { Stage } from '../EscapeGame';
import { cast, levelAt, notes, opening, tale } from './ep05';
import { House, useHouse, type Thing } from './House';
import type { Place } from './level';
import { Bits, HouseMap } from './Map';
import { Carbon, Coffee, Evening, Pairs } from './Rest';
import { useStory } from './story';

const first = ['c5-map', 'courier0', 'c1-si0', 'c1-min0', 'c1-ye0', 'c1-goi0', 'c5-ahn0'];
const later = ['c5-ahn1', 'c5-ahn2', ...Array.from({ length: 8 }, (_, i) => 'courier' + (i + 1)), ...['ye', 'si', 'min', 'goi'].flatMap(w => [1, 2].map(n => `c1-${w}${n}`)),
  ...['photos', 'trunk', 'post', 'claw', 'dash', 'witness', 'carbon', 'memory', 'box', 'cake', 'hug', 'sleep', 'coffee', 'toast', 'news'].map(n => 'c5-' + n), 'c1-letter'];
const end = { picture: 'c5-hug', alt: '가로등 아래에서 서로 끌어안은 모루와 친구 셋, 뒤에서 손수건으로 눈가를 누르는 고이 실장', title: '화해 완료!', soon: '고객님의 사망은 소중합니다',
  text: '전부 먹지 한 장 때문이었다. 오해는 풀렸고, 계약은 안 풀렸다. 원본 파쇄까지 한 시간. 이제 네 명의 장례가 걸렸다.' };

export default function Episode5(stage: Stage) {
  const run = stage.save.state?.run, known = ['F', 'I', 'K'].filter(id => run?.known.includes(id)).join('');
  const level = useMemo(() => levelAt(ids => [...ids].every(id => known.includes(id))), [known]);
  const g = useHouse<'evening' | 'carbon' | 'pairs' | 'coffee'>(stage, { episode: 105, level, first, later, opening }), { has, say, open, play, quiet } = g;
  const s = useStory(g, stage, tale), busy = stage.save.busy;
  const [board, setBoard] = useState<(number | null)[]>(Array(shops.length * 3).fill(null)), [pairs, setPairs] = useState<(number | null)[]>(Array(sayings.length).fill(null));
  const sheet = (id: 'evening' | 'carbon' | 'pairs' | 'coffee') => () => { quiet(); open(id); };

  async function ride() {
    const result = await s.act('V');
    if (result) g.finish(s.page(result, 'V'));
  }
  const inspect = (place: Place) => s.inspect(place, {
    table: () => has('F') ? say(tale.asides.tableDone!) : has('E') ? open('carbon') : has('BCDGLM') ? open('evening') : say(tale.asides.table!),
    crate: has('I') ? () => say(tale.asides.crateDone!) : has('H') && (() => open('pairs')),
    coffee: () => has('K') ? say({ text: '주전자가 다 비었다. 바닥에 커피로 “감사합니다”라고 적혀 있다. 다 쓰는 데 오래 걸렸을 거다.' }) : has('I') ? open('coffee') : say(tale.asides.coffee!),
    door: () => void ride(),
  });
  const goal = !g.known ? '' : !has('A') ? '안서둘 기사에게 언제 출발하는지 물어보기' : !has('BCD') ? `셋에게 어제저녁 일 물어보기 ${g.count('BCD')}/3` : !has('GLM') ? `셋이 흘린 흔적 찾기 ${g.count('GLM')}/3`
    : !has('E') ? '분식 코너 안쪽 탁자에서 어제저녁 맞춰 보기' : !has('F') ? '한 칸 밀린 신청서 맞추기' : !has('H') ? '주차장의 특대 상자 열어 보기' : !has('I') ? '무서운 말 여섯 개의 정체 밝히기'
      : !has('K') ? '커피를 네 홉씩 똑같이 나누기' : '커피가 식기 전에 첫차에 타기';
  const note = (id: string) => () => say(tale.asides[id]!);
  const things: Thing[] = [
    { id: 'letter', name: '번진 봉투', icon: 'c1-i-letter', note: '오●● 귀하', look: note('letter') },
    { id: 'card', name: '새 신분증', icon: 'c4-i-card', note: '검은 리본 포함', look: note('card') },
    { id: 'bakery', name: '빵집 영수증', icon: 'c5-i-bakery', note: '19:04', look: note('bakery') },
    { id: 'photos', name: '사진관 봉투', icon: 'c5-i-photos', note: '빵집 도장', look: note('photos') },
    { id: 'claim', name: '행사 접수증', icon: 'c5-i-claim', note: '21:00', look: note('claim') },
    { id: 'form', name: '통합 신청서', icon: 'c5-i-form', note: '먹지 복사본', look: () => has('F') ? say({ text: '“행사 종류: 생일.” 이제는 똑바로 읽힌다. 접수된 쪽은 아직 장례다.', pic: 'carbon' }) : open('carbon') },
    { id: 'umbrella', name: '하늘색 우산', icon: 'c5-i-umbrella', note: '양파 냄새', look: note('umbrella') },
  ];
  const clue = (ids: string, text: string) => has(ids) && <li key={ids}>{g.names(text)}</li>;
  const people = s.folk(cast(has), who => who === 'ahn' ? has('K') ? 2 : has('I') ? 1 : 0 : has('F') && who !== 'goi' ? 2 : 0);

  return <House g={g} stage={stage} goal={goal} menu={(who: Guest) => s.menu(who, [who === 'min' && has('E') && !has('F') && { label: '신청서 다시 맞춰 보기', act: sheet('carbon') }])}
    things={things} show={item => void s.show(item)} notes={[...notes]} end={end}
    diary={has('A') && <><h3>어제저녁</h3><ol className="plain">{clue('B', '셋 다 사진관, 빵집, 행사 창구에 한 번씩')}{clue('C', '7시, 8시, 9시에 한 군데씩')}{clue('D', '같은 시간에 같은 곳에는 없었다')}{clue('G', '19시, {min}: 빵집')}{clue('M', '21시, {min}: 행사 창구')}{clue('L', '{si}: 사진관 다음에 빵집')}</ol></>}
    sheets={{
      evening: { title: '셋의 어제저녁', body: hints => <><Evening cast={g.cast} busy={busy} value={board} set={(at, shop) => { play('tap'); setBoard(old => old.map((v, i) => i === at ? shop : v)); }}
        submit={() => void s.answer('E', board as number[], sheet('carbon'), () => { quiet(); open('evening'); })} />{hints('막혔어, 도와줘')}</> },
      carbon: { title: '경조사 통합 신청서', body: hints => <><Carbon busy={busy} submit={at => void s.answer('F', [at], quiet, sheet('carbon'))} />{hints('막혔어, 도와줘')}</> },
      pairs: { title: '무서운 말과 상자 속 물건', body: hints => <><Pairs cast={g.cast} busy={busy} value={pairs} set={v => { play('pickup'); setPairs(v); }} submit={() => void s.answer('I', pairs as number[], quiet, sheet('pairs'))} />{hints('막혔어, 도와줘')}</> },
      coffee: { title: '네 홉씩 나누기', body: hints => <><Coffee busy={busy} sound={ok => play(ok ? 'pour' : 'oops')} submit={moves => void s.answer('K', moves)} />{hints('막혔어, 도와줘')}</> },
    }}>
    {g.known && <HouseMap key={g.known.id} id={g.known.id} level={level} scene={g.scene} people={people} chief={null} mark={place => s.mark(place, {
      table: has('BCDGLM') && !has('F'), crate: has('F') && !has('I'), coffee: has('I') && !has('K'), door: true })} names={g.names} walk={g.walk} lift={g.lift} blocked={g.blocked}
      step={() => play('step')} heels={() => {}} enter={g.enter} visit={inspect} caught={() => {}}>
      <Bits list={[!has('L') && ['c5-i-photos', 760, 352, 44], !has('G') && ['c5-i-bakery', 1180, 838, 34], !has('M') && ['c5-i-claim', 778, 600, 26]]} />
    </HouseMap>}
  </House>;
}
