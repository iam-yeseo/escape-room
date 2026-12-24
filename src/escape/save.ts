import { useCallback, useEffect, useRef, useState } from 'react';
import type { EscapeAction, EscapeState } from '../../shared/escape';
import type { Episode } from '../../shared/season';
import { ask, Refusal, type Answer } from './request';

/** One episode's save on the server: reading it, acting on it, and what to say when either fails.
 * `refused` is told when an action was turned down but nothing is wrong with the save. */
export function useSave(episode: Episode, refused: () => void) {
  const endpoint = '/api/escape?episode=' + episode;
  const [state, setState] = useState<EscapeState | null>(null);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(''), [issue, setIssue] = useState('');
  const latest = useRef<EscapeState | null>(null), queue = useRef(Promise.resolve()), here = useRef(true);
  const hooks = useRef({ refused });
  hooks.current = { refused };

  const accept = useCallback((next: Answer) => {
    latest.current = { ...latest.current, ...next } as EscapeState;
    if (!here.current) return;
    setState(latest.current); setOffset(next.now - Date.now());
  }, []);
  const fail = useCallback((e: unknown, message: string) => {
    if (here.current) setError(e instanceof Refusal ? e.message : message);
  }, []);
  const load = useCallback(async () => {
    setError('');
    try {
      const result = await ask(endpoint);
      if (!here.current) return;
      accept(result);
      return latest.current!;
    } catch (e) { fail(e, '연결을 확인하고 다시 불러와 주세요.'); }
  }, [endpoint, accept, fail]);
  useEffect(() => { here.current = true; void load(); return () => { here.current = false; }; }, [load]);

  /** Requests leave one at a time, each carrying the revision the last one returned. */
  function send(action: EscapeAction): Promise<Answer | undefined> {
    const task = queue.current.then(async () => {
      const run = latest.current?.run ?? null;
      try {
        const answer = await ask(endpoint, { ...action, id: run?.id ?? null, revision: run?.revision ?? 0 });
        accept(answer);
        return answer;
      } catch (e) {
        if (!(e instanceof Refusal && [400, 422, 429].includes(e.status))) fail(e, '저장 여부를 확인할 수 없어요. 최신 기록을 불러와 주세요.');
        else if (here.current) { hooks.current.refused(); setIssue(e.message); }
      }
    });
    queue.current = task.then(() => {});
    return task;
  }
  /** The same, holding the screen until the answer is in. */
  async function wait(action: EscapeAction) {
    setBusy(true); setIssue('');
    const answer = await send(action);
    if (here.current) setBusy(false);
    return answer;
  }
  return { state, offset, busy, error, issue, setIssue, load, send, wait };
}
export type Save = ReturnType<typeof useSave>;
