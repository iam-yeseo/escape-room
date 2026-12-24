import { useState } from 'react';
import type { Guest } from '../../../shared/case';
import { exits, guards, receivers, report } from '../../../shared/puzzles/farewell';
import { art } from '../pictures';
import { faceArt } from './level';

/** The devices of episode 10: whose the envelope is, what the report concludes, and who holds which door. */
export function Receivers({ clues, busy, choose }: { clues: string[]; busy: boolean; choose: (who: number) => void }) {
  return <>
    <ol className="c4-terms">{clues.map(c => <li key={c}>{c}</li>)}</ol>
    <div className="c10-names">{receivers.map((r, i) => <button key={r.name} type="button" disabled={busy} onClick={() => choose(i)}><b>{r.name}</b><small>{r.note}</small></button>)}</div>
  </>;
}
export function Report({ busy, press, submit }: { busy: boolean; press: () => void; submit: (picks: number[]) => void }) {
  const [picks, set] = useState<(number | null)[]>(report.map(() => null)), full = picks.every(p => p !== null);
  return <>
    <ol className="c10-report">{report.map((line, i) => <li key={line.before}>
      <p>{line.before} <b>{picks[i] === null ? '　　　' : line.options[picks[i]!]}</b>{line.after && (picks[i] === null || !line.after.startsWith('만') ? ' ' : '') + line.after}</p>
      <div>{line.options.map((o, j) => <button key={o} type="button" disabled={busy} aria-pressed={picks[i] === j} onClick={() => { press(); set(picks.map((p, k) => k === i ? j : p)); }}>{o}</button>)}</div>
    </li>)}</ol>
    <button type="button" className="primary-button" disabled={busy || !full} onClick={() => submit(picks as number[])}>이대로 제출하기</button>
  </>;
}
/** `posts`: which of `guards` stands at each of `exits`. */
export function Plot({ posts, set, named, busy, press, submit }: { posts: (number | null)[]; set: (posts: (number | null)[]) => void; named: (who: Guest) => string; busy: boolean; press: () => void; submit: () => void }) {
  const [who, pick] = useState<number | null>(null);
  const stand = (exit: number) => {
    press();
    if (who === null) { set(posts.map((p, i) => i === exit ? null : p)); return; }
    set(posts.map((p, i) => i === exit ? who : p === who ? null : p)); pick(null);
  };
  return <>
    <div className="c10-guards">{guards.map((id, i) => <button key={id} type="button" className={posts.includes(i) ? 'away' : ''} disabled={busy} aria-pressed={who === i} aria-label={named(id)} onClick={() => { press(); pick(who === i ? null : i); }}>
      <img src={art(faceArt(id, 0))} alt="" /><span>{named(id).split(' ')[0]}</span></button>)}</div>
    <div className="c10-exits">{exits.map((exit, i) => { const at = posts[i] ?? null; return <button key={exit.id} type="button" className={who !== null ? 'ready' : ''} disabled={busy || who === null && at === null}
      aria-label={exit.name + (at === null ? ', 비어 있음' : ', ' + named(guards[at]!))} onClick={() => stand(i)}><b>{exit.name}</b><small>{exit.trick}</small><i>{at !== null && <img src={art(faceArt(guards[at]!, 0))} alt="" />}</i></button>; })}</div>
    <button type="button" className="primary-button" disabled={busy || posts.includes(null)} onClick={submit}>이대로 막기</button>
  </>;
}
