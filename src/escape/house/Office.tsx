import { useState, type CSSProperties } from 'react';
import { castName, type Guest } from '../../../shared/case';
import type { Names } from '../../../shared/escape';
import { buttons, signers } from '../../../shared/puzzles/queue';
import { art } from '../pictures';
import { belts, closed, conditions, crate, posts, traces } from './ep04';
import { faceArt } from './level';
import type { Has } from './story';

/** The screens and the moving parts of episode 4. */
export const px = (n: number) => `calc(var(--k) * ${n}px)`;
const tint = (colour: string) => 'c4-' + (colour === '#' ? 'rail' : colour);

/** What the office shows on top of its painting: the number, the belts, and window 4 once it is known. */
export function Office({ number, lit, open }: { number: number; /** Null once the line has been put away. */ lit: string | null; open: boolean }) {
  const shut = new Set(closed(lit));
  return <>
    <div className="c4-number" style={{ left: px(800), top: px(152) }}><small>지금 모시는 번호</small><b key={number}>{number}</b></div>
    {open && <img className="c4-desk" src={art('c4-four')} alt="" style={{ left: px(786), top: px(166), width: px(108), height: px(104) }} />}
    <img className="c4-crate" src={art('crate')} alt="" style={{ left: px(crate[0] - 6), top: px(crate[1]), width: px(crate[2] - crate[0] + 12) }} />
    {lit !== null && <>
      {belts.map((belt, i) => {
        const [x1, y1, x2, y2] = belt.at, rolled = !shut.has(belt), size: CSSProperties = belt.upright
          ? { left: px(x1 - 4), top: px(y1 - 15), width: px(8), height: px(y2 - y1 + 5) } : { left: px(x1), top: px(y1 - 18), width: px(x2 - x1), height: px(13) };
        return <i key={i} className={`c4-belt ${tint(belt.colour)}${belt.upright ? ' upright' : ''}${rolled ? ' rolled' : ''}`} style={size} />;
      })}
      {posts.map(([x, y]) => <i key={x + ',' + y} className="c4-post" style={{ left: px(x - 6), top: px(y - 25), width: px(12), height: px(28) }} />)}
    </>}
  </>;
}

/** The three buttons, for whoever stands at the machine. */
export function Buttons({ lit, press, busy, low, children }: { /** At the very bottom, while nobody walks. */ low?: boolean; lit: string | null; press: (id: string) => void; busy: boolean; children?: React.ReactNode }) {
  return <div className={'hs-keys' + (low ? ' low' : '')} role="group" aria-label="번호표 버튼">
    {buttons.map(({ id, name }) => <button key={id} type="button" className={tint(id)} aria-pressed={lit === id} disabled={busy} onClick={() => press(id)}><i />{name}</button>)}
    {children}
  </div>;
}

/** The ticket, to be turned in the hand. */
export function Ticket({ turned, turn }: { turned: boolean; turn: (over: boolean) => void }) {
  const [quarter, setQuarter] = useState(turned ? 2 : 0), over = quarter % 4 === 2;
  return <>
    <div className="c4-ticket" style={{ rotate: quarter * 90 + 'deg' }}><small>주민센터</small><b>99</b><small>기다려 주셔서 감사합니다</small></div>
    <p className="hs-status" role="status">{over ? '66. 어느 쪽이 위인지는 어디에도 안 적혀 있다.' : quarter % 2 ? '옆으로 드니까 숫자가 아니라 얼굴 같다.' : '99번. 전광판은 66번이다.'}</p>
    <button type="button" className={over ? 'secondary-button' : 'primary-button'} onClick={() => { setQuarter(quarter + 1); turn((quarter + 1) % 4 === 2); }}>돌려 보기</button>
  </>;
}

/** Who should sign. What is known about everybody stands next to them, and nobody says what it adds up to. */
export function Signers({ has, cast, busy, sign }: { has: Has; cast: Names; busy: boolean; sign: (at: number) => void }) {
  const [picked, pick] = useState<number | null>(null), last = has('P');
  return <>
    <ol className="c4-terms">{conditions.slice(0, last ? 4 : 3).map(text => <li key={text}>{text}</li>)}</ol>
    <div className="c4-signers" role="group" aria-label="보증인">{signers.slice(0, last ? 4 : 3).map((who, at) =>
      <button key={who} type="button" disabled={busy} aria-pressed={picked === at} onClick={() => pick(at)}>
        <img src={art(faceArt(who as Guest, 0))} alt="" /><b>{castName(who, cast)}</b><small>{traces(who, has).join('\n')}</small></button>)}</div>
    <button type="button" className="primary-button" disabled={busy || picked === null} onClick={() => sign(picked!)}>{busy ? '주임이 확인하는 중…' : '이분이 서명하실 거예요'}</button>
  </>;
}
