/** How an episode is put together: what can be found out, in what order, and the rules of its puzzles.
 * Shared, so the screen can offer only what the server will accept. Answers stay in worker/cases. */
import type { EscapeRun, Names } from './escape';
import type { Episode } from './season';

export type Friend = 'si' | 'min' | 'ye';
/** Everyone who can be talked to. Not all of them are in every episode. */
export type Guest = Friend | 'han' | 'dam' | 'mun' | 'ahn' | 'bit' | 'nam' | 'goi';
/** `oh` is heard and read, never met. */
export type Speaker = Guest | 'moru' | 'oh';
type Noise = 'chime' | 'heels' | 'pickup' | 'door' | 'unlock' | 'phone' | 'belt' | 'drawer' | 'quack' | 'bell' | 'sold'
  | 'paper' | 'clack' | 'glint' | 'stamp' | 'ding' | 'reel' | 'pour' | 'popper' | 'ring' | 'roll' | 'munch' | 'swing' | 'lift' | 'pen' | 'blow';
export interface Line {
  /** Absent: the narrator, or a device named by `name`. */
  who?: Speaker;
  /** 0 calm, 1 caught out, 2 delighted. */
  face?: 0 | 1 | 2;
  name?: string;
  text: string;
  pic?: string;
  sound?: Noise;
  /** A button that must be left alone until the line has passed, and what follows if it is not. */
  hold?: { label: string; slip: string };
}
/** The narrator, or a thing with a name. */
export const n = (text: string, more: Partial<Line> = {}): Line => ({ text, ...more });
export const say = (who: Speaker, text: string, face: 0 | 1 | 2 = 0, more: Partial<Line> = {}): Line => ({ who, face, text, ...more });

