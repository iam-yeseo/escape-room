import { useState, type ReactNode } from 'react';
import { castName } from '../../../shared/case';
import type { Names } from '../../../shared/escape';
import { asks, pad, staff } from '../../../shared/puzzles/line';
import { art } from '../pictures';
import { SIGHT, type Clerk } from './chief';
import { faceArt } from './level';
import type { Night } from './Map';

/** The devices of episode 6. `named` tells which desks are known by name. */
type Named = (id: string) => string | undefined;
export function Pad({ named, busy, press, mark = () => '' }: { named: Named; busy: boolean; press: (id: string) => void; mark?: (id: string) => string }) {
  return <div className="c6-pad">{pad.map(id => <button key={id} type="button" disabled={busy} className={mark(id)} aria-label={`${id}번${named(id) ? ', ' + named(id) : ''}`} onClick={() => press(id)}><b>{id}</b><small>{named(id) ?? '?'}</small></button>)}</div>;
}
export function Dial({ named, busy, call }: { named: Named; busy: boolean; call: (id: string) => void }) {
  return <><p className="hs-status">어디로 걸까요?<small>누른 번호의 자리에서 벨이 울려요. 숫자판과 책상 배치가 같아요.</small></p><Pad named={named} busy={busy} press={call} /></>;
}
/** Two ends of one cord. */
export function Cord({ named, busy, submit }: { named: Named; busy: boolean; submit: (moves: number[]) => void }) {
  const [ends, set] = useState<string[]>([]), [from, to] = ends;
  return <>
    <p className="hs-status" role="status">{!from ? '기다리는 사람이 있는 번호를 고르세요.' : !to ? `${from}번을 어디로 돌릴까요?` : `${from}번 → ${to}번`}<small>선은 한 가닥뿐이에요.</small></p>
    <Pad named={named} busy={busy} mark={id => id === from ? 'from' : id === to ? 'to' : ''} press={id => set(ends.length === 1 && id !== from ? [from!, id] : [id])} />
    <button type="button" className="primary-button" disabled={busy || !to} onClick={() => submit([pad.indexOf(from as typeof pad[number]), pad.indexOf(to as typeof pad[number])])}>선 꽂기</button>
  </>;
}
export type Seats = [string | null, number | null][];
export const nobody: Seats = [[null, null], [null, null], [null, null]];
/** Three desks before the last one, and who answers at each. */
export function Relay({ named, cast, busy, seats, set, submit }: { named: Named; cast: Names; busy: boolean; seats: Seats; set: (seats: Seats) => void; submit: (moves: number[]) => void }) {
  const [at, move] = useState(0);
  const desk = (id: string) => { const next = seats.map(([d, p], i): Seats[number] => [i === at ? id : d === id ? null : d, p]); set(next); };
  const sit = (who: number) => { const next = seats.map(([d, p], i): Seats[number] => [d, i === at ? who : p === who ? null : p]); set(next); if (next[at]![0]) { const free = next.findIndex(([d, p]) => d === null || p === null); if (free >= 0) move(free); } };
  return <>
    <div className="c6-relay">{seats.map(([d, p], i) => <button key={i} type="button" disabled={busy} aria-pressed={at === i} aria-label={`${i + 1}번째 부서`} onClick={() => move(i)}>
      <small>{['첫째', '둘째', '셋째'][i]}</small>{p === null ? <em>?</em> : <img src={art(faceArt(staff[p]!, 0))} alt={castName(staff[p]!, cast)} />}<b>{d ? d + '번' : '번호?'}</b></button>)}
      <div><small>끝</small><img src={art('c2-han0')} alt="오한기" /><b>#번</b></div></div>
    <Pad named={named} busy={busy} mark={id => seats[at]![0] === id ? 'from' : seats.some(([d]) => d === id) ? 'to' : ''} press={desk} />
    <div className="c6-staff">{staff.map((who, i) => <button key={who} type="button" disabled={busy} aria-pressed={seats[at]![1] === i} onClick={() => sit(i)}><img src={art(faceArt(who, 0))} alt="" />{castName(who, cast)}</button>)}</div>
    <button type="button" className="primary-button" disabled={busy || seats.some(s => s.includes(null))} onClick={() => submit(seats.flatMap(([d, p]) => [pad.indexOf(d as typeof pad[number]), p!]))}>다들 앉아! 전화 걸게</button>
  </>;
}
/** A voice, drawn: everything that can be heard can be seen. */
export const Wave = () => <div className="c6-wave" aria-hidden="true">{Array.from({ length: 21 }, (_, i) => <i key={i} style={{ height: 22 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6)) + '%', animationDelay: -i * 83 + 'ms' }} />)}</div>;
export function Asks({ busy, submit, press }: { busy: boolean; submit: (moves: number[]) => void; press: () => void }) {
  const [said, set] = useState<number[]>([]), reply = (yes: number) => { press(); const next = [...said, yes]; if (next.length === asks.length) { set([]); submit(next); } else set(next); };
  return <>
    <p className="hs-status">마지막 확인 {said.length + 1}/{asks.length}</p>
    <Wave />
    <p className="c6-ask" aria-live="polite">“{asks[said.length]}”</p>
    <div className="c6-yes"><button type="button" disabled={busy} onClick={() => reply(1)}>맞습니다</button><button type="button" disabled={busy} onClick={() => reply(0)}>아닙니다</button></div>
  </>;
}

/** What Goi can see, over an office that is lit well enough. */
export function beam(chief: Clerk): Night {
  return {
    labels: [],
    paint(on) {
      on.globalCompositeOperation = 'copy'; on.fillStyle = '#0000'; on.fillRect(0, 0, 1536, 1152);
      on.globalCompositeOperation = 'source-over';
      if (chief.talking || chief.line) return false;
      const [x, y] = chief.at, [r, g, b] = chief.hunting ? [255, 112, 84] : [255, 226, 128], light = on.createRadialGradient(x, y, 10, x, y, SIGHT);
      light.addColorStop(0, `rgba(${r},${g},${b},.66)`); light.addColorStop(1, `rgba(${r},${g},${b},.14)`);
      on.fillStyle = light; on.beginPath(); chief.cone().forEach((p, i) => i ? on.lineTo(...p) : on.moveTo(...p)); on.closePath(); on.fill();
      return false;
    },
  };
}
export const Keys = ({ children }: { children: ReactNode }) => <div className="hs-keys c6-keys">{children}</div>;
