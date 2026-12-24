import type { Episode } from '../shared/season';

/** The least time a person needs to clear an episode: walking to everything without reading a word.
 * Kept well under a fast human, because its only job is to keep scripts that answer in
 * milliseconds off the ranking. */
const SHORTEST: Record<Episode, number> = { 101: 30_000, 102: 40_000, 103: 45_000, 104: 45_000, 105: 45_000, 106: 45_000, 107: 45_000, 108: 45_000, 109: 45_000, 110: 45_000 };
export const shortestClear = (episode: Episode) => SHORTEST[episode];
