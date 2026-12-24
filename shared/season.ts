/** Season 1: ten places on the shelf, filled one episode at a time. List a finished episode here,
 * and the types point at the rest it needs: its facts and hints (shared/case.ts), its judge
 * (worker/cases), its shortest time (worker/escape-pace.ts), its sounds and its screen (src/escape).
 * Saves use the ids. */
export const season = { title: '모루 씨, 사망하셨습니다', length: 10 } as const;

export interface Chapter {
  id: number;
  title: string;
  hook: string;
  minutes: string;
  /** public/escape/art; the shelf uses `<cover>-thumb`. */
  cover: string;
  coverAlt: string;
  /** The button that begins it, then the hour and the place shown on its door. */
  enter: string; clock: string; place: string;
}
export const chapters = [
  { id: 101, title: '고인 오셨어요?', minutes: '10~20', cover: 'c1-cover', coverAlt: '자기 영정 앞에 선 배달부 모루', enter: '빈소 들어가기', clock: '23:50', place: '영영상조 1호 빈소',
    hook: '마지막 배달지는 빈소, 영정 속 얼굴은 나. 문은 새벽 6시에만 열린다. 친구 셋은 뭔가를 숨기고 있다.' },
  { id: 102, title: '안치실에서는 조용히', minutes: '15~25', cover: 'c2-cover', coverAlt: '촛불을 들고 어두운 지하 복도를 살금살금 걷는 모루', enter: '지하로 내려가기', clock: '00:30', place: '영영상조 지하 안치실',
    hook: '고인은 이 건물을 나갈 수 없다. 짐은 나갈 수 있다. 불은 두 개까지, 고이 실장은 가장 나중에 켜진 불로 온다.' },
  { id: 103, title: '유품 정리 중입니다', minutes: '20~30', cover: 'c3-cover', coverAlt: '거실 방송 무대 위에 값표를 달고 앉은 모루와 다담아 반장, 카메라 뒤의 친구 셋', enter: '상자 열기', clock: '01:10', place: '모루의 집',
    hook: '내 집이 새벽 라이브 방송에서 통째로 팔린다. 마지막 상품은 나. 칭찬을 받을수록 비싸지고, 비싸지면 팔린다.' },
  { id: 104, title: '본인이 오셔야 합니다', minutes: '20~30', cover: 'c4-cover', coverAlt: '번호표를 든 모루와, 창구마다 다리를 하나씩 내민 문어 주임', enter: '번호표 뽑기', clock: '02:00', place: '주민센터 야간 민원실',
    hook: '신분증을 만들려면 신분증이 필요하다. 살아 있다고 우기면 한 걸음도 못 간다. 돌아가신 분 창구에는 방석이 있다.' },
  { id: 105, title: '새벽 휴게소', minutes: '20~30', cover: 'c5-cover', coverAlt: '새벽 휴게소의 장의버스 앞, 커다란 상자를 사이에 두고 떨어져 선 모루와 친구 셋', enter: '첫차에 타기', clock: '03:04', place: '새벽 휴게소',
    hook: '6분 달리고 15분 쉬는 버스. 화해하지 않은 일행은 태워 주지 않는다. 칼, 끈, 그리고 한 번에 다 꺼. 이제 물어볼 때가 됐다.' },
  { id: 106, title: '고객님의 사망은 소중합니다', minutes: '20~30', cover: 'c6-cover', coverAlt: '한밤의 콜센터, 울리는 전화들 사이로 숨은 모루와 전화를 받으러 가는 고이 실장', enter: '본사에 들어가기', clock: '03:20', place: '본사 콜센터',
    hook: '해지하려면 전화로만. 부서 세 곳을 거쳐야 하고, 야간에는 직원이 한 명뿐이다. 그 한 명이 지금 이쪽으로 걸어온다.' },
  { id: 107, title: '파쇄 예정 문서', minutes: '20~30', cover: 'c7-cover', coverAlt: '지하 문서고의 좁은 서가 사이, 앞치마를 두른 염소 대리와 계약서를 끌어안은 모루', enter: '지하 문서고로', clock: '03:50', place: '지하 문서고',
    hook: '파쇄기가 고장 나서 직원이 직접 먹는다. 내 계약서는 04시 20분, 후식이다. 길은 책장을 밀어야 열린다.' },
  { id: 108, title: '역세권 봉안당', minutes: '20~30', cover: 'c8-cover', coverAlt: '견본관 모형을 둘러싼 모루와 친구들, 헤드셋을 쓴 미어캣 팀장과 모형 속 작은 고이 실장', enter: '구경하는 집 보기', clock: '04:20', place: '분양 견본관',
    hook: '저승역 도보 3분, 전 세대 남향. 모형의 벽을 돌리면 진짜 벽이 돌아간다. 좌우는 반대다. 모형 속 작은 인형 하나가 이쪽으로 걸어온다.' },
  { id: 109, title: '대표님은 부재중', minutes: '20~30', cover: 'c9-cover', coverAlt: '한밤의 대표실, 책상 뒤에 숨은 모루와 친구들, 혼자 서명하는 기계와 의자 옆에 선 고이 실장', enter: '대표실에 올라가기', clock: '04:50', place: '본사 3층 대표실',
    hook: '승강기 정원은 한 명, 빈 층은 불이 꺼진다. 대표님은 매일 출근하신다는데 의자는 늘 등을 돌리고 있다. 네 번의 거짓말, 네 개의 증거.' },
  { id: 110, title: '발인', minutes: '20~30', cover: 'c10-cover', coverAlt: '새벽빛이 드는 빈소, 봉투를 든 모루와 친구들, 조문 온 여섯 손님과 고이 실장', enter: '마지막 배달 가기', clock: '05:30', place: '영영상조 1호 빈소',
    hook: '마감까지 30분, 밤새 만난 손님들이 조문을 왔다. 가방에는 번진 봉투 하나. 이번에는 고이 실장이 도망치고, 모루가 다가간다.' },
] as const satisfies readonly Chapter[];
export type Episode = typeof chapters[number]['id'];

export const chapterOf = (id: Episode): Chapter & { id: Episode } => chapters.find(c => c.id === id)!;
export const numberOf = (id: number) => id - 100;
/** The episode after this one, once it is out. */
export const following = (id: Episode) => chapters.find(c => c.id > id);
