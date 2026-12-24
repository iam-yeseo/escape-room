import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { chapterOf, numberOf, type Episode } from '../../shared/season';
import { anim, arrive, reduced } from '../motion';
import type { Sound } from './audio';
import { Icon } from './Icon';
import { art, loadArt } from './pictures';

/** Each episode is entered by its own door: two that slide apart, two that fold back, or one that is pulled out, rolled up or swung open. */
const doors: Record<Episode, { kind: 'slide' | 'drawer' | 'flaps' | 'shutter' | 'vault'; sound: Sound }> = {
  101: { kind: 'slide', sound: 'door' }, 102: { kind: 'drawer', sound: 'drawer' }, 103: { kind: 'flaps', sound: 'paper' }, 104: { kind: 'shutter', sound: 'reel' },
  105: { kind: 'slide', sound: 'door' },
  106: { kind: 'slide', sound: 'lift' }, 107: { kind: 'vault', sound: 'unlock' },
  108: { kind: 'slide', sound: 'swing' }, 109: { kind: 'flaps', sound: 'door' }, 110: { kind: 'slide', sound: 'door' } };
const single = ['drawer', 'shutter', 'vault'];
/** The last episode goes back in through the first one's door. */
const picture = (episode: Episode) => 'c' + (episode === 110 ? 1 : numberOf(episode)) + '-gate';
/** Fetched behind the front page, like the episode itself. */
export const loadDoor = (episode: Episode) => void loadArt(picture(episode));

const LIGHTS_MS = 400, READ_MS = 760, OPEN_MS = 640, PATIENCE_MS = 6_000;
const sleep = (ms: number) => new Promise<void>(done => setTimeout(done, ms));

/** The front page arrives by itself: the cover settling, and its parts one after another.
 * Turning to another episode changes only the cover and its words. */
export function useArrival(root: RefObject<HTMLElement | null>, how: 'appear' | 'turn') {
  useLayoutEffect(() => {
    const page = root.current;
    if (!page) return;
    const cover = page.querySelector('.eg-cover > img');
    if (how === 'turn') {
      const info = page.querySelectorAll('.eg-cover-info > *');
      const list = [anim(cover, [{ opacity: 0, scale: '1.06' }, { opacity: 1, scale: '1' }], { dur: 420, fill: 'none' }),
        ...[...info].map(e => anim(e, [{ opacity: 0, translate: '14px 0' }, { opacity: 1, translate: '0 0' }], { dur: 300, fill: 'none' }))];
      return () => list.forEach(a => a?.cancel());
    }
    if (reduced()) { const a = anim(page, [{ opacity: 0 }, { opacity: 1 }], { dur: 200, fill: 'none' }); return () => a?.cancel(); }
    const parts = page.querySelectorAll('.eg-season-head, .eg-cover-info > *, .eg-shelf, .eg-shelf + .eg-caption, .eg-front .setting-list');
    const list = arrive(parts, cover);
    return () => list.forEach(a => a?.cancel());
  }, []);
}

