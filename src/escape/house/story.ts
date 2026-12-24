import type { Guest, Line } from '../../../shared/case';
import type { EscapeState } from '../../../shared/escape';
import type { Stage } from '../EscapeGame';
import type { Game } from './House';
import type { Place } from './level';
import type { Mark, Person } from './Map';
import type { Choice } from './Talk';
import type { Point } from './walk';

/** Whether every one of these facts is known. */
export type Has = (ids: string) => boolean;
/** Something to look at once, and again. Without `lines` the server keeps what it says until it is looked at. */
export interface Look { fact: string; pic?: string; lines?: Line[]; again?: Line | Line[]; /** Said while `needs` is still missing. */ early?: Line | Line[]; needs?: string }
/** A question. Without `lines` the answer comes from the server. */
export interface Topic { id: string; ask: string; fact?: string; needs?: string; until?: string; lines?: Line[] }
export interface Voice { hello: (has: Has) => Line | Line[]; topics: Topic[] }
/** Everything in an episode that can simply be looked at or asked about. */
export interface Tale {
  looks: Record<string, Look>; asides: Record<string, Line | Line[]>;
  talks: Partial<Record<Guest, Voice>>;
}
export const shown = (pic: string | undefined, lines: Line | Line[]) => [lines].flat().map(l => l.pic || !pic ? l : { ...l, pic });

/** Looking, asking and showing, for an episode written down as a `Tale`. What is special about it stays in its own file. */
export function useStory<Panel extends string>(g: Game<Panel>, { save }: Stage, tale: Tale) {
  const { has, hear, heard, learn, say, quiet, open, play } = g, { wait, state } = save;
  /** An action only the server can judge. Hands over the answer, unless there was none. */
  const act = async (station: string, moves: number[] = []) => {
    const result = await wait({ type: 'operate', station, moves });
    return result?.run ? result : null;
  };
  const page = (result: Pick<EscapeState, 'pages'> | null, id: string): Line[] => result?.pages?.[id] ?? [];
  /** Pages the server keeps until they are earned, and hands over again afterwards. */
  async function tell(id: string, then: () => void = quiet) {
    const lines = has(id) ? state?.pages[id] : page(await act(id), id);
    if (lines?.length) say(lines, { done: then });
  }
  /** An answer to a puzzle: `wrong` follows a refusal, `right` the page it opens. */
  async function answer(id: string, moves: number[], right: () => void = quiet, wrong: () => void = quiet) {
    const result = await act(id, moves);
    if (!result) return;
    open(null);
    if (result.reply) { play('oops'); say(result.reply, { done: wrong }); } else say(page(result, id), { done: right });
  }
  const voice = (who: Guest) => tale.talks[who]!;
  const current = (who: Guest) => (tale.talks[who]?.topics ?? []).filter(t => (!t.needs || has(t.needs)) && !(t.until && has(t.until)));
  const menu = (who: Guest, extra: (Choice | false)[] = [], topics = true): Choice[] => [
    ...extra.filter(c => !!c),
    ...(topics ? current(who) : []).map(t => ({
      label: t.ask, heard: t.fact ? has(t.fact) : heard.includes(who + t.id),
      act: async () => {
        if (!t.lines) {
          const lines = has(t.fact!) ? state?.pages[t.fact!] : page(await act(t.fact!), t.fact!);
          if (lines?.length) say(lines, { menu: who });
          return;
        }
        hear(who + t.id); learn(t.fact); say(t.lines, { menu: who });
      },
    })),
    { label: '물건 보여 주기', icon: 'bag', act: () => g.offer(who) },
    { label: '그만 이야기하기', quiet: true, act: quiet },
  ];
  const greet = (who: Guest) => say(voice(who).hello(has), { menu: who });
  /** `who`: whoever is standing there, and can be asked for more afterwards. */
  function look(id: string, who?: Guest) {
    const thing = tale.looks[id]!, more = who ? { menu: who } : {};
    if (thing.needs && !has(thing.needs) && !has(thing.fact)) { say(shown(thing.pic, thing.early ?? tale.asides[id]!), more); return; }
    if (has(thing.fact) && thing.again) { say(shown(thing.pic, thing.again), more); return; }
    if (!thing.lines) { void tell(thing.fact); return; }
    say(shown(thing.pic, thing.lines), more); learn(thing.fact);
  }
  /** `special`: what this episode does with a place instead, now. */
  function inspect(place: Place, special: Partial<Record<string, false | (() => void)>> = {}) {
    if (save.busy || save.error) return;
    if (place.who && !special[place.id]) { greet(place.who); return; }
    play('tap');
    const own = special[place.id];
    if (own) own(); else if (place.id in tale.looks) look(place.id); else say(tale.asides[place.id]!);
  }
  /** The bag's things, held out to whoever is being talked to. A thing that proves something opens its page. */
  async function show(item: string, then?: () => void) {
    const who = g.partner, before = state?.run?.known ?? [], result = await wait({ type: 'show', who, item });
    if (!result) return;
    open(null);
    const told = result.run?.known.find(id => !before.includes(id));
    if (told) say(page(result, told), then ? { done: then } : { menu: who }); else if (result.reply) say(result.reply, { menu: who });
  }
  /** `ready`: marks this episode decides itself. */
  function mark({ id, who }: Place, ready: Partial<Record<string, boolean>> = {}): Mark {
    if (who) return ready[id] || current(who).some(t => t.fact && !has(t.fact)) ? 'new' : 'seen';
    if (id in ready) return ready[id] ? 'ready' : 'seen';
    const thing = tale.looks[id];
    return thing && !has(thing.fact) && (!thing.needs || has(thing.needs)) ? 'new' : 'seen';
  }
  /** Whoever is about, and where. */
  const folk = (cast: Partial<Record<Guest, Point>>, face: (who: Guest) => 0 | 1 | 2 = () => 0): Person[] =>
    (Object.keys(cast) as Guest[]).map(id => ({ id, at: cast[id]!, face: g.face(id, face(id)), label: g.label(id) }));
  return { act, page, tell, answer, menu, greet, look, inspect, show, mark, folk };
}
