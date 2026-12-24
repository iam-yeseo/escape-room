import { useState } from 'react';
import type { EscapeRun } from '../../../shared/escape';
import { knows } from '../../../shared/case';
import { claims, crew, evidence, mayLeave, type Crew, type Posts, type Storey } from '../../../shared/puzzles/office';
import { Icon } from '../Icon';
import { art } from '../pictures';

/** The devices of episode 9: who rides the lift, and what is held out to Goi. */
const LEFT = 50, WIDE = 1420, TALL = 316, tops: Record<Storey, number> = { 3: 68, 2: 414, 1: 760 };
const slots: Record<Crew, number> = { moru: 88, si: 36, min: 62, ye: 14 };
export const label: Record<Storey, string> = { 3: '3층', 2: '2층', 1: '1층' };
export function Storeys({ posts, named, busy, press, send }: { posts: Posts; named: (who: Crew) => string; busy: boolean; press: () => void; send: (who: Crew, to: Storey) => void }) {
  const [who, pick] = useState<Crew | null>(null), free = who && mayLeave(posts, who);
  return <>
    <div className="c9-storeys">{([3, 2, 1] as const).map(s => <div key={s} className="c9-storey" style={{ backgroundImage: `url("${art('c9-map')}")`, backgroundPosition: `${LEFT / (1536 - WIDE) * 100}% ${tops[s] / (1152 - TALL) * 100}%` }}>
      <button type="button" className="to" disabled={busy || !free || posts[who] === s} aria-label={`${label[s]}으로 보내기`} onClick={() => { send(who!, s); pick(null); }}><b>{label[s]}</b></button>
      {crew.filter(id => posts[id] === s).map(id => <button key={id} type="button" className="who" disabled={busy} aria-pressed={who === id} aria-label={`${named(id)}, ${label[s]}`} style={{ left: slots[id] + '%' }} onClick={() => { press(); pick(who === id ? null : id); }}>
        <img src={art(id === 'moru' ? 'courier0' : `c1-${id}0`)} alt="" /></button>)}
    </div>)}</div>
    <p className="hs-status">{!who ? '태울 사람을 누르세요' : free ? named(who) + ', 몇 층으로?' : '혼자 있는 층에서는 못 떠나요'}<small>{who && !free ? '아무도 없으면 불이 꺼지고, 고이 실장이 켜러 옵니다.' : '한 번에 한 명. 층마다 한 명은 남아야 해요.'}</small></p>
  </>;
}
export function Argue({ run, busy, submit }: { run: EscapeRun; busy: boolean; submit: (claim: string, card: number) => void }) {
  const claim = claims.find(c => !knows(run, c.id));
  if (!claim) return null;
  return <>
    <p className="c9-claim"><small>고이 실장의 말 {claims.indexOf(claim) + 1}/{claims.length}</small>“{claim.text}”</p>
    <div className="hs-things">{evidence.map((e, i) => knows(run, e.id) && <button key={e.id} type="button" disabled={busy} onClick={() => submit(claim.id, i)}><Icon name={e.icon} size={58} /><b>{e.name}</b><small>{e.note}</small></button>)}</div>
  </>;
}
