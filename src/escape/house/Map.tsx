import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from 'react';
import { withName, type Guest } from '../../../shared/case';
import { art, type Scene } from '../pictures';
import type { Chief } from './chief';
import { Courier, type Facing, type Pose } from './Courier';
import { faceArt, mapArt, type Level, type Place, type Prop } from './level';
import { ground, inside, type Ground, type Point } from './walk';

export interface Person { id: Guest; at: Point; face: 0 | 1 | 2; label: string }
export type Mark = 'new' | 'seen' | 'ready';
/** What the rest of the game may ask of the map. */
export interface Walk { at: () => Point; put: (to: Point) => void }
/** Darkness, painted over the whole floor on a small canvas. Returns whether a lamp is still fading. */
export interface Night { paint: (on: CanvasRenderingContext2D, hero: Point, dt: number) => boolean; labels: string[] }

const WALK = 205, NEAR = 66, NIGHT = 1 / 6;
const keys: Record<string, Point> = {
  KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);
export const px = (n: number) => `calc(var(--k) * ${n}px)`;
const facing = (dx: number, dy: number): Facing => Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up';

/** Furniture drawn again over whoever stands behind it. Only its own small area becomes a layer. */
const cutouts = ({ front, floor: { size: [W, H] } }: Level) => front.map(([foot, outline]) => {
  const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
  return { foot, style: {
    left: px(x), top: px(y), width: px(Math.max(...xs) - x), height: px(Math.max(...ys) - y),
    backgroundSize: `${px(W)} ${px(H)}`, backgroundPosition: `${px(-x)} ${px(-y)}`,
    clipPath: `polygon(${outline.map(p => `${px(p[0] - x)} ${px(p[1] - y)}`).join(',')})`,
  } as CSSProperties };
});

const Floor = memo(function Floor({ picture }: { picture: string }) {
  return <img className="hs-floor" src={art(picture)} alt="" draggable={false} />;
});

/** Small things left lying about, over the painting: the icon, the middle of its foot, and how wide it is. */
export type Bit = [icon: string, x: number, y: number, wide: number];
export const Bits = ({ list }: { list: (Bit | false)[] }) => <>{list.filter(b => !!b).map(([icon, x, y, wide]) =>
  <img key={icon + x + y} className="hs-bit" src={art(icon)} alt="" style={{ left: px(x), top: px(y), width: px(wide) }} />)}</>;