/** The way in: the lights go down on whatever was there, the hour and the place are read, and the door opens. */
export function Door({ episode, ready, sound, dark, open, done }: {
  episode: Episode;
  /** The episode's own file. The door stays shut until it is here, or for as long as anyone should wait. */
  ready: () => Promise<unknown>;
  sound: (name: Sound) => void;
  /** Everything is covered: the episode may take the front page's place. */ dark: () => void;
  open: () => void; done: () => void;
}) {
  const root = useRef<HTMLDivElement>(null), hurry = useRef(() => {});
  const { clock, place } = chapterOf(episode), { kind, sound: creak } = doors[episode];
  useEffect(() => {
    const el = root.current!, find = (q: string) => el.querySelector(q), leaves = el.querySelectorAll('.eg-leaf');
    let live = true;
    const hurried = new Promise<void>(go => { hurry.current = go; });
    const pause = (ms: number) => Promise.race([sleep(ms), hurried]);
    const key = (e: KeyboardEvent) => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); hurry.current(); } };
    addEventListener('keydown', key);
    void (async () => {
      const page = el.parentElement!.querySelector('.eg-front'), cover = page?.querySelector('.eg-cover')?.getBoundingClientRect();
      if (page && cover) {
        (page as HTMLElement).style.transformOrigin = `50% ${cover.top + cover.height / 2}px`;
        anim(page, [{ scale: '1' }, { scale: '1.3' }], { dur: LIGHTS_MS + 60, ease: 'cubic-bezier(.5,0,.9,.6)' });
      }
      const veil = anim(find('.eg-veil'), [{ opacity: 0 }, { opacity: 1 }], { dur: LIGHTS_MS, ease: 'inOut' });
      await pause(LIGHTS_MS);
      if (!live) return;
      veil?.finish(); dark();
      const waited = Promise.race([Promise.all([ready().catch(() => {}), Promise.race([loadArt(picture(episode)), sleep(1_500)])]), sleep(PATIENCE_MS)]);
      for (const leaf of leaves) anim(leaf, [{ opacity: 0 }, { opacity: 1 }], { dur: 260 });
      anim(find('.eg-hour'), [{ opacity: 0, translate: '0 16px', scale: '.92' }, { opacity: 1, translate: '0 0', scale: '1' }], { dur: 380, delay: 60, ease: 'spring' });
      await Promise.all([pause(READ_MS), waited]);
      if (!live) return;
      el.classList.add('open'); sound(creak); open();
      anim(find('.eg-veil'), [{ opacity: 0 }, { opacity: 0 }], { dur: 1 });
      anim(find('.eg-hour'), [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '1.12' }], { dur: 220 });
      const ends = [...leaves].map((leaf, i) => {
        const side = i ? 1 : -1, o = { dur: OPEN_MS, ease: 'inOut' };
        if (kind === 'slide') return anim(leaf, [{ translate: '0 0' }, { translate: `${side * 101}% 0` }], o);
        if (kind === 'shutter') return anim(leaf, [{ translate: '0 0' }, { translate: '0 2%', offset: .16 }, { translate: '0 -101%' }], o);
        if (kind === 'vault') return anim(leaf, [{ transform: 'perspective(1700px) rotateY(0deg)' }, { transform: 'perspective(1700px) rotateY(-7deg)', offset: .34 }, { transform: 'perspective(1700px) rotateY(-103deg)' }], { ...o, dur: OPEN_MS + 160 });
        if (kind === 'drawer') return anim(leaf, [{ translate: '0 0', scale: '1' }, { translate: '0 0', scale: '1.08', offset: .3 }, { translate: '0 112%', scale: '1.2' }], o);
        return anim(leaf, [{ transform: 'perspective(1500px) rotateY(0deg)' }, { transform: `perspective(1500px) rotateY(${side * 9}deg)`, offset: .28 }, { transform: `perspective(1500px) rotateY(${side * 104}deg)` }], o);
      });
      await Promise.all(ends.map(a => a?.finished.catch(() => {})));
      if (live) done();
    })();
    return () => { live = false; removeEventListener('keydown', key); };
  }, []);
  const src = art(picture(episode));
  return <div ref={root} className={'eg-door ' + kind} data-episode={numberOf(episode)} onPointerDown={() => hurry.current()}>
    <div className="eg-veil" />
    {(single.includes(kind) ? ['whole'] : ['left', 'right']).map(side => <div key={side} className={'eg-leaf ' + side}><img src={src} alt="" /></div>)}
    <p className="eg-hour" role="status"><b><Icon name="time" size={34} />{clock}</b>{place}</p>
  </div>;
}

/** Picking up where one left off, and coming back out: only the lights. */
export function Lights({ done }: { done: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    const end = () => { if (live) done(); }, a = anim(root.current, [{ opacity: 1 }, { opacity: 0 }], { dur: LIGHTS_MS, ease: 'inOut' });
    if (a) a.finished.then(end, end); else end();
    return () => { live = false; };
  }, []);
  return <div ref={root} className="eg-veil lights" />;
}
