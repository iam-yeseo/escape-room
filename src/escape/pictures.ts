import { useEffect, useReducer, useState } from 'react';

// The version (vite.config.ts) changes with any file in public/escape, so phones may
// keep these files without asking again, and never mix old art with a new release.
const version = '?v=' + import.meta.env.VITE_ESCAPE_FILES;
const base = import.meta.env.BASE_URL + 'escape/';
export const art = (name: string) => base + 'art/' + name + '.webp' + version;
export const soundFile = (name: string) => base + 'audio/' + name + '.mp3' + version;

const STALLED_MS = 30_000;
const RETRY_AFTER_MS = [500, 2_000];
const loaded = new Set<string>();
const loading = new Map<string, Promise<boolean>>();
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export const hasArt = (name: string) => loaded.has(name);

async function fetchArt(name: string) {
  for (let attempt = 0; ; attempt++) {
    const image = new Image();
    image.src = art(name);
    // A connection that never answers must not leave the room closed for good.
    const result = await Promise.race([
      image.decode().then(() => 'ready' as const, () => 'broken' as const),
      wait(STALLED_MS).then(() => 'stalled' as const),
    ]);
    if (result === 'ready') { loaded.add(name); return true; }
    image.src = '';
    const pause = RETRY_AFTER_MS[attempt];
    if (result === 'stalled' || pause === undefined) return false;
    await wait(pause);
  }
}

/** Download and decode one picture. A dropped connection costs only that picture a
 * retry. Resolves false, never rejects, once it has given up; call again to retry. */
export function loadArt(name: string): Promise<boolean> {
  if (loaded.has(name)) return Promise.resolve(true);
  let request = loading.get(name);
  if (!request) {
    request = fetchArt(name).finally(() => loading.delete(name));
    loading.set(name, request);
  }
  return request;
}

/** Pictures a view cannot be shown without. Nothing is requested until `wanted`. */
export function usePictures(names: readonly string[], wanted: boolean) {
  const key = names.join();
  const [failure, setFailure] = useState('');
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const ready = names.every(hasArt), failed = !ready && failure === key;
  useEffect(() => {
    if (!wanted || ready || failed) return;
    let current = true;
    void Promise.all(key.split(',').map(loadArt)).then(results => {
      if (!current) return;
      if (results.every(Boolean)) refresh(); else setFailure(key);
    });
    return () => { current = false; };
  }, [key, wanted, ready, failed]);
  return { ready, failed, retry: () => setFailure('') };
}
export type Scene = ReturnType<typeof usePictures>;
