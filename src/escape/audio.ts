import { useCallback, useEffect, useRef, useState } from 'react';

import type { Episode } from '../../shared/season';
import { soundFile } from './pictures';

const levels = { step: .24, tap: .32, turn: .55, paper: .56, unlock: .86, door: .72, pickup: .64, oops: .3, clear: .55,
  clack: .46, glint: .5, chime: .6, heels: .7, blip: .13, phone: .5, belt: .5, drawer: .6,
  quack: .62, bell: .5, sold: .55, stamp: .62, ding: .5, reel: .5, pour: .5, popper: .62, ring: .42, roll: .55, munch: .62, swing: .5, lift: .5, pen: .5, blow: .5,
  wake: .34, cold: .34, live: .44, civil: .36, rest: .36, line: .32, stacks: .34, model: .36, office: .34, dawn: .4 };
type Track = 'wake' | 'cold' | 'live' | 'civil' | 'rest' | 'line' | 'stacks' | 'model' | 'office' | 'dawn';
export type Sound = Exclude<keyof typeof levels, Track>;
/** Each episode's own music, and the effects only it uses. */
const scores: Record<Episode, { track: Track; effects: Sound[] }> = {
  101: { track: 'wake', effects: ['chime', 'heels', 'blip'] },
  102: { track: 'cold', effects: ['chime', 'heels', 'blip', 'phone', 'belt', 'drawer'] },
  103: { track: 'live', effects: ['chime', 'blip', 'quack', 'bell', 'sold'] },
  104: { track: 'civil', effects: ['blip', 'ding', 'stamp', 'reel', 'pen'] },
  105: { track: 'rest', effects: ['blip', 'pour', 'popper', 'paper', 'chime'] },
  106: { track: 'line', effects: ['blip', 'heels', 'ring', 'phone', 'popper', 'lift'] },
  107: { track: 'stacks', effects: ['blip', 'roll', 'munch', 'pour', 'pen', 'lift', 'heels'] },
  108: { track: 'model', effects: ['blip', 'popper', 'swing', 'glint', 'ding', 'lift', 'heels'] },
  109: { track: 'office', effects: ['blip', 'lift', 'ding', 'pen', 'chime', 'swing', 'drawer', 'heels'] },
  110: { track: 'dawn', effects: ['chime', 'heels', 'clack', 'reel', 'pen', 'stamp', 'drawer', 'popper', 'blow', 'phone'] },
};
// The front page needs only its own clicks. The rest waits until an episode is entered.
const menu: Sound[] = ['tap', 'turn'];
const common: Sound[] = ['step', 'tap', 'turn', 'paper', 'unlock', 'door', 'pickup', 'oops', 'clear', 'clack', 'glint'];
type Channel = 'music' | 'effects';
/** How much of the soundscape to download. */
export type SoundSet = 'none' | 'menu' | 'room';

function enabled(channel: Channel) {
  try { return localStorage.getItem('escape.' + channel) !== 'off'; } catch { return true; }
}

// One context and one set of decoded effects for the whole visit: changing episodes
// only fetches the new track. Web Audio can overlap rapid clicks and unlock on the
// very first gesture on iOS.
export function useSounds(episode: Episode) {
  const { track } = scores[episode];
  const [prefs, setPrefs] = useState(() => ({ music: enabled('music'), effects: enabled('effects') }));
  const [active, setActive] = useState(false);
  const [wanted, load] = useState<SoundSet>('none');
  const context = useRef<AudioContext | null>(null);
  const clips = useRef(new Map<string, AudioBuffer>());
  const [ready, setReady] = useState<string | null>(null);
  // Anything but "running" may need a nudge: iOS reports "interrupted" after a call or Siri.
  const wake = useCallback(() => {
    const ac = context.current;
    if (ac && ac.state !== 'running' && !document.hidden) void ac.resume().catch(() => {});
  }, []);
  useEffect(() => {
    if (!window.AudioContext) return;
    const ac = new AudioContext(), decoded = clips.current;
    context.current = ac;
    const visibility = () => {
      if (document.hidden) void ac.suspend().catch(() => {});
      else wake();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      context.current = null; decoded.clear(); void ac.close();
    };
  }, [wake]);
  useEffect(() => {
    // Leave the old room silent, and free its track: one takes about 5 MB once decoded.
    setActive(false); load('none'); setReady(null);
    return () => { clips.current.delete(track); };
  }, [track]);
  useEffect(() => {
    const ac = context.current;
    if (!ac || wanted === 'none') return;
    const cancel = new AbortController();
    const names = wanted === 'menu' ? menu : [...common, track, ...scores[episode].effects];
    for (const key of names) {
      if (clips.current.has(key)) continue;
      void fetch(soundFile(key), { signal: cancel.signal, priority: 'low' })
        .then(res => res.arrayBuffer()).then(bytes => ac.decodeAudioData(bytes)).then(buffer => {
          if (cancel.signal.aborted) return;
          clips.current.set(key, buffer);
          if (key === track) setReady(track);
        }).catch(() => { /* Pictures and captions work independently of sound. */ });
    }
    return () => cancel.abort();
  }, [wanted, episode, track]);

  function play(key: keyof typeof levels, rate = 1, volume = 1) {
    const ac = context.current, clip = clips.current.get(key);
    if (!ac || !clip || (key !== track && !prefs.effects)) return;
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = clip;
    source.loop = key === track;
    gain.gain.value = levels[key] * volume;
    source.playbackRate.value = key === 'step' ? .93 + Math.random() * .16 : rate;
    source.connect(gain).connect(ac.destination);
    source.start();
    return source;
  }
  useEffect(() => {
    if (ready !== track || !active || !prefs.music) return;
    const loop = play(track);
    return () => loop?.stop();
  }, [ready, active, prefs.music, track]);
  return {
    prefs, play, setActive, load, unlock: wake,
    toggle(channel: Channel) {
      try { localStorage.setItem('escape.' + channel, prefs[channel] ? 'off' : 'on'); } catch { /* visit only */ }
      setPrefs({ ...prefs, [channel]: !prefs[channel] });
    },
  };
}
export type Sounds = ReturnType<typeof useSounds>;