export interface Fact {
  id: string;
  kind: 'look' | 'talk' | 'show' | 'wires' | 'clock' | 'door' | 'form' | 'device';
  /** Facts that must be known first. */
  needs: string;
  /** Not required to finish. */
  extra?: true;
}
const fact = (id: string, kind: Fact['kind'], needs = '', extra?: true): Fact => ({ id, kind, needs, ...(extra ? { extra } : {}) });
export const facts: Record<Episode, Fact[]> = {
  101: [
    fact('A', 'look'), // the exit terminal: 06:00 only
    fact('B', 'look', '', true), // the portrait
    fact('C', 'talk'), fact('D', 'talk'), fact('E', 'talk'), // three claims
    fact('P', 'talk', 'D', true), // what the first mourner has to pay
    fact('F', 'look'), // 500 won in the sofa
    fact('G', 'talk', 'F'), // the guest book, after paying
    fact('H', 'look'), // dry boots
    fact('I', 'look'), // when the rain began
    fact('J', 'show', 'CDEGHI'), // a claim meets the thing that denies it
    fact('K', 'wires', 'A'),
    fact('L', 'clock', 'JK'),
    fact('M', 'door', 'L'),
    fact('N', 'door', 'M'), // the way out
    fact('Q', 'look', 'K', true), fact('R', 'look', '', true), fact('S', 'look', '', true), fact('T', 'look', '', true),
  ],
  102: [
    fact('A', 'talk'), // the shutter, the breakers, and a scale that asks what is leaving
    fact('B', 'look'), // two lights at most, and the chief walks to the newest
    fact('C', 'talk', 'A'), // three refused forms, one rule in each
    fact('D', 'talk', '', true), // 2,000 won left
    fact('F', 'look', 'B'), // a blank form
    fact('G', 'look', 'B'), // when each truck leaves, and with what
    fact('I', 'form', 'CFG'),
    fact('J', 'show', 'I'), // the chief mourner signs
    fact('K', 'look', 'J'), // overheard from drawer 18
    fact('L', 'talk', 'K'), // how to be a doll
    fact('M', 'door', 'L'), // onto the belt
    fact('N', 'door', 'M'), // out, without having moved
    fact('H', 'look', 'K', true), // drawer 1
    fact('Q', 'show', '', true), // what the neighbour makes of the envelope
    ...[...'EPRSTU'].map(id => fact(id, 'look', '', true)),
  ],
  103: [
    fact('A', 'talk'), // the foreman: the dead own nothing, and four photos from before the clearing
    ...[...'CDEF'].map(id => fact(id, 'look', 'A')), // living room, kitchen, bathroom, bedroom: what is missing
    fact('G', 'look'), // 120 g on arrival
    fact('H', 'talk', 'A'), // what everything weighs
    fact('I', 'look'), // the bathroom scale
    fact('J', 'talk', 'AEI'), // the scale is sold with a demonstration: 202 g
    fact('K', 'form', 'CDEFGHJ'), // three things in two cheeks
    fact('L', 'show', 'K'), // the one thing here that is his own
    fact('M', 'door', 'L'), // the attic
    fact('N', 'look', 'M'), fact('R', 'look', 'M'), // whoever came first
    fact('P', 'look', 'MNR'), // the wallet, voices below, and the stage
    fact('S', 'form', 'P'), fact('T', 'form', 'S'), fact('U', 'form', 'T'), // three borrowed things meet their owners
    fact('W', 'door', 'U'), // a hole in a card
    fact('O', 'look', 'M', true), fact('Z', 'look', 'U', true),
    fact('2', 'look', 'A', true), fact('3', 'look', 'A', true), // already so before the clearing
    fact('B', 'talk', '', true), fact('V', 'talk', '', true), fact('X', 'talk', '', true), // lent, and never seen again
    fact('Q', 'look', '', true), fact('Y', 'look', '', true),
    fact('1', 'show', '', true), // what the foreman makes of the envelope
  ],
  104: [
    fact('A', 'look'), // 99 is 66
    ...[...'BCDE'].map(id => fact(id, 'look', 'A')), // windows 1, 2, 3 and 5: what each wants first
    fact('F', 'talk', 'A'), // eight arms, seven at work
    fact('G', 'look', 'BCDEF'), // a wall as wide as a window
    fact('I', 'look', 'G'), // the third button, under a sticker
    fact('K', 'door', 'I'), // through the line to window 4
    fact('L', 'talk', 'K'), // a photo, frame and all
    fact('N', 'look'), // who has how much
    fact('M', 'form', 'KLN'), // the friend who fits what can be read
    fact('O', 'look', 'M'), // a fourth line, behind the plant
    fact('P', 'look', 'O'), // who reported him dead
    fact('Q', 'form', 'P'), // the one who fits all four
    fact('R', 'device', 'Q'), // Goi is called through the same line
    fact('S', 'look', 'R'), fact('T', 'look', 'S'), fact('U', 'look', 'T'), // the ring, undone: 2, 1, 5
    fact('V', 'door', 'U'), // the first bus
    fact('H', 'talk', 'N', true), // eggs, eggs, eggs
    fact('J', 'talk', '', true), // why 68 and not 67
    ...[...'WXYZ'].map(id => fact(id, 'look', '', true)), // flyers, the big box, the cooler, the sample form
    fact('1', 'show', '', true),
  ],
  105: [
    fact('A', 'talk'), // the driver takes nobody who sits apart
    ...[...'BCD'].map(id => fact(id, 'talk', 'A')), // nobody tells on himself, everybody on the others
    fact('G', 'look', 'A'), fact('L', 'look', 'A'), fact('M', 'look', 'A'), // a receipt, an envelope, a stub
    fact('E', 'form', 'BCDGLM'), // who was where last evening
    fact('F', 'device', 'E'), // the copy slipped by one line
    fact('H', 'look', 'F'), // the big box, open
    fact('I', 'form', 'H'), // six frightening sayings, six harmless things
    fact('K', 'device', 'I'), // four cups each
    fact('V', 'door', 'K'), // the bus leaves, and there is news
    fact('J', 'talk', '', true), // why Goi sits by the window
    ...[...'WXYZ'].map(id => fact(id, 'look', '', true)), // the slow mailbox, the claw, the booth, the trunk
    fact('1', 'show', '', true), // the postmark on the envelope
  ],
  106: [
    fact('A', 'look'), // a cordless phone on the bench
    ...[...'CDEF'].map(id => fact(id, 'look', 'A')), // desks 2, 8, 5 and #, by ringing them
    fact('J', 'talk'), // cancelled only by telephone, and only after three other desks
    fact('G', 'look'), // in which order those three pick up
    fact('H', 'look'), // a caller who never hangs up
    fact('I', 'device', 'AH'), // Goi is on the line
    fact('K', 'device', 'CDEFGIJ'), // three friends at three desks
    fact('L', 'device', 'K'), // noes upon noes
    fact('V', 'door', 'L'), // down to the archive
    ...[...'XYZ'].map(id => fact(id, 'look', '', true)), // the president's line, Goi's desk, the coffee machine
    fact('W', 'talk', 'I', true), // what the caller and Goi talk about
    fact('1', 'show', '', true),
  ],
  107: [
    fact('A', 'talk'), // papers are shredded by being eaten, and the contract is tonight's last course
    fact('B', 'look', 'A'), // six approvals
    fact('C', 'look', 'A'), // a lamp to read through paper
    fact('G', 'look', 'A'), // wet paper is soup, and soup is another department
    fact('D', 'look', 'A'), // the safe opens with the last number signed by hand
    fact('E', 'device', 'BCD'), // that number
    fact('F', 'show', 'EG'), // the umbrella goes home
    fact('H', 'talk', 'F'), // the one paper nobody could eat
    fact('V', 'door', 'H'), // up, by the only button
    fact('W', 'talk', 'H', true), // Goi on his break
    ...[...'XYZ'].map(id => fact(id, 'look', '', true)), // television, menu, boxes
    fact('1', 'show', '', true),
  ],
  108: [
    fact('A', 'talk'), // the golden lift wants sunlight and a card
    fact('B', 'look', 'A'), // a model whose walls turn the real ones
    fact('C', 'look'), // which question a salesman may not stop answering
    fact('D', 'look', 'B'), // the dearest niche, and who pays for it
    fact('E', 'device', 'AC'), // the question is asked, and the remote is free
    fact('F', 'device', 'DE'), // light on the glass, a way for four, and Goi behind a wall
    fact('V', 'door', 'F'), // up to the third floor
    fact('W', 'talk', 'F', true), // eighty-four payments
    ...[...'XYZ'].map(id => fact(id, 'look', '', true)), // the hero's own niche, a window, a radio
    fact('1', 'show', '', true), // whose address is on the envelope
  ],
  109: [
    fact('A', 'look'), // a lift for one, and floors that may not be empty
    fact('C', 'look', 'A'), // the lift's own book, washed with tears
    fact('D', 'look', 'A'), // a doctor's hand, read by whoever reads receipts
    fact('E', 'look', 'A'), // one tape for seven years, heard by an actor
    fact('B', 'look', 'A'), // the machine that signs
    fact('F', 'look', 'BCDE'), // an empty chair, and Goi with a lunch box
    fact('G', 'form', 'F'), fact('H', 'form', 'G'), fact('I', 'form', 'H'), fact('J', 'form', 'I'), // four sayings, four things that leave no other story
    fact('V', 'door', 'J'), // back to where it began
    fact('W', 'talk', 'J', true), // what the president was like
    ...[...'XYZ'].map(id => fact(id, 'look', '', true)), // lunches, a calendar, a wreath: all of it can be explained away
    fact('1', 'show', '', true),
  ],
  110: [
    fact('A', 'look'), // four people the envelope could be for
    ...[...'BCD'].map(id => fact(id, 'talk', 'A')), // three mourners, one struck out by each
    fact('E', 'form', 'BCD'), // the receiver, and what a courier does when there is none
    fact('F', 'form', 'E'), // three sentences that undo seven years
    fact('G', 'talk', 'F'), // whoever comes first is the chief mourner
    fact('H', 'look', 'F'), // a photograph facing the wall
    fact('I', 'door', 'H'), // the right face over the altar
    fact('J', 'form', 'GI'), // six ways out, six people who are good at exactly one thing
    fact('K', 'show', 'J'), // the delivery
    fact('V', 'clock', 'K'), // back to midnight
    fact('W', 'talk', '', true), ...[...'XYZ'].map(id => fact(id, 'look', '', true)),
  ],
};
export const knows = (run: EscapeRun, ids: string) => [...ids].every(id => run.known.includes(id));
/** What is in the bag: the fact that puts it there, and the one that takes it away again. */
export const bags: Record<Episode, Record<string, [string, string?]>> = {
  101: { letter: [''], coin: ['F', 'G'], boots: ['H'], book: ['G'], rain: ['I'], key: ['J'] },
  102: { letter: [''], papers: ['C'], blank: ['F', 'I'], times: ['G'], form: ['I'] },
  103: { letter: [''], warm: ['', 'L'], snaps: ['A', 'K'], list: ['H', 'K'], key: ['L', 'M'], wallet: ['P'] },
  104: { letter: [''], wallet: ['', 'T'], ticket: ['', 'K'], temp: ['D', 'S'], bank: ['N', 'R'], portrait: ['L', 'T'], pass: ['R', 'T'], alive: ['S', 'U'], card: ['T'] },
  105: { letter: [''], card: [''], bakery: ['G', 'F'], photos: ['L', 'F'], claim: ['M', 'F'], form: ['E', 'I'], umbrella: ['Z'] },
  106: { letter: [''], card: [''], umbrella: [''], handset: ['A'], memo: ['H', 'I'], cancel: ['L'] },
  107: { letter: [''], card: [''], cancel: ['', 'F'], umbrella: ['', 'F'], signed: ['B', 'F'], torch: ['C'], deed: ['E'], list: ['H'], note: ['H'] },
  108: { letter: [''], card: [''], deed: [''], list: [''], gold: ['D'], remote: ['E'] },
  109: { letter: [''], card: [''], deed: [''], list: [''], radio: ['A'], log: ['C'], visit: ['D'], reel: ['E'], ink: ['B'], lunches: ['X'], calendar: ['Y'], wreath: ['Z'] },
  110: { letter: [''], list: [''], form: ['F'], band: ['G', 'K'], photo: ['H', 'I'] },
};
export const holds = (episode: Episode, run: EscapeRun, item: string) => {
  const [from, until] = Object.hasOwn(bags[episode], item) ? bags[episode][item]! : [null];
  return from !== null && knows(run, from!) && !(until && knows(run, until));
};