const nothing: Prop[] = [];
export function HouseMap({ id, level, scene, people, props = nothing, solid = true, mark, lit = {}, dawn = false, chief, night, blocked, lift, focus, names, walk, step, heels, enter, visit, caught, lost, children }: {
  id: string; level: Level; scene: Scene; people: Person[]; props?: Prop[]; /** Whether the friends are in the way. */ solid?: boolean;
  mark: (place: Place) => Mark; lit?: Partial<Record<string, boolean>>; dawn?: boolean;
  /** Goi, while he is about. */ chief: Chief | null; night?: Night;
  blocked: boolean; lift: number; /** What to look at instead of the walker. */ focus?: Point | null; names: (text: string) => string; walk: Ref<Walk>;
  step: () => void; heels: (volume: number) => void; enter: (room: string) => void; visit: (place: Place) => void; caught: () => void;
  /** There is no way to where a finger pointed. */ lost?: () => void;
  children?: ReactNode;
}) {
  const { floor, rooms, places, dark, start, returned, tall } = level, [W, H] = floor.size;
  const pieces = useMemo(() => cutouts(level), [level]);
  const roomAt = (x: number, y: number) => rooms.find(r => inside(x, y - 14, r.at))?.id ?? level.hall;
  const view = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), hero = useRef<HTMLDivElement>(null);
  const goi = useRef<HTMLDivElement>(null), murmur = useRef<HTMLSpanElement>(null), veil = useRef<HTMLCanvasElement>(null), fear = useRef<HTMLDivElement>(null), tap = useRef<HTMLDivElement>(null), pad = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null);
  const turn = useRef<(pose: Pose) => void>(null);
  const [near, setNear] = useState<Place | null>(null);
  const [room, setRoom] = useState(() => roomAt(...start));
  const stick = useRef<Point>([0, 0]), finger = useRef<number | null>(null);
  // Read by the frame loop, so a new dialogue or a new save never restarts it.
  const now = useRef({ blocked, lift, focus, chief, night, people, props, solid, pieces, places, step, heels, enter, visit, caught, lost });
  now.current = { blocked, lift, focus, chief, night, people, props, solid, pieces, places, step, heels, enter, visit, caught, lost };
  const engine = useRef<{ wake: () => void; go: (to: Point, place?: Place) => void; put: (to: Point) => void; at: () => Point; world: (x: number, y: number) => Point; land: (g: Ground) => void; meet: () => void } | null>(null);
  useImperativeHandle(walk, () => ({ at: () => engine.current?.at() ?? start, put: to => engine.current?.put(to) }), []);
  function letGo() { finger.current = null; stick.current = [0, 0]; if (knob.current) knob.current.style.transform = ''; }
  const settled = people.map(p => p.at.join()).join(' ');

  useLayoutEffect(() => {
    let land: Ground = ground(floor, solid ? people.map(p => p.at) : []);
    let x = start[0], y = start[1];
    try {
      const saved = JSON.parse(sessionStorage.getItem('escape.house') ?? 'null');
      if (saved?.id === id && land.free(saved.x, saved.y)) [x, y] = [saved.x, saved.y];
    } catch { /* begin at the entrance */ }
    // A save opened while the chief is about must not begin in his arms.
    now.current.chief?.reset();
    const met = now.current.chief?.at;
    if (met && Math.hypot(x - met[0], y - met[1]) < 120) [x, y] = returned;
    const pressed = new Set<string>();
    const cam = { x: 0, y: 0 };
    let k = 1, w = 0, h = 0, pads = [0, 0], placed = false;
    let path: Point[] = [], goal: Place | undefined, stuck = 0;
    let request = 0, last = 0, walked = 0, pose: Pose = { direction: 'down', frame: 0 };
    let beside: Place | null = null, here = '', dread = -1, says = '', fading = false;
    const gloom = veil.current?.getContext('2d') ?? null;
    gloom?.setTransform(NIGHT, 0, 0, NIGHT, 0, 0);
    const depth = (foot: number) => 2 * [...now.current.pieces.map(p => p.foot), ...now.current.people.map(p => p.at[1]), ...now.current.props.map(p => p.foot)].filter(d => d <= foot).length + 1;

    const stand = (frame: number, direction = pose.direction) => {
      if (frame !== pose.frame || direction !== pose.direction) turn.current?.(pose = { direction, frame });
    };
    function drawHero() {
      const el = hero.current!;
      el.style.transform = `translate3d(${x * k}px,${y * k}px,0)`;
      el.style.zIndex = String(depth(y));
      let best = NEAR, closest: Place | null = null;
      for (const p of now.current.places) {
        const person = p.who && now.current.people.find(who => who.id === p.who);
        const d = person ? Math.min(Math.hypot(person.at[0] - x, person.at[1] - y), !now.current.solid ? Infinity : Math.hypot(p.stand[0] - x, p.stand[1] - y))
          : Math.min(Math.hypot(p.stand[0] - x, p.stand[1] - y), p.also ? Math.hypot(p.also[0] - x, p.also[1] - y) : Infinity);
        if (d < best) { best = d; closest = p; }
      }
      if (closest !== beside) setNear(beside = closest);
      const r = roomAt(x, y);
      if (r !== here) { setRoom(here = r); now.current.enter(r); }
    }
    /** Returns whether the camera is still on its way. */
    function drawCamera(dt: number) {
      const vw = w / k, vh = h / k, side = 24, [fx, fy] = now.current.focus ?? [x, y];
      const tx = vw >= W + side * 2 ? (W - vw) / 2 : clamp(fx - vw / 2, -side, W + side - vw);
      const top = -pads[0]! / k, bottom = H + (pads[1]! + now.current.lift) / k;
      const ty = vh >= bottom - top ? (top + bottom - vh) / 2 : clamp(fy - 36 - vh * .47 + now.current.lift / k * (h > w ? .5 : .3), top, bottom - vh);
      const pull = placed ? 1 - Math.pow(.86, dt / 16) : 1;
      placed = true;
      cam.x += (tx - cam.x) * pull; cam.y += (ty - cam.y) * pull;
      const far = Math.abs(tx - cam.x) + Math.abs(ty - cam.y) > .4;
      if (!far) { cam.x = tx; cam.y = ty; }
      world.current!.style.transform = `translate3d(${-cam.x * k}px,${-cam.y * k}px,0)`;
      return far;
    }
    function drawGoi(moving: boolean, dx = 0) {
      const el = goi.current, chief = now.current.chief;
      if (!el || !chief) return;
      const sway = moving ? Math.sin(performance.now() / 150) : 0;
      el.style.transform = `translate3d(${chief.at[0] * k}px,${chief.at[1] * k}px,0) rotate(${sway * 2.4}deg)`;
      el.style.zIndex = String(depth(chief.at[1]));
      if (dx) el.classList.toggle('left', dx < 0);
      if (says !== chief.says) murmur.current!.textContent = says = chief.says;
      if (dread !== chief.dread) fear.current!.style.opacity = String(dread = chief.dread);
    }
    function drawNight(dt: number) { fading = !!gloom && !!now.current.night?.paint(gloom, [x, y], dt); }
    function slide(dx: number, dy: number) {
      const fx = x, fy = y;
      if (land.free(x + dx, y + dy)) { x += dx; y += dy; }
      else if (land.free(x + dx, y)) x += dx;
      else if (land.free(x, y + dy)) y += dy;
      return Math.hypot(x - fx, y - fy);
    }
    function follow(chief: Chief, dt: number) {
      const { moving, dx, heels, caught } = chief.step(dt, [x, y], land);
      if (heels) now.current.heels(heels);
      drawGoi(moving, dx);
      if (caught) { path = []; goal = undefined; now.current.caught(); }
    }
    function frame(t: number) {
      request = 0;
      const dt = last ? Math.min(t - last, 48) : 16; last = t;
      const { blocked, chief } = now.current;
      let dx = 0, dy = 0, busy = false;
      if (!blocked) {
        for (const code of pressed) { dx += keys[code]![0]; dy += keys[code]![1]; }
        dx += stick.current[0]; dy += stick.current[1];
        let arrive = false;
        const reach = WALK * dt / 1000, push = Math.hypot(dx, dy);
        if (push >= .12) {
          path = []; goal = undefined;
          const scale = reach / Math.max(push, 1); dx *= scale; dy *= scale;
        } else {
          dx = dy = 0;
          while (path.length) {
            const d = Math.hypot(path[0]![0] - x, path[0]![1] - y);
            if (d > reach) { dx = (path[0]![0] - x) / d * reach; dy = (path[0]![1] - y) / d * reach; break; }
            const [tx, ty] = path.shift()!;
            if (land.free(tx, ty)) { x = tx; y = ty; }
            arrive = !path.length;
          }
        }
        if (dx || dy) {
          const moved = slide(dx, dy), stride = Math.floor(walked / 34);
          walked += moved;
          if (stride !== Math.floor(walked / 34)) now.current.step();
          stuck = path.length && moved < reach * .2 ? stuck + 1 : 0;
          if (stuck > 12) { path = []; goal = undefined; stuck = 0; }
          stand(moved > .05 ? [1, 0, 2, 0][Math.floor(walked / 17) % 4]! : 0, facing(dx, dy));
          drawHero(); busy = true;
        } else stand(0);
        if (chief) { follow(chief, dt); busy = true; }
        if (arrive) {
          drawHero();
          const to = goal; goal = undefined;
          if (to) greet(to);
        }
        busy ||= path.length > 0 || pressed.size > 0 || finger.current !== null;
      } else stand(0);
      const drifting = drawCamera(dt);
      drawNight(dt);
      if (busy || drifting || fading) request ||= requestAnimationFrame(frame); else { last = 0; save(); }
    }
    function greet(place: Place) {
      const person = place.who && now.current.people.find(p => p.id === place.who);
      const [tx, ty] = person ? person.at : place.mark;
      stand(0, facing(tx - x, ty - y));
      now.current.visit(place);
    }
    /** The chief starts from the door again, after a polite pause. */
    function back() {
      now.current.chief?.reset();
      if (!now.current.chief) fear.current!.style.opacity = '0';
      dread = -1; says = '…'; drawGoi(false); drawHero();
    }
    const wake = () => { request ||= requestAnimationFrame(frame); };
    const save = () => { try { sessionStorage.setItem('escape.house', JSON.stringify({ id, x, y })); } catch { /* optional */ } };
    function halt() { pressed.clear(); letGo(); path = []; save(); wake(); }
    function resize() {
      const box = view.current!; w = box.clientWidth; h = box.clientHeight;
      k = Math.max(.86, Math.min(1.3, w / 760), Math.min(2, Math.max(w / W, h / H)));
      const touch = matchMedia('(any-pointer: coarse)').matches;
      pads = [92, touch && h > w ? 176 : 84];
      box.style.setProperty('--k', String(k)); placed = false;
      drawHero(); drawGoi(false); drawCamera(16); drawNight(16);
    }
    engine.current = {
      wake, at: () => [x, y],
      land: g => { land = g; [x, y] = land.near([x, y]); drawHero(); },
      world: (cx, cy) => { const r = view.current!.getBoundingClientRect(); return [(cx - r.left) / k + cam.x, (cy - r.top) / k + cam.y]; },
      put: to => { [x, y] = to; path = []; goal = undefined; stand(0, 'down'); back(); save(); wake(); },
      meet: back,
      go(to, place) {
        const person = place?.who && now.current.people.find(p => p.id === place.who);
        if (place && (beside?.id === place.id || person && Math.hypot(person.at[0] - x, person.at[1] - y) < NEAR)) { path = []; greet(place); return; }
        if (person && !now.current.solid) to = [person.at[0] - 34, person.at[1]];
        path = land.route([x, y], to); goal = place; stuck = 0;
        if (place?.also) {
          // Whichever side can really be reached, and the nearer one if both can.
          const far = (way: Point[], end: Point) => { const last = way[way.length - 1]; return !last || Math.hypot(last[0] - end[0], last[1] - end[1]) > 8 ? Infinity : way.reduce((sum, p, i) => { const from = i ? way[i - 1]! : [x, y]; return sum + Math.hypot(p[0] - from[0]!, p[1] - from[1]!); }, 0); };
          const other = land.route([x, y], place.also), here = far(path, to), there = far(other, place.also);
          if (there < here) path = other; else if (here === Infinity) path = [];
        }
        if (!path.length) now.current.lost?.();
        const end = path[path.length - 1];
        if (!place && end) {
          const ring = tap.current!;
          ring.style.left = end[0] * k + 'px'; ring.style.top = end[1] * k + 'px';
          ring.classList.remove('on'); void ring.offsetWidth; ring.classList.add('on');
        }
        wake();
      },
    };
    const down = (e: KeyboardEvent) => {
      const free = document.activeElement === document.body || !document.activeElement;
      if (['KeyE', 'Space', 'Enter'].includes(e.code) && free && beside && !now.current.blocked && !e.repeat) { e.preventDefault(); path = []; greet(beside); return; }
      if (now.current.blocked || !keys[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); pressed.add(e.code); wake();
    };
    const up = (e: KeyboardEvent) => { pressed.delete(e.code); };
    // Phones do not always tell the joystick that its finger has gone, for one when a talk opens over it and hides it.
    // So whenever any finger comes or goes, look whether one of them is still the joystick's.
    const count = (e: TouchEvent) => { if (finger.current !== null && ![...e.touches].some(t => pad.current?.contains(t.target as Node))) letGo(); };
    const lifted = (e: globalThis.PointerEvent) => { if (e.pointerId === finger.current) letGo(); };
    const observer = new ResizeObserver(resize);
    observer.observe(view.current!); resize();
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    window.addEventListener('blur', halt); window.addEventListener('pagehide', halt); document.addEventListener('visibilitychange', halt);
    for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) window.addEventListener(type, count, { capture: true, passive: true });
    for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, lifted, true);
    return () => {
      cancelAnimationFrame(request); observer.disconnect(); save(); engine.current = null;
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('blur', halt); window.removeEventListener('pagehide', halt); document.removeEventListener('visibilitychange', halt);
      for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) window.removeEventListener(type, count, true);
      for (const type of ['pointerup', 'pointercancel'] as const) window.removeEventListener(type, lifted, true);
    };
  }, [id]);
  useEffect(() => { engine.current?.land(ground(floor, solid ? people.map(p => p.at) : [])); engine.current?.wake(); }, [settled, solid, level]);
  useEffect(() => { engine.current?.meet(); engine.current?.wake(); }, [chief]);
  useLayoutEffect(() => { if (blocked) letGo(); }, [blocked]);
  useEffect(() => { engine.current?.wake(); }, [blocked, lift, focus?.join(), scene.ready, night]);

  function moveStick(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== finger.current) return;
    const box = e.currentTarget.getBoundingClientRect(), max = box.width * .31;
    const dx = e.clientX - box.left - box.width / 2, dy = e.clientY - box.top - box.height / 2, far = Math.max(max, Math.hypot(dx, dy));
    stick.current = [dx / far, dy / far];
    knob.current!.style.transform = `translate(${dx / far * max}px,${dy / far * max}px)`;
    engine.current?.wake();
  }
  const feet = [...pieces.map(p => p.foot), ...people.map(p => p.at[1]), ...props.map(p => p.foot)];
  const layer = (foot: number) => 2 * feet.filter(f => f < foot).length + 2;
  const unlit = (r: string) => !!dark[r] && !lit[r] && room !== r;
  const act = (place: Place) => { if (!blocked) engine.current?.go(place.stand, place); };
  return <>
    <div className={'hs-view' + (dawn ? ' dawn' : '')} ref={view} onClick={e => {
      if (blocked || (e.target as Element).closest('button')) return;
      engine.current?.go(engine.current.world(e.clientX, e.clientY));
    }}>
      <div className="hs-world" ref={world} style={{ width: px(W), height: px(H) }}>
        <Floor picture={mapArt(level)} />
        <div className="hs-edge" />
        {children}
        <div className="hs-tap" ref={tap} />
        {pieces.map((p, i) => <div key={i} className="hs-front" style={{ ...p.style, backgroundImage: `url("${art(mapArt(level))}")`, zIndex: layer(p.foot) }} />)}
        {props.map(p => <img key={p.id} className={'hs-prop ' + (p.look ?? '')} src={art(p.art)} alt="" draggable={false} style={{ left: px(p.x), top: px(p.foot - p.tall), width: px(p.wide), height: px(p.tall), zIndex: layer(p.foot) }} />)}
        {people.map(p => <div key={p.id} className={'hs-person ' + (p.id === 'goi' ? 'calm' : p.id)} style={{ left: px(p.at[0]), top: px(p.at[1]), height: px(tall[p.id]!), zIndex: layer(p.at[1]) }}>
          <img src={art(faceArt(p.id, p.face))} alt="" /></div>)}
        {chief && <div ref={goi} className="hs-person goi" style={{ height: px(tall.goi!), marginTop: px(-tall.goi!) }}><img src={art('c1-goi2')} alt="고이 실장" /><span ref={murmur} className="hs-murmur" /></div>}
        <Courier hero={hero} turn={turn} />
        {night && <canvas ref={veil} className="hs-night" width={W * NIGHT} height={H * NIGHT} />}
        {night?.labels.filter(r => r !== room).map(r => { const { name, pin } = rooms.find(room => room.id === r)!;
          return <span key={r} className="hs-sign" style={{ left: px(pin[0]), top: px(pin[1]) }}>{name}</span>; })}
        {Object.keys(dark).map(r => {
          const [x1, y1, x2, y2] = dark[r]!, info = rooms.find(room => room.id === r)!;
          return <div key={r} className={'hs-dark' + (unlit(r) ? '' : ' lit')} style={{ left: px(x1), top: px(y1), width: px(x2 - x1), height: px(y2 - y1) }}>
            <span>{info.name}</span></div>;
        })}
        {places.map(p => {
          const person = p.who && people.find(who => who.id === p.who), state = mark(p);
          const [mx, my] = person ? [person.at[0], person.at[1] - tall[person.id]! - 14] : p.mark;
          return <button key={p.id} type="button" tabIndex={-1} aria-label={names(p.name)} disabled={blocked}
            className={`hs-mark ${state}${p === near ? ' near' : ''}${p.who || p.sign ? ' talk' : ''}${p.sign ? ' sign' : ''}`} hidden={unlit(p.room) && !person}
            style={{ left: px(mx), top: px(my) }} onClick={() => act(p)}><span>{p.sign ? <i>{p.sign}</i> : p === near && !p.who ? <img src={art('look')} alt="" /> : p.who ? <i>…</i> : null}</span></button>;
        })}
      </div>
      <div className="hs-shade" /><div className="hs-fear" ref={fear} />
      {!scene.ready && <div className="eg-loading" role={scene.failed ? 'alert' : 'status'}>
        {scene.failed ? <>그림을 받지 못했어요.<br />연결을 확인하고 다시 시도해 주세요.
          <button className="secondary-button" onClick={scene.retry}>다시 시도</button></> : level.waiting}
      </div>}
    </div>
    <div className="hs-controls" hidden={blocked}>
      <div className="eg-stick" ref={pad} role="group" aria-label="이동 조이스틱" onPointerDown={e => {
        // The first finger on the screen always gets the joystick: whoever had it before must be gone.
        if (blocked || finger.current !== null && !e.isPrimary) return;
        finger.current = e.pointerId;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The finger has gone already. */ }
        moveStick(e);
      }} onPointerMove={moveStick} onLostPointerCapture={e => { if (e.pointerId === finger.current) letGo(); }}><div ref={knob} /></div>
      <div className="eg-key-help"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 또는 바닥 누르기</div>
      <button type="button" className="eg-near" disabled={!near || blocked} onClick={() => near && act(near)}>
        <img src={art(near?.who ? 'c1-i-letter' : 'look')} alt="" hidden={!!near?.who || !!near?.sign} />{near ? near.who ? withName(people.find(p => p.id === near.who)?.label ?? names(near.name)) + ' 이야기하기' : near.name + (near.sign ? '' : ' 살펴보기') : '가까이 가면 살펴볼 수 있어'}
      </button>
    </div>
  </>;
}
