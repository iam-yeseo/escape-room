import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Guest, Line, Speaker } from '../../../shared/case';
import type { Sound } from '../audio';
import { art } from '../pictures';
import { faceArt } from './level';

export interface Choice { label: string; act: () => void; heard?: boolean; icon?: string; quiet?: boolean }
/** With `menu`, the choices are that friend's questions. */
export interface Script { lines: Line[]; choices?: Choice[]; menu?: Guest; done?: () => void; skip?: () => void; /** The button of a line with `hold` was pressed. */ slip?: (at: number) => void }
const TICK_MS = 26, HOLD_MS = 3_200;
/** Pictures that show a whole scene, not one thing. */
const wide = new Set(Object.entries({
  c1: 'open butler flee cellar cover', c2: 'open lunch doll truck cover', c3: 'open weigh cheeks sell below visit empty hole cover',
  c4: 'open round eighth queue photo three sign bus', c5: 'open witness sleep box memory hug news toast', c6: 'open answer penguin relay hold ask done down',
  c7: 'open push umbrella refuse overlay watch spare read', c8: 'open pitch turn radar beam visit win up', c9: 'open sign argue lunch past staff sit four',
  c10: 'open guests block party deliver read soup boxes cover',
}).flatMap(([series, list]) => list.split(' ').map(name => `${series}-${name}`)));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One speech at a time, then whatever can be said back. The whole line is always in the page,
 * and only its colour waits, so a screen reader and the layout never see half a sentence. */
export function Talk({ script, series, names, who, busy, play, size }: {
  script: Script; /** The first part of picture names, unless a line gives it. */ series: string; names: (text: string) => string; who: (id: Speaker) => string; busy: boolean;
  play: (sound: Sound) => void; size: (height: number) => void;
}) {
  const { lines, choices, done, skip, slip } = script;
  // Kept together with what they count, so a new script or line starts from zero at once.
  const [page, turn] = useState({ lines, at: 0 }), [ink, write] = useState<{ line: Line | null; n: number }>({ line: null, n: 0 });
  const at = page.lines === lines ? page.at : 0;
  const typing = useRef(0); // The timer putting out the letters.
  const box = useRef<HTMLElement>(null), next = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null);
  const line = lines[at]!, text = names(line.text), typed = ink.line === line ? ink.n : 0, full = typed >= text.length;
  const type = (n: number) => write({ line, n });
  const held = full && !!line.hold, [ready, arm] = useState<Line | null>(null);
  const last = at >= lines.length - 1, asking = last && full && !!choices?.length;
  const sound = useRef(play);
  sound.current = play;
  useEffect(() => {
    if (line.sound) sound.current(line.sound);
    if (calm()) { type(text.length); return; }
    type(0);
    let n = 0;
    const timer = typing.current = window.setInterval(() => {
      n += 1; type(n);
      if (n % 3 === 1 && line.who) sound.current('blip');
      if (n >= text.length) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [line, text]);
  // Doing nothing is the answer: the line passes by itself. The button wakes late, so a hurried tap is not a slip.
  useEffect(() => {
    if (!held || busy) return;
    const wake = setTimeout(() => arm(line), 450), pass = setTimeout(forward, HOLD_MS);
    return () => { clearTimeout(wake); clearTimeout(pass); };
  }, [held, busy, line]);
  useEffect(() => {
    if (busy || held) return;
    if (asking) list.current?.querySelector('button')?.focus({ preventScroll: true });
    else next.current?.focus({ preventScroll: true });
  }, [asking, busy, held, line]);
  useLayoutEffect(() => {
    const el = box.current!, report = () => size(el.offsetHeight);
    const observer = new ResizeObserver(report);
    observer.observe(el); report();
    return () => { observer.disconnect(); size(0); };
  }, []);
  function forward() {
    if (busy) return;
    // Stopped first: its next letter would take the line back to where it was.
    if (!full) { clearInterval(typing.current); type(text.length); return; }
    if (!last) { turn({ lines, at: at + 1 }); return; }
    if (!choices?.length) done?.();
  }
  const speaker = line.who, face = speaker && speaker !== 'moru' ? faceArt(speaker, line.face ?? 0) : null;
  const shot = line.pic && (/^c\d+-/.test(line.pic) ? line.pic : series + line.pic);
  return <div className={'hs-talk' + (line.pic ? ' seen' : '')} onClick={e => { if (!asking && !held && !(e.target as Element).closest('button')) forward(); }}>
    {line.pic && <figure className={'hs-shot' + (wide.has(shot!) ? ' wide' : '')} key={line.pic}>
      <img src={art(shot!)} alt="" /></figure>}
    <section className="hs-box" ref={box} role="dialog" aria-label="대화">
      <div className="hs-card" />
      {!line.pic && speaker && <div className={'hs-face ' + speaker} key={speaker}><img src={art(face ?? 'courier0')} alt="" /></div>}
      {(speaker || line.name) && <b className={'hs-name ' + (speaker ?? 'thing')}>{speaker ? who(speaker) : names(line.name!)}</b>}
      <p className={'hs-line' + (speaker ? '' : ' told')} aria-live="polite">
        {text.slice(0, typed)}<span className="hs-wait">{text.slice(typed)}</span></p>
      {asking ? <div className="hs-choices" ref={list}>{choices!.map(c => <button type="button" key={c.label} disabled={busy}
        className={(c.heard ? 'heard' : '') + (c.quiet ? ' quiet' : '')} onClick={c.act}>
        {c.icon && <img src={art(c.icon)} alt="" />}{names(c.label)}</button>)}</div>
        : held ? <div className="hs-foot hs-still"><i key={text} style={{ animationDuration: HOLD_MS + 'ms' }} /><small>가만히 있는 중…</small>
          <button type="button" className="hs-next" tabIndex={-1} disabled={busy} onClick={() => { if (ready === line) slip?.(at); }}>{line.hold!.label}</button></div>
        : <div className="hs-foot">
          {skip && <button type="button" className="eg-link" disabled={busy} onClick={skip}>이야기 건너뛰기</button>}
          <button type="button" className="hs-next" ref={next} disabled={busy} onClick={forward}>{busy ? '…' : last && !choices?.length ? '닫기' : '다음'}</button>
        </div>}
    </section>
  </div>;
}
