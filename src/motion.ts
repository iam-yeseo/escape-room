// Motion tokens and helpers. Everything animates transform (scale / translate /
// rotate) or opacity through the Web Animations API, so it composes with layout
// transforms. With reduced motion, movement is dropped and only fades of 200ms
// or less remain; particles are skipped.

const reducedQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
const hasLinear =
  typeof CSS !== "undefined" && CSS.supports?.("transition-timing-function", "linear(0, 1)");

export const dur = {
  press: 120,
  xs: 150,
  s: 200,
  m: 260,
  l: 300,
  spring: 420,
  reveal: 520,
  celebrate: 1200,
} as const;
export const ease = {
  out: "cubic-bezier(.22,1,.36,1)",
  inOut: "cubic-bezier(.65,0,.35,1)",
  spring: hasLinear
    ? "linear(0, 0.157 4.3%, 0.522 10.3%, 0.82 16.5%, 1.004 23%, 1.083 28.7%, 1.094 33%, 1.071 38.3%, 1.004 50.6%, 0.988 58.5%, 0.994 71.4%, 1)"
    : "cubic-bezier(.34,1.4,.64,1)",
  linear: "linear",
} as const;
export type Ease = keyof typeof ease;
const colors = ["#FF8E7A", "#FFD866", "#8FD9C0", "#B9A3F0", "#8CC8F2", "#FFB9A6"];

export const reduced = () => !!reducedQuery?.matches;

type Frame = Keyframe & { scale?: string; translate?: string; rotate?: string };
interface Opts {
  dur?: number;
  ease?: Ease | string;
  delay?: number;
  fill?: FillMode;
  iter?: number;
}
export function anim(el: Element | null | undefined, frames: Frame[], o: Opts = {}) {
  if (!el || !("animate" in el)) return null;
  const options: KeyframeAnimationOptions = {
    duration: o.dur ?? dur.m,
    easing: ease[o.ease as Ease] ?? o.ease ?? ease.out,
    delay: o.delay ?? 0,
    fill: o.fill ?? "both",
    iterations: o.iter ?? 1,
  };
  if (reduced()) {
    if (!frames.some((f) => "opacity" in f)) return null;
    return el.animate(
      frames.map((f) => ({ opacity: f.opacity ?? 1 })),
      { ...options, duration: Math.min(Number(options.duration), 200), easing: "linear" },
    );
  }
  return el.animate(frames, options);
}

const rise = (el: Element | null | undefined, o: Opts = {}) =>
  anim(el, [{ translate: "0 20px", opacity: 0 }, { translate: "0 0", opacity: 1 }], {
    dur: 380,
    ease: "out",
    ...o,
  });
/** A page's parts come up one after another while its picture settles into the frame. */
export const arrive = (parts: Iterable<Element>, picture?: Element | null, from = 0) => [
  anim(picture, [{ scale: "1.16" }, { scale: "1" }], { dur: 900, delay: from, fill: "backwards" }),
  ...[...parts].map((part, i) => rise(part, { delay: from + 60 + i * 45, fill: "backwards" })),
];

// Effects layer: a fixed overlay over the page for the touch effect.
let layerEl: HTMLDivElement | null = null;
function fxLayer() {
  if (layerEl?.isConnected) return layerEl;
  layerEl = document.createElement("div");
  layerEl.className = "fx-layer";
  layerEl.setAttribute("aria-hidden", "true");
  document.body.appendChild(layerEl);
  return layerEl;
}

/** Global press feedback for buttons and [data-press] elements. */
export function installPressFeedback() {
  const selector = "button,[data-press]";
  document.addEventListener(
    "pointerdown",
    (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(selector);
      if (!el || (el as HTMLButtonElement).disabled || el.closest("[data-nopress]")) return;
      const scale = el.offsetWidth > 220 ? 0.975 : 0.96;
      const shadow = getComputedStyle(el).boxShadow;
      const pressed: Keyframe = { scale: String(scale) };
      if (shadow && shadow !== "none") pressed.boxShadow = "0 2px 8px rgba(120,90,60,.10)";
      const down = reduced()
        ? el.animate([{ opacity: 1 }, { opacity: 0.82 }], { duration: 80, fill: "forwards" })
        : el.animate([{ scale: "1" }, pressed], { duration: dur.press, easing: ease.out, fill: "forwards" });
      const up = () => {
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (reduced()) el.animate([{ opacity: 0.82 }, { opacity: 1 }], { duration: 120 });
        else el.animate([pressed, { scale: "1" }], { duration: dur.spring, easing: ease.spring });
        down.cancel();
      };
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    },
    true,
  );
}

