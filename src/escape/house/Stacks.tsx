import { useState } from 'react';
import { overlap, papers } from '../../../shared/puzzles/stacks';

/** The devices of episode 7: two papers over one lamp, and a safe with four wheels. */
const stroke = (line: [number, number][]) => line.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [px, py] = line[i - 1]!;
  return `Q${px + (x - px) * .2} ${py + (y - py) * .8} ${x} ${y}`;
}).join('');
const Sheet = ({ no, colour, shift = 0 }: { no: number; colour: string; shift?: number }) => {
  const { dx, line } = papers[no]!;
  return <path d={stroke(line)} transform={`translate(${45 + dx + shift} 34)`} fill="none" stroke={colour} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" style={{ mixBlendMode: 'multiply' }} />;
};
export function Overlay({ press }: { press: () => void }) {
  const [[a, b], set] = useState<[number, number]>([0, 1]), [shift, slide] = useState(0), same = overlap(papers[a]!, papers[b]!, shift);
  const row = (which: 0 | 1, label: string, other: number) => <div className={'c7-row ' + 'ab'[which]} role="group" aria-label={label}><b>{label}</b><div>{papers.map((p, i) =>
    <button key={p.no} type="button" disabled={i === other} aria-pressed={i === (which ? b : a)} aria-label={`${label} ${p.no}`} onClick={() => { press(); slide(0); set(which ? [a, i] : [i, b]); }}>{p.no}</button>)}</div></div>;
  return <>
    <div className="c7-light">
      <svg viewBox="0 0 280 120" role="img" aria-label={`두 서명이 ${same}퍼센트 겹쳤다`}><Sheet no={a} colour="#5b8fe0" /><Sheet no={b} colour="#f0836f" shift={shift} /></svg>
      <output className={same === 100 ? 'same' : ''}>{same === 100 ? '딱 맞는다 100' : '겹침 ' + same}</output>
    </div>
    <label className="c7-slide">윗장을 옆으로 밀기<input type="range" min={-40} max={40} value={shift} onChange={e => slide(+e.target.value)} /></label>
    {row(0, '아랫장', b)}{row(1, '윗장', a)}
    <ul className="c7-titles">{[a, b].map(i => <li key={i}><b>{papers[i]!.no}</b>{papers[i]!.when} 〈{papers[i]!.title}〉</li>)}</ul>
  </>;
}
export function Dial({ digits, set, busy, press, submit }: { digits: number[]; set: (digits: number[]) => void; busy: boolean; press: () => void; submit: (moves: number[]) => void }) {
  const turn = (at: number, by: number) => { press(); set(digits.map((d, i) => i === at ? (d + by + 10) % 10 : d)); };
  return <>
    <p className="hs-status">네 자리 번호<small>대표가 마지막으로 손수 서명한 서류의 번호.</small></p>
    <div className="c7-dial">{digits.map((d, i) => <div key={i}>
      <button type="button" disabled={busy} aria-label={`${i + 1}번째 자리 올리기`} onClick={() => turn(i, 1)}>▲</button><output aria-live="polite">{d}</output>
      <button type="button" disabled={busy} aria-label={`${i + 1}번째 자리 내리기`} onClick={() => turn(i, -1)}>▼</button></div>)}</div>
    <button type="button" className="primary-button" disabled={busy} onClick={() => submit(digits)}>손잡이 돌리기</button>
  </>;
}
