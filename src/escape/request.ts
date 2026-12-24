import type { EscapeState } from '../../shared/escape';

/** The server answered, and said no. */
export class Refusal extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) { super(message); }
}
/** A request that never answers must give the screen back, not freeze it. */
const ANSWER_MS = 12_000;

/** Every answer carries the save. Only a read, and the action that ends a run, bring the whole state. */
export type Answer = Pick<EscapeState, 'run' | 'now' | 'pages'> & Partial<EscapeState>;

export async function ask(endpoint: string, data?: object): Promise<Answer> {
  const cancel = new AbortController(), timer = setTimeout(() => cancel.abort(), ANSWER_MS);
  try {
    const response = await fetch(endpoint, {
      method: data ? 'POST' : 'GET', cache: 'no-store', signal: cancel.signal,
      headers: data ? { 'Content-Type': 'application/json' } : undefined,
      body: data ? JSON.stringify(data) : undefined,
    });
    const result = await response.json() as Partial<EscapeState> & { error?: { code?: string; message?: string } };
    if (!response.ok) throw new Refusal(result.error?.message ?? '게임을 불러오지 못했어요.', response.status, result.error?.code);
    return result as Answer;
  } finally { clearTimeout(timer); }
}
