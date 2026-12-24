import { useState } from 'react';
import { castName, fill } from '../../../shared/case';
import type { Names } from '../../../shared/escape';
import { even, friends, full, hours, party, pots, pour, pushes, sayings, sheet, shops, ticks } from '../../../shared/puzzles/rest';
import { Icon } from '../Icon';
import { art } from '../pictures';
import { faceArt } from './level';

/** The four devices of episode 5. */
export function Evening({ cast, busy, set, value, submit }: { cast: Names; busy: boolean; value: (number | null)[]; set: (at: number, shop: number | null) => void; submit: () => void }) {
  return <>
    <table className="c5-board"><thead><tr><td />{hours.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{friends.map((who, f) => <tr key={who}><th scope="row"><img src={art(faceArt(who, 0))} alt="" />{castName(who, cast)}</th>
        {hours.map((hour, h) => { const at = f * 3 + h, now = value[at];
          return <td key={hour}><button type="button" disabled={busy} className={now === null || now === undefined ? '' : 's' + now} aria-label={`${castName(who, cast)}, ${hour}`}
            onClick={() => set(at, now === null || now === undefined ? 0 : now === shops.length - 1 ? null : now + 1)}>{now === null || now === undefined ? '?' : shops[now]}</button></td>; })}</tr>)}</tbody></table>
    <ul className="c5-proof">
      <li>셋 다 세 군데를 한 번씩, 한 시간에 한 군데.</li><li>같은 시간에 같은 곳에 있었던 적은 없다.</li>
      <li>{fill('{min}: 19시 04분 빵집 영수증, 21시 행사 창구 접수증.', cast)}</li><li>{fill('{si}: 사진관에 먼저, 빵집에 나중.', cast)}</li></ul>
    <button type="button" className="primary-button" disabled={busy || value.some(v => v === null)} onClick={submit}>이렇게 움직였지?</button>
  </>;
}

export function Carbon({ busy, submit }: { busy: boolean; submit: (at: number) => void }) {
  const [at, move] = useState(pushes.indexOf(0)), by = pushes[at]!;
  return <>
    <div className="c5-form"><ol>{sheet.map(({ text, title }) => <li key={text} className={title ? 'title' : ''}>{text}</li>)}</ol>
      <div style={{ translate: `0 calc(${by} * var(--row))` }}>{ticks.map(t => <i key={t} style={{ top: `calc(${t} * var(--row))` }} />)}</div></div>
    <div className="hs-pair"><button type="button" className="secondary-button" disabled={busy || !at} onClick={() => move(at - 1)}>복사본 올리기</button>
      <button type="button" className="secondary-button" disabled={busy || at === pushes.length - 1} onClick={() => move(at + 1)}>복사본 내리기</button></div>
    <p className="hs-status" role="status">{by ? `${Math.abs(by)}칸 ${by < 0 ? '위로' : '아래로'}` : '받은 그대로'}<small>복사본에는 체크만 있고, 인쇄된 줄은 원본에만 있어요.</small></p>
    <button type="button" className="primary-button" disabled={busy} onClick={() => submit(at)}>원래 이 자리였어</button>
  </>;
}

export function Pairs({ cast, busy, value, set, submit }: { cast: Names; busy: boolean; value: (number | null)[]; set: (value: (number | null)[]) => void; submit: () => void }) {
  const [line, pick] = useState(0);
  const give = (thing: number) => { const next = value.map(v => v === thing ? null : v); next[line] = thing; set(next); const free = next.findIndex(v => v === null); if (free >= 0) pick(free); };
  return <>
    <div className="c5-says">{sayings.map((text, i) => { const thing = value[i];
      return <button key={text} type="button" disabled={busy} aria-pressed={line === i} onClick={() => pick(i)}><span>“{fill(text, cast)}”</span>
        {thing === null || thing === undefined ? <em>?</em> : <Icon name={'c5-i-' + party[thing]!.id} size={40} />}</button>; })}</div>
    <div className="hs-guess">{party.map((p, i) => <button key={p.id} type="button" disabled={busy} className={value.includes(i) ? 'used' : ''} onClick={() => give(i)}><Icon name={'c5-i-' + p.id} size={50} /><b>{p.name}</b></button>)}</div>
    <button type="button" className="primary-button" disabled={busy || value.some(v => v === null)} onClick={submit}>그 말이 이거였어</button>
  </>;
}

export function Coffee({ busy, sound, submit }: { busy: boolean; sound: (ok: boolean) => void; submit: (moves: number[]) => void }) {
  const [moves, setMoves] = useState<number[]>([]), [held, hold] = useState<number | null>(null), now = moves.reduce<number[]>(pour, full);
  function press(at: number) {
    if (held === null) { if (now[at]) hold(at); else sound(false); return; }
    hold(null);
    if (held === at) return;
    const move = held * 3 + at, next = pour(now, move);
    if (next.every((v, i) => v === now[i])) { sound(false); return; }
    sound(true); setMoves([...moves, move]);
    if (even(next)) submit([...moves, move]);
  }
  return <>
    <div className="c5-pots">{pots.map((size, i) => <button key={size} type="button" disabled={busy || moves.length >= 38} aria-pressed={held === i} aria-label={`${size}홉 주전자, 지금 ${now[i]}홉`} onClick={() => press(i)}>
      <span><i style={{ height: now[i]! / size * 100 + '%' }} /></span><Icon name={'c5-i-jug' + size} size={i ? 74 - i * 8 : 88} /><b>{now[i]}홉</b><small>{size}홉들이</small></button>)}</div>
    <p className="hs-status" role="status">{held === null ? '따를 주전자를 고르세요.' : '부을 주전자를 고르세요.'}<small>눈금이 없어서 가득 차거나 텅 빌 때까지만 부을 수 있어요. {moves.length}번 부었어요.</small></p>
    <button type="button" className="secondary-button" disabled={busy || !moves.length} onClick={() => { setMoves([]); hold(null); }}>처음부터 다시</button>
  </>;
}
