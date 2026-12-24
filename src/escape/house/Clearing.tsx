import { useState, type CSSProperties } from 'react';
import { borrowed, castName, missing, weighed } from '../../../shared/case';
import type { Names } from '../../../shared/escape';
import type { Sound } from '../audio';
import { Icon } from '../Icon';
import { art } from '../pictures';
import { chat, cleared, hatch, photos, praise, traces, type Has } from './ep03';
import { faceArt } from './level';
import type { Rect } from './walk';

const px = (n: number) => `calc(var(--k) * ${n}px)`;
const box = ([x1, y1, x2, y2]: Rect): CSSProperties => ({ left: px(x1), top: px(y1), width: px(x2 - x1), height: px(y2 - y1) });
/** One part of a painting, laid over the floor where it belongs, or `from` somewhere else in it. */
const cut = (picture: string, at: Rect, from: [number, number] = [at[0], at[1]]): CSSProperties => ({
  ...box(at), backgroundImage: `url("${art(picture)}")`, backgroundSize: `${px(1536)} ${px(1152)}`, backgroundPosition: `${px(-from[0])} ${px(-from[1])}`,
});

/** What has changed about the house since it was painted, and the show going on in it. */
export function Rooms({ has }: { has: Has }) {
  const door: Rect = has('L') ? hatch : [272, 326, 380, 422];
  return <>
    {cleared.filter(room => has(room.when)).map(room => <div key={room.id} className="c3-bare" style={cut('c3-bare', room.at)} />)}
    {/* The wall looks whole while the wardrobe stands: the same wall, from a little further left. */}
    {!has('L') && <div className="c3-bare" style={cut('c3-map', door, [162, 326])} />}
    {has('L') && !has('M') && <img className="c3-hatch" src={art('c3-door')} alt="" style={box(hatch)} />}
    <Live has={has} at={{ left: px(880), top: px(236) }} />
  </>;
}
/** The newest line of the chat: over the stage, or in the corner of a phone on its side, where the clock would cover the stage. */
export function Live({ has, at }: { has: Has; at?: CSSProperties }) {
  const said = chat(has).at(-1)!;
  return has('U') ? null : <div className={at ? 'c3-live' : 'c3-live aside'} style={at}><b>LIVE</b><span key={said.text}><em>{said.who}</em> {said.text}</span></div>;
}

/** Two pictures of one room, and things to press in the older one. */
export function Photos({ at, found, seen, look }: { at: number; found: string[]; seen: (id: string) => boolean; look: (thing: string) => void }) {
  const { things } = photos[at]!, [last, setLast] = useState<string | null>(null);
  const said = things.find(t => t.name === last), left = things.filter(t => t.gone && !found.includes(t.name)).length;
  const spot = ([x1, y1, x2, y2]: Rect): CSSProperties => ({ left: x1 / 8 + '%', top: y1 / 6 + '%', width: (x2 - x1) / 8 + '%', height: (y2 - y1) / 6 + '%' });
  return <>
    <div className="hs-photos">
      <figure><img src={art('c3-p' + at)} alt="" /><figcaption>정리 전</figcaption>
        {things.map(t => <button key={t.name} type="button" aria-label={t.name} aria-pressed={found.includes(t.name)} style={spot(t.at)}
          className={(found.includes(t.name) ? 'gone' : '') + (t.name === last ? ' last' : '') + (t.fact && seen(t.fact) ? ' odd' : '')} onClick={() => { setLast(t.name); look(t.name); }} />)}
      </figure>
      <figure><img src={art('c3-n' + at)} alt="" /><figcaption>지금</figcaption>
        {things.filter(t => found.includes(t.name)).map(t => <i key={t.name} style={spot(t.at)} />)}
      </figure>
    </div>
    <p className="hs-status" role="status">{said?.says ?? '정리 전 사진에 있는 물건을 누르면 지금과 견줘 봐요.'}<small>{left ? `사라진 물건을 찾는 중 · ${left}개 남음` : '이 방에서 사라진 물건은 다 찾았어요.'}</small></p>
  </>;
}

/** Five small things, one of two cheeks full. The foreman decides whether the guess holds. */
export function Cheeks({ chosen, toggle, busy, ask }: { chosen: number[]; toggle: (at: number) => void; busy: boolean; ask: () => void }) {
  const sum = chosen.reduce((grams, at) => grams + missing[at]!.g, 0);
  return <>
    <div className="hs-weights"><img src={art(faceArt('dam', 1))} alt="" /><p>출근할 때<b>{weighed.before}g</b></p><p>지금<b>{weighed.after}g</b></p></div>
    <div className="hs-guess">{missing.map((item, at) => <button key={item.id} type="button" disabled={busy} aria-pressed={chosen.includes(at)} onClick={() => toggle(at)}>
      <Icon name={'c3-i-' + item.id} size={58} /><b>{item.name}</b><small>{item.g}g</small></button>)}</div>
    <p className="hs-sum" role="status">고른 물건 {chosen.length}개, 모두 <b>{sum}g</b></p>
    <button type="button" className="primary-button" disabled={busy || !chosen.length} onClick={ask}>{busy ? '반장이 굳는 중…' : '이게 볼에 들었죠?'}</button>
  </>;
}

const money = (won: number) => won.toLocaleString('ko-KR') + '원';
/** The auction of the walker himself, seen from the phone behind his back. `done`: complaints accepted so far. */
export function Stars({ done, price, picked, pick, names, cast, busy, post, play }: {
  done: number; price: number; picked: number | null; pick: (at: number) => void; names: (text: string) => string; cast: Names; busy: boolean; post: () => void; play: (sound: Sound) => void;
}) {
  const fan = praise[Math.min(done, 2)]!;
  return <>
    <div className="hs-price"><img src={art('courier0')} alt="" /><p>곰 인형 (고인 닮음)<b key={price}>{money(price)}</b></p>
      <span aria-label={`접수된 하자 ${done}건`}>하자{[0, 1, 2].map(i => <i key={i} className={i < done ? 'on' : ''} />)}</span></div>
    <div className="hs-tip"><img src={art(faceArt(fan.who, 2))} alt="" /><p><b>{castName(fan.who, cast)}</b>{names(fan.text)}</p></div>
    <div className="hs-lent" role="group" aria-label="후기에 쓸 물건">{borrowed.map((item, at) => <button key={item.id} type="button" disabled={busy} aria-pressed={picked === at} onClick={() => { pick(at); play('paper'); }}>
      <Icon name={'c3-i-' + item.id} size={42} /><b>{item.name}</b><small>{traces[at]}</small></button>)}</div>
    <button type="button" className="primary-button" disabled={busy || picked === null} onClick={post}>{busy ? '올리는 중…' : '별점 1점 달기'}</button>
  </>;
}

export function Chat({ has }: { has: Has }) {
  return <div className="hs-chat">{chat(has).map(({ who, text }) => <p key={text} className={who === '고이모심' ? 'chief' : ''}><b>{who}</b>{text}</p>)}</div>;
}
