import { form } from '../../../shared/case';
import type { Sound } from '../audio';
import { art } from '../pictures';
import { lamps, level, shell, type Lamp } from './ep02';
import type { Night } from './Map';
import { SIGHT, type Watchman } from './chief';
import type { Point } from './walk';

const [W, H] = level.floor.size;
export const roomName = (id: string) => level.rooms.find(r => r.id === id)!.name;
const place = ([x1, y1, x2, y2]: readonly number[]) => ({ left: x1! / W * 100 + '%', top: y1! / H * 100 + '%', width: (x2! - x1!) / W * 100 + '%', height: (y2! - y1!) / H * 100 + '%' });

/** The breaker panel, and the same thing by phone: press a room on the plan to light it. */
export function Lamps({ lights, press, tripped }: { lights: string[]; press: (lamp: Lamp) => void; tripped: boolean }) {
  const newest = lights[lights.length - 1];
  return <>
    <div className="hs-lamps c2-floor"><img src={art('c2-plan')} alt="" />
      {['wreath', 'machine'].map(id => <span key={id} style={place(shell[id]!)}><small>불 없음</small></span>)}
      {lamps.map(id => { const on = lights.includes(id);
        return <button key={id} type="button" aria-pressed={on} aria-label={`${roomName(id)} 불 ${on ? '끄기' : '켜기'}`} className={on ? 'on' : ''} style={place(shell[id]!)} onClick={() => press(id)}>
          <b>{roomName(id)}</b><i>{on ? id === newest ? '켜짐 · 나중' : '켜짐 · 먼저' : '꺼짐'}</i></button>; })}
    </div>
    <p className="hs-status" role="status">{tripped ? '“세 개째는 안 돼. 하나 먼저 꺼.”' : newest ? `고이 실장은 ${roomName(newest)} 쪽으로 가요.` : '불이 다 꺼졌어요. 고이 실장은 그 자리에 서요.'}<small>켜진 불 {lights.length}/2</small></p>
  </>;
}

/** Four blanks. The scale decides whether they are right. */
export function Slip({ written, write, busy, names, play, hand }: {
  written: (number | null)[]; write: (row: number, choice: number) => void; busy: boolean; names: (text: string) => string; play: (sound: Sound) => void; hand: () => void;
}) {
  return <>
    <div className="hs-slip">
      {form.map((row, i) => <fieldset key={row.id}><legend>{row.name}</legend>
        <div>{row.choices.map((choice, c) => <button key={choice} type="button" aria-pressed={written[i] === c} disabled={busy} onClick={() => { write(i, c); play('paper'); }}>{names(choice)}</button>)}</div></fieldset>)}
      <p><span>승인</span><em>오래오</em><small>미리 찍혀 있음</small></p>
    </div>
    <button type="button" className="primary-button" disabled={busy || written.includes(null)} onClick={hand}>{busy ? '저울이 읽는 중…' : '저울에 올리기'}</button>
  </>;
}

const FADE_MS = 420, CANDLE = 180;
/** Darkness over the whole basement: lifted where a lamp is on, and around the candle. */
export function gloom(lights: string[], chief: Watchman): Night {
  const box = (on: CanvasRenderingContext2D, ids: string[]) => { on.beginPath(); for (const id of ids) { const [x1, y1, x2, y2] = shell[id]!; on.rect(x1, y1, x2 - x1, y2 - y1); } };
  return {
    labels: Object.keys(shell).filter(id => !lights.includes(id)),
    paint(on, hero: Point, dt) {
      let fading = false;
      on.globalCompositeOperation = 'copy'; on.fillStyle = '#0c2837d0'; on.fillRect(0, 0, W, H);
      on.globalCompositeOperation = 'destination-out';
      for (const lamp of lamps) {
        const to = lights.includes(lamp) ? 1 : 0, now = glow[lamp] ?? to;
        glow[lamp] = to > now ? Math.min(to, now + dt / FADE_MS) : Math.max(to, now - dt / FADE_MS);
        fading ||= glow[lamp] !== to;
        if (!glow[lamp]) continue;
        on.fillStyle = `rgba(0,0,0,${glow[lamp]})`; box(on, [lamp]); on.fill();
      }
      const candle = on.createRadialGradient(hero[0], hero[1] - 34, 20, hero[0], hero[1] - 34, CANDLE);
      candle.addColorStop(0, '#000000f0'); candle.addColorStop(.55, '#000000b0'); candle.addColorStop(1, '#0000');
      on.fillStyle = candle; box(on, Object.keys(shell)); on.fill();
      on.globalCompositeOperation = 'source-over';
      const warm = on.createRadialGradient(hero[0], hero[1] - 34, 0, hero[0], hero[1] - 34, CANDLE);
      warm.addColorStop(0, '#ffcf7a3d'); warm.addColorStop(1, '#ffcf7a00');
      on.fillStyle = warm; on.fill();
      // What he can see, but only where there is light to see by.
      if (lights.length) {
        const edge = chief.cone(), [x, y] = chief.at, [r, g, b] = chief.hunting ? [255, 122, 92] : [255, 226, 128];
        on.save(); box(on, lights); on.clip();
        const beam = on.createRadialGradient(x, y, 10, x, y, SIGHT);
        beam.addColorStop(0, `rgba(${r},${g},${b},.62)`); beam.addColorStop(1, `rgba(${r},${g},${b},.12)`);
        on.fillStyle = beam; on.beginPath(); edge.forEach((p, i) => i ? on.lineTo(...p) : on.moveTo(...p)); on.closePath(); on.fill();
        on.restore();
      }
      return fading;
    },
  };
}
/** How bright each lamp is right now. Kept outside, so switching one does not restart the others. */
const glow: Partial<Record<Lamp, number>> = {};
