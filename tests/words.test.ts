import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

// This site does not use the name of the place where the game first ran, in Hangul or in Latin
// letters (CLAUDE.md). The two spellings are put together from code points, so that this file
// does not hold them either.
const unused = [[0xC608, 0xAD7C], [0x79, 0x65, 0x67, 0x6F, 0x6F, 0x6D]].map(points => String.fromCodePoint(...points));
/** As bytes, in every encoding a document, a picture's note or a sound's tag may use. Compared one byte to one character. */
const spellings = unused.flatMap(word => {
  const wide = Buffer.from(word, 'utf16le');
  return [Buffer.from(word, 'utf8'), wide, Buffer.from(wide).swap16()].map(bytes => bytes.toString('latin1'));
});
/** Only capital letters A to Z are lowered, so that no other byte is changed into one of a spelling's. */
const lowered = (text: string) => text.replace(/[A-Z]/g, letter => letter.toLowerCase());
const holds = (bytes: Buffer) => { const text = lowered(bytes.toString('latin1')); return spellings.some(spelling => text.includes(spelling)); };

/** What is made here and never committed (.gitignore). */
const skipped = new Set(['.git', 'node_modules', 'dist', '.wrangler', '.test-build', 'test-results', 'playwright-report']);
function* files(folder: string): Generator<string> {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (skipped.has(entry.name)) continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) yield* files(path); else yield path;
  }
}

it('finds the name however it is written', () => {
  const [hangul, latin] = unused as [string, string];
  for (const text of [hangul, latin, latin.toUpperCase(), latin[0]!.toUpperCase() + latin.slice(1)])
    for (const encoding of ['utf8', 'utf16le'] as const) {
      expect(holds(Buffer.from(`before ${text} after`, encoding)), text).toBe(true);
      expect(holds(Buffer.from(Buffer.from(` ${text} `, 'utf16le')).swap16()), text).toBe(true);
    }
  expect(holds(Buffer.from('방탈출 · 모루 씨, 사망하셨습니다 · escape room'))).toBe(false);
});

it('holds the name in no file, and in no file\'s name', () => {
  const found: string[] = [];
  let seen = 0;
  for (const path of files('.')) {
    seen++;
    if (holds(Buffer.from(path)) || holds(readFileSync(path))) found.push(path);
  }
  expect(found).toEqual([]);
  // The pictures and sounds were read too.
  expect(seen).toBeGreaterThan(400);
});
