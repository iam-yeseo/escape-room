import { readFile, readdir } from 'node:fs/promises';
import { createLocalD1 } from '../scripts/local-d1.mjs';
import type { EscapeRun, EscapeState } from '../shared/escape';
import { playEscape } from '../worker/escape';

/** Every table of migrations/, in order. */
export async function migrate(db: D1Database) {
  const folder = new URL('../migrations/', import.meta.url);
  for (const file of (await readdir(folder)).filter(name => name.endsWith('.sql')).sort()) {
    const sql = (await readFile(new URL(file, folder), 'utf8')).replace(/^\s*--.*$/gm, '');
    for (const statement of sql.split(';')) if (statement.trim()) await db.prepare(statement).run();
  }
}

/** A real D1 database, and players of one episode who send their actions straight to the game. */
export function game(episode: string) {
  let db: D1Database;
  const worker = createLocalD1();
  return {
    async open() {
      db = await worker.getD1Database('DB') as unknown as D1Database;
      await migrate(db);
    },
    close: () => worker.dispose(),
    player(owner: string) {
      let time = 1_000_000, run: EscapeRun | null = null;
      const send = async (input: Record<string, unknown>) => {
        const result = await playEscape(db, owner, { id: run?.id ?? null, revision: run?.revision ?? 0, ...(input.type === 'start' ? { name: '손님' } : {}), ...input }, time, episode) as EscapeState;
        run = result.run;
        return result;
      };
      return {
        send, read: () => playEscape(db, owner, null, time, episode) as Promise<EscapeState>, wait: (ms: number) => { time += ms; },
        run: () => run!, learn: async (ids: string) => { for (const id of ids) await send({ type: 'operate', station: id, moves: [] }); },
        show: (who: string, item: string) => send({ type: 'show', who, item }),
      };
    },
  };
}
