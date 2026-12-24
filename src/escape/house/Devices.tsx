import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { beside, wired, type Board } from '../../../shared/case';
import type { Sound } from '../audio';
import { art } from '../pictures';

/** A second quick press would otherwise start dragging text, and drop the wire or the hand. */
const plain = { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(), onDragStart: (e: { preventDefault: () => void }) => e.preventDefault() };
const leads = [{ name: '시계', color: '#6bb3e8' }, { name: '식당', color: '#f0bd3f' }, { name: '문', color: '#f2826f' }];

/** The fuse box: draw each colour from plug to plug without crossing another. */
export function Wires({ board, busy, demo, play, solve }: { board: Board; busy: boolean; demo: number[][] | null; play: (sound: Sound) => void; solve: (wires: number[][]) => void }) {
  const { size, ends, wall } = board;
  const [wires, setWires] = useState<number[][]>(() => ends.map(() => []));
  const [held, hold] = useState<number | null>(null);
  const live = useRef(wires), holding = useRef<number | null>(null), area = useRef<HTMLDivElement>(null), sent = useRef(false);
  const owner = (cell: number, all = live.current) => all.findIndex(wire => wire.includes(cell));
  const plug = (cell: number) => ends.findIndex(pair => pair.includes(cell));
  const whole = (i: number, all = live.current) => all[i]!.length > 1 && plug(all[i]![all[i]!.length - 1]!) === i;
  function update(i: number, wire: number[]) {
    const before = whole(i);
    live.current = live.current.map((old, n) => n === i ? wire : old);
    setWires(live.current);
    if (whole(i) && !before) play('glint');
    if (!sent.current && wired(board, live.current)) { sent.current = true; holding.current = null; hold(null); solve(live.current); }
  }
  useEffect(() => { if (!busy) sent.current = false; }, [busy]);
  useEffect(() => {
    if (!demo) return;
    live.current = ends.map(() => []); setWires(live.current); holding.current = null; hold(null);
    const steps = demo.flatMap((wire, i) => wire.map((_, n) => [i, wire.slice(0, n + 1)] as const));
    let n = 0;
    const timer = setInterval(() => {
      const step = steps[n++];
      if (!step) { clearInterval(timer); return; }
      play('clack'); update(...step);
    }, 90);
    return () => clearInterval(timer);
  }, [demo]);
  /** Take hold of a plug, or of a wire part way along to redo the rest. */
  function grab(cell: number) {
    const at = plug(cell), line = owner(cell);
    if (at >= 0) { holding.current = at; hold(at); if (live.current[at]![0] !== cell || live.current[at]!.length > 1) update(at, [cell]); play('tap'); return true; }
    if (line >= 0) { holding.current = line; hold(line); update(line, live.current[line]!.slice(0, live.current[line]!.indexOf(cell) + 1)); play('tap'); return true; }
    return false;
  }
  function extend(cell: number) {
    const i = holding.current;
    if (i === null || busy) return false;
    const wire = live.current[i]!, tail = wire[wire.length - 1]!, back = wire.indexOf(cell);
    if (back >= 0) { if (back < wire.length - 1) update(i, wire.slice(0, back + 1)); return true; }
    if (whole(i) || !beside(tail, cell, size) || wall.includes(cell) || owner(cell) >= 0 || (plug(cell) >= 0 && plug(cell) !== i)) return false;
    play('clack'); update(i, [...wire, cell]);
    return true;
  }
  function cellAt(e: PointerEvent) {
    const box = area.current!.getBoundingClientRect();
    const x = Math.floor((e.clientX - box.left) / box.width * size), y = Math.floor((e.clientY - box.top) / box.height * size);
    return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x;
  }
  function drag(e: PointerEvent) {
    if (holding.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const to = cellAt(e);
    // A quick finger skips cells, so walk the line towards it one cell at a time.
    for (let guard = 0; to >= 0 && guard < size * 2 && holding.current !== null; guard++) {
      const wire: number[] = live.current[holding.current]!, tail = wire[wire.length - 1]!;
      if (tail === to) return;
      if (wire.includes(to)) { extend(to); return; }
      const dx = to % size - tail % size, dy = Math.floor(to / size) - Math.floor(tail / size);
      const across = tail + Math.sign(dx), along = tail + Math.sign(dy) * size;
      if (!(Math.abs(dx) >= Math.abs(dy) ? extend(across) || (dy && extend(along)) : extend(along) || (dx && extend(across)))) return;
    }
  }
  const point = (cell: number) => `${(cell % size + .5) * 20} ${(Math.floor(cell / size) + .5) * 20}`;
  return <>
    <p>같은 색끼리 끌어서 이어요. 전선끼리 겹치면 안 돼요.</p>
    <div className="hs-wires" ref={area} {...plain} onPointerDown={e => {
      if (busy) return;
      const cell = cellAt(e);
      if (cell < 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (!(holding.current !== null && live.current[holding.current]!.length && !whole(holding.current) && plug(cell) !== holding.current && owner(cell) !== holding.current && extend(cell))) grab(cell);
    }} onPointerMove={drag}>
      {Array.from({ length: size * size }, (_, cell) => {
        const at = plug(cell);
        return <button key={cell} type="button" disabled={busy || wall.includes(cell)}
          aria-label={`${Math.floor(cell / size) + 1}행 ${cell % size + 1}열` + (at >= 0 ? ` ${leads[at]!.name} 단자` : wall.includes(cell) ? ' 막힘' : '')}
          className={wall.includes(cell) ? 'wall' : ''} onKeyDown={e => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault(); if (!extend(cell)) grab(cell);
          }} />;
      })}
      <svg viewBox={`0 0 ${size * 20} ${size * 20}`} aria-hidden="true">
        {wires.map((wire, i) => wire.length > 1 && <g key={i}><path d={'M' + wire.map(point).join('L')} stroke="#4a3b57" strokeOpacity=".18" strokeWidth="9.4" transform="translate(0 .8)" />
          <path d={'M' + wire.map(point).join('L')} stroke={leads[i]!.color} strokeWidth="7.4" /></g>)}
      </svg>
      {ends.flatMap((pair, i) => pair.map(cell => <b key={cell} className={(held === i ? 'held' : '') + (whole(i, wires) ? ' on' : '')}
        style={{ left: (cell % size + .5) * 100 / size + '%', top: (Math.floor(cell / size) + .5) * 100 / size + '%', background: leads[i]!.color }}>{leads[i]!.name}</b>))}
    </div>
    <button type="button" className="eg-link" disabled={busy} onClick={() => { live.current = ends.map(() => []); setWires(live.current); holding.current = null; hold(null); play('turn'); }}>처음부터 다시 잇기</button>
  </>;
}

/** The lounge clock. Minutes click in fives, and either hand can be dragged. */
export function WallClock({ hands, busy, set, play, confirm }: { hands: [number, number]; busy: boolean; set: (hands: [number, number]) => void; play: (sound: Sound) => void; confirm: () => void }) {
  const [hour, minute] = hands, dial = useRef<HTMLDivElement>(null), held = useRef<0 | 1 | null>(null);
  const turnTo = (which: 0 | 1, value: number) => {
    const next = ((value % 12) + 12) % 12;
    if (hands[which] === next) return;
    play('turn'); set(which ? [hour, next] : [next, minute]);
  };
  function angle(e: PointerEvent) {
    const box = dial.current!.getBoundingClientRect(), dx = e.clientX - box.left - box.width / 2, dy = e.clientY - box.top - box.height / 2;
    return { turn: (Math.atan2(dx, -dy) / Math.PI * 6 + 12) % 12, far: Math.hypot(dx, dy) / box.width };
  }
  const apart = (a: number, b: number) => Math.min(Math.abs(a - b), 12 - Math.abs(a - b));
  const shown = `${hour || 12}시 ${minute ? minute * 5 + '분' : '정각'}`;
  return <>
    <div className="hs-clock"><img src={art('c1-clock')} alt="" />
      <div className="hs-dial" ref={dial} {...plain} role="img" aria-label={'벽시계 ' + shown} onPointerDown={e => {
        if (busy) return;
        const { turn, far } = angle(e);
        // The nearer hand moves. Close to the middle, that is the short one.
        held.current = far < .2 || apart(turn, hour + minute / 12) + (far > .34 ? 1.2 : 0) < apart(turn, minute) ? 0 : 1;
        e.currentTarget.setPointerCapture(e.pointerId); turnTo(held.current, Math.round(turn));
      }} onPointerMove={e => { if (held.current !== null) turnTo(held.current, Math.round(angle(e).turn)); }}
        onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}>
        {Array.from({ length: 12 }, (_, i) => <i key={i} className={i % 3 ? '' : 'big'} style={{ transform: `rotate(${i * 30}deg)` }} />)}
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          <path className="hour" d="M0 6V-23" style={{ transform: `rotate(${hour * 30 + minute * 2.5}deg)` }} />
          <path className="minute" d="M0 8V-36" style={{ transform: `rotate(${minute * 30}deg)` }} />
          <circle r="4.4" />
        </svg>
      </div>
    </div>
    <output className="hs-time">{shown}</output>
    <div className="hs-turns">
      {(['시', '분'] as const).map((unit, i) => <div key={unit}><button type="button" aria-label={unit + ' 되돌리기'} disabled={busy} onClick={() => turnTo(i as 0 | 1, hands[i]! - 1)}>−</button>
        <b>{unit}</b><button type="button" aria-label={unit + ' 앞으로'} disabled={busy} onClick={() => turnTo(i as 0 | 1, hands[i]! + 1)}>+</button></div>)}
    </div>
    <button type="button" className="primary-button" disabled={busy} onClick={confirm}>{busy ? '맞추는 중…' : '이 시각으로 맞추기'}</button>
  </>;
}