let touchEffectInstalled = false;
/** Small pointer feedback that leaves input, drawing, and scrolling untouched. */
export function installTouchEffect() {
  if (touchEffectInstalled) return;
  touchEffectInstalled = true;
  const excluded = "input,textarea,select,canvas,[contenteditable],[data-notouchfx]";
  const active = new Map<HTMLDivElement, { pointerId: number; remove: () => void }>();
  let lastAt = -Infinity;

  document.addEventListener("pointerdown", event => {
    if (reduced() || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    const path = event.composedPath();
    if (path.some(node => node instanceof Element && node.closest(excluded))) return;
    const now = performance.now();
    if (now - lastAt < 60) return;
    lastAt = now;
    if (active.size >= 8) active.values().next().value?.remove();

    const layer = fxLayer();
    const bounds = layer.getBoundingClientRect();
    const group = document.createElement("div");
    group.className = "fx-touch-effect";
    group.style.left = `${event.clientX - bounds.left - 22}px`;
    group.style.top = `${event.clientY - bounds.top - 22}px`;
    const ring = document.createElement("span");
    ring.className = "fx-touch-ring";
    group.appendChild(ring);
    layer.appendChild(group);
    // A body overlay paints below native dialogs. Promote only this decorative
    // group, without moving the shared FX layer or changing dialog focus.
    if ("showPopover" in group && path.some(node => node instanceof HTMLDialogElement && node.matches(":modal"))) {
      group.setAttribute("popover", "manual");
      try {
        group.showPopover();
        group.style.left = `${event.clientX - 22}px`;
        group.style.top = `${event.clientY - 22}px`;
      } catch {
        group.removeAttribute("popover");
      }
    }

    const animations: Animation[] = [];
    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      window.clearTimeout(expiry);
      active.delete(group);
      group.remove();
      animations.forEach(animation => animation.cancel());
    };
    // The deadline also removes paused animations if their finish event never fires.
    const expiry = window.setTimeout(remove, 400);
    active.set(group, { pointerId: event.pointerId, remove });
    try {
      const options: KeyframeAnimationOptions = { duration: 360, easing: ease.out, fill: "both" };
      const play = (element: Element, frames: Keyframe[]) => {
        const animation = element.animate(frames, options);
        animations.push(animation);
        void animation.finished.then(remove, remove);
      };
      play(ring, [
        { transform: "scale(.2)", opacity: .7 },
        { transform: "scale(.7)", opacity: .45, offset: .5 },
        { transform: "scale(1)", opacity: 0 },
      ]);
      for (let i = 0; i < 4; i++) {
        const particle = document.createElement("span");
        particle.className = "fx-touch-dot";
        particle.style.background = colors[i];
        group.appendChild(particle);
        const angle = i * Math.PI / 2 - Math.PI / 4;
        // 18px travel + the 3px dot radius stays inside the 44px group.
        const x = Math.cos(angle) * 18;
        const y = Math.sin(angle) * 18;
        play(particle, [
          { transform: "translate(0, 0) scale(.5)", opacity: .8 },
          { transform: `translate(${x * .7}px, ${y * .7}px) scale(1)`, opacity: .8, offset: .5 },
          { transform: `translate(${x}px, ${y}px) scale(.6)`, opacity: 0 },
        ]);
      }
    } catch {
      remove();
    }
  }, { capture: true, passive: true });
  document.addEventListener("pointercancel", event => {
    for (const effect of active.values()) if (effect.pointerId === event.pointerId) effect.remove();
  }, { capture: true, passive: true });
  reducedQuery?.addEventListener("change", () => {
    if (reduced()) for (const effect of active.values()) effect.remove();
  });
}

