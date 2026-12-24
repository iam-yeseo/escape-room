import type { Miniflare } from 'miniflare';

export function createLocalD1(options?: { script?: string; persistence?: string; bindings?: Record<string, string> }): Miniflare;
