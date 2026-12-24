import type { Guest } from '../case';

/** Episode 10: who the envelope is for, what the report concludes, and who holds which door. Which of these is right is in worker/cases/110.ts. */
export const receivers = [
  { name: '오늘만', note: '영업 3팀, 작년 봄 입사' },
  { name: '오한기', note: '지하 17호, 3년 전 사망 처리' },
  { name: '오래오', note: '대표, 출근 기록은 매일 있음' },
  { name: '오지마', note: '경비실, 근속 30년. 이름이 직업' },
] as const;

/** Three sentences with a hole in each. */
export const report = [
  { before: '이 회사의 결재는', after: '만 유효하다.', options: ['고이 실장의 대리 서명', '대표가 손으로 한 서명', '기계가 찍은 서명'] },
  { before: '오래오 대표는', after: '별세했다.', options: ['어젯밤 자정에', '접수되지 않았으니 아직 안', '7년 전 7월 31일에'] },
  { before: '그러므로 그날 이후의 결재는', after: '', options: ['모두 무효다.', '모두 이번 달 실적이다.', '7년 더 기다린다.'] },
] as const;

export const guards = ['nam', 'ahn', 'dam', 'mun', 'bit', 'han'] as const satisfies readonly Guest[];
/** Every way out of the hall, and how Goi would talk himself through it. */
export const exits = [
  { id: 'front', name: '현관문', trick: '“먼저 지나가겠습니다” 하면 다들 얼른 비켜 준다.' },
  { id: 'lounge', name: '휴게실', trick: '이야기가 끊기면 “그럼 이만” 하고 나간다.' },
  { id: 'office', name: '사무실', trick: '“급한 서류입니다” 하면 순서를 건너뛴다.' },
  { id: 'stairs', name: '지하 계단', trick: '산 사람 출입 금지. 산 사람은 지키고 설 수 없다.' },
  { id: 'kitchen', name: '식당', trick: '“국이 넘칩니다” 하면 국솥 앞이 빈다.' },
  { id: 'shoes', name: '신발장', trick: '구두만 찾으면 어디로든 나간다. 숨겨 둘 데가 있어야 한다.' },
] as const;