/** What a save is missing, in the order hints follow. The last one ends the episode. */
export const stages: Record<Episode, string[]> = {
  101: ['A', 'CDE', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'],
  102: ['A', 'B', 'C', 'FG', 'I', 'J', 'K', 'L', 'M', 'N'],
  103: ['A', 'CDEF', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'NR', 'P', 'S', 'T', 'U', 'W'],
  104: ['A', 'BCDE', 'F', 'G', 'I', 'K', 'L', 'N', 'M', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V'],
  105: ['A', 'BCD', 'GLM', 'E', 'F', 'H', 'I', 'K', 'V'],
  106: ['A', 'CDEF', 'J', 'G', 'H', 'I', 'K', 'L', 'V'],
  107: ['A', 'B', 'CG', 'D', 'E', 'F', 'H', 'V'],
  108: ['A', 'B', 'D', 'C', 'E', 'F', 'V'],
  109: ['A', 'C', 'D', 'E', 'B', 'F', 'G', 'H', 'I', 'J', 'V'],
  110: ['A', 'BCD', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'V'],
};
export const ending = (episode: Episode) => stages[episode][stages[episode].length - 1]!;
export const stageOf = (episode: Episode, run: EscapeRun) => stages[episode].find(ids => !knows(run, ids)) ?? ending(episode);

/** Three loose wires on a five by five board. Same colours meet, and no two wires share a cell. */
export interface Board { size: number; ends: [number, number][]; wall: number[] }
const boards: Board[] = [
  { size: 5, ends: [[23, 14], [0, 9], [12, 3]], wall: [7, 21] },
  { size: 5, ends: [[23, 9], [5, 22], [7, 21]], wall: [16, 24] },
];
export const flip = (cell: number, size: number) => cell - cell % size + size - 1 - cell % size;
export function boardFor(seed: number): Board {
  const board = boards[(seed >>> 1) % boards.length]!, turn = (cell: number) => seed & 1 ? flip(cell, board.size) : cell;
  return { size: board.size, ends: board.ends.map(([a, b]) => [turn(a), turn(b)]), wall: board.wall.map(turn) };
}
export const beside = (a: number, b: number, size: number) =>
  Math.abs(a % size - b % size) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;
export function wired(board: Board, wires: number[][]) {
  const used = new Set<number>(board.wall);
  return wires.length === board.ends.length && wires.every((wire, i) => {
    const [a, b] = board.ends[i]!, last = wire[wire.length - 1];
    if (!(wire[0] === a && last === b || wire[0] === b && last === a)) return false;
    return wire.every((cell, n) => {
      if (!Number.isInteger(cell) || cell < 0 || cell >= board.size ** 2 || used.has(cell)) return false;
      used.add(cell);
      return !n || beside(wire[n - 1]!, cell, board.size);
    });
  });
}
/** A finished board fits the ordinary list of moves: the wires, one after another, split by -1. */
export const pack = (wires: number[][]) => wires.flatMap((wire, i) => i ? [-1, ...wire] : wire);
export function unpack(moves: unknown[]) {
  const wires: number[][] = [[]];
  for (const n of moves) if (n === -1) wires.push([]); else wires[wires.length - 1]!.push(n as number);
  return wires;
}

/** The form that sends a thing out of the building. An answer is one choice from each row, by number. */
export const form: { id: string; name: string; choices: string[] }[] = [
  { id: 'what', name: '품명', choices: ['배달부', '곰', '곰 인형', '모루'] },
  { id: 'from', name: '보내는 이', choices: ['모루', '{si}', '{min}', '{ye}', '오한기', '오래오 대표'] },
  { id: 'to', name: '받는 곳', choices: ['꽃시장', '고인 자택', '소각장'] },
  { id: 'fee', name: '운임', choices: ['선불 3만 원', '착불'] },
];

/** Small things that are in the photos and no longer in the rooms, with what each weighs in grams. */
export const missing = [
  { id: 'key', name: '다락 열쇠', g: 35 }, { id: 'duck', name: '고무 오리', g: 28 }, { id: 'opener', name: '병따개', g: 19 },
  { id: 'clock', name: '알람 시계', g: 46 }, { id: 'clipper', name: '손톱깎이', g: 12 },
] as const;
/** The foreman on arrival, and after a night of being tidy. */
export const weighed = { before: 120, after: 202 } as const;
/** Borrowed, never returned. Three of them belong to someone in the room. */
export const borrowed = [
  { id: 'umbrella', name: '하늘색 우산' }, { id: 'steamer', name: '만두 찜기' }, { id: 'mic', name: '마이크' },
  { id: 'book', name: '도서관 책' }, { id: 'cactus', name: '옆집 화분' },
] as const;

const order: Friend[] = ['si', 'min', 'ye'];
const titles: Record<Exclude<Speaker, Friend>, string> = { moru: '모루', goi: '고이 실장', han: '오한기', dam: '다담아 반장', mun: '문서팔 주임', ahn: '안서둘 기사', bit: '한입만 대리', nam: '남향이 팀장', oh: '오래오 대표' };
export const castName = (who: Speaker, names: Names) => who in titles ? titles[who as keyof typeof titles] : names[order.indexOf(who as Friend)]!;
const particles: Record<string, string> = { 은: '는', 이: '가', 을: '를', 과: '와', 아: '야', 이랑: '랑', 이라: '라' };
const closed = (word: string) => { const code = word.charCodeAt(word.length - 1) - 0xac00; return code >= 0 && code < 11172 && code % 28 > 0; };
/** "…와 함께", with the particle that fits the name. */
export const withName = (name: string) => name + (closed(name) ? '이랑' : '랑');
/** Names differ by audience, so lines carry a slot such as {si은} and take the particle that fits. */
export const fill = (text: string, names: Names) => text.replace(/\{(si|min|ye)([가-힣]*)\}/g, (_, who: Friend, tail: string) => {
  const name = castName(who, names);
  return name + (closed(name) ? tail : particles[tail] ?? tail);
});
