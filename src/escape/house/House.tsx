import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { castName, fill, holds, knows, stageOf, type Friend, type Guest, type Line } from '../../../shared/case';
import { HINT_MS, type EscapeRun } from '../../../shared/escape';
import type { Episode } from '../../../shared/season';
import type { Stage } from '../EscapeGame';
import { Icon } from '../Icon';
import { Failure, Finale, Modal, Settings } from '../Panels';
import { art, loadArt, usePictures } from '../pictures';
import { Timer } from '../Timer';
import type { Level } from './level';
import type { Walk } from './Map';
import { Talk, type Choice, type Script } from './Talk';
import './house.css';

type Face = 0 | 1 | 2;
export type Sheet = 'settings' | 'hint' | 'bag' | 'show';
const titles: Record<Sheet, string> = { settings: '설정', hint: '친구들의 힌트', bag: '우편 가방', show: '' };
/** Who gives the first, second and third hint. */
const voices: Friend[] = ['ye', 'si', 'min'];

/** What every walkable episode keeps track of. `Panel` names the sheets only this one has. */
export function useHouse<Panel extends string>({ save, sounds, names: cast, entry, shut, leave }: Stage, { episode, level, first, later, opening }: {
  episode: Episode; level: Level;
  /** Pictures the map cannot open without, and those that may follow. */ first: string[]; later: string[]; opening: Line[];
}) {
  const { state, wait, send, setIssue } = save, play = sounds.play;
  const [screen, setScreen] = useState<'intro' | 'play' | 'end'>(entry ? 'intro' : 'play');
  const [panel, setPanel] = useState<Panel | Sheet | null>(null);
  const [script, setScript] = useState<Script | null>(null);
  const [partner, setPartner] = useState<Guest>('si');
  const [faces, setFaces] = useState<Partial<Record<Guest, Face>>>({});
  const [heard, setHeard] = useState<string[]>([]);
  const [room, setRoom] = useState(level.hall);
  const [visited, visit] = useState<string[]>([]);
  const [lift, setLift] = useState(0);
  // What the player has just learned, before the server has answered.
  const [fresh, setFresh] = useState<string[]>([]);
  const walk = useRef<Walk>(null);

  const run = state!.run;
  const known = useMemo<EscapeRun | null>(() => run && { ...run, known: [...new Set([...run.known, ...fresh])] }, [run, fresh]);
  const has = (ids: string) => !!known && knows(known, ids);
  const names = useCallback((text: string) => fill(text, cast), [cast]);
  const scene = usePictures(first, true);

  useEffect(() => { for (const line of opening) if (line.pic) void loadArt(/^c\d+-/.test(line.pic) ? line.pic : level.art + line.pic); }, []);
  useEffect(() => { if (scene.ready) for (const name of later) void loadArt(name); }, [scene.ready]);
  useEffect(() => { if (entry && !shut) say(opening, { done: () => void begin(), skip: () => void begin() }); }, [shut]);

  /** Things read or heard are shown at once and saved behind the scenes. */
  function learn(id: string | undefined) {
    if (!id || has(id)) return;
    setFresh(list => [...list, id]);
    void send({ type: 'operate', station: id, moves: [] });
  }
  const hear = (id: string) => setHeard(list => list.includes(id) ? list : [...list, id]);
  const say = (lines: Line | Line[], more: Omit<Script, 'lines'> = {}) => {
    // Copies, so hearing the same line twice types it twice.
    const list = [lines].flat().map(line => ({ ...line }));
    setScript({ lines: list, done: () => setScript(null), ...more });
    const mood: Partial<Record<Guest, Face>> = {};
    for (const l of list) if (l.who && l.who !== 'moru' && l.who !== 'oh') mood[l.who] = l.face ?? 0;
    setFaces(old => ({ ...old, ...mood }));
  };
  const quiet = () => { setScript(null); setFaces({}); };
  const open = (p: Panel | Sheet | null) => { setIssue(''); setPanel(p); };
  async function begin() {
    const result = await wait({ type: 'start', name: entry?.name });
    if (result) { quiet(); setScreen('play'); play('door'); }
  }
  /** Offer the things in the bag to this person. */
  const offer = (who: Guest) => { setPartner(who); quiet(); open('show'); };
  async function advise(station: string) {
    const result = await wait({ type: 'advice', station });
    if (result) play('paper');
  }
  /** The episode is over: silence, its last words, then the result. */
  const finish = (lines: Line[]) => {
    sounds.setActive(false);
    say(lines, { done: () => { quiet(); play('clear'); setScreen('end'); } });
  };
  return {
    episode, level, cast, screen, panel, open, script, partner, offer, faces, heard, hear, lift, setLift, setFresh, setScreen,
    room, visited, walk, known, has, names, scene, learn, say, quiet, advise, finish, play, leave,
    enter: (r: string) => { setRoom(r); visit(list => list.includes(r) ? list : [...list, r]); },
    count: (ids: string) => [...ids].filter(id => has(id)).length,
    face: (who: Guest, otherwise: Face = 0): Face => faces[who] ?? otherwise,
    label: (who: Guest) => castName(who, cast),
    blocked: !!script || !!panel || save.busy || !!save.error || !scene.ready,
  };
}
export type Game<Panel extends string> = ReturnType<typeof useHouse<Panel>>;

export interface Thing { id: string; name: string; icon: string; note: string; /** Known, but not a thing to carry. */ fact?: true; look?: () => void }
export interface Note { id: string; from: 'talk' | 'thing'; title: string; text: string }

/** The frame around the map: the bar, the goal, the dialogue, the bag, the hints and the last page. */
export function House<Panel extends string>({ g, stage, goal, menu, things, show, notes, diary, pins, sheets, end, children }: {
  g: Game<Panel>; stage: Stage; goal: string; menu: (who: Guest) => Choice[];
  things: Thing[]; show: (item: string) => void; notes: Note[];
  /** The top of the notebook. */ diary: ReactNode;
  /** More on the plan than the names of rooms. */ pins?: ReactNode;
  /** The sheets only this episode has. `side`: a device on the left when the phone lies on its side. */
  sheets: Record<Panel, { title: string; side?: true; body: (hints: (label: string, station?: string) => ReactNode) => ReactNode; closed?: () => void }>;
  end: { picture: string; alt: string; title: string; soon: string; text: string };
  children: ReactNode;
}) {
  const { save, sounds, leave, again, ranking, choose } = stage, { state, offset, busy, error, issue } = save;
  const { panel, open, script, known, names, cast, has, level, play } = g;
  const [tab, setTab] = useState<'things' | 'notes' | 'plan'>('things');
  const sheet = panel && panel in sheets ? sheets[panel as Panel] : null;
  const drawn = script && (script.menu ? { ...script, choices: menu(script.menu) } : script);
  const mine = things.filter(t => known && holds(g.episode, known, t.id));
  const close = () => { if (!busy) { sheet?.closed?.(); open(null); } };
  const failure = <Failure save={save} recovered={({ run }) => {
    g.setFresh([]); g.quiet(); open(null);
    // An unanswered start may or may not have gone through: the front page knows by now.
    if (!run || g.screen === 'intro') leave(); else if (run.finished !== null) g.setScreen('end');
  }} />;
  const hints = (label: string, station = 'next') => {
    const tips = known?.tips[station === 'next' ? 'next:' + stageOf(g.episode, known) : station]?.lines ?? [];
    return <>
      {tips.map((tip, i) => <div className="hs-tip" key={tip}><img src={art(`c1-${voices[i]!}0`)} alt="" /><p><b>{castName(voices[i]!, cast)}</b>{names(tip)}</p></div>)}
      {tips.length < 3 && <button className={sheet ? 'secondary-button' : 'primary-button'} disabled={busy} onClick={() => void g.advise(station)}>
        <Icon name="hint" size={24} />{tips.length ? '한 번 더 물어보기' : label}　+{HINT_MS / 1000}초</button>}
    </>;
  };
  const title = sheet ? sheet.title : panel === 'show' ? castName(g.partner, cast) + '에게 보여 주기' : panel ? titles[panel as Sheet] : '';

  return <>
    {g.screen === 'intro' && <div className={'hs-play ' + level.art + 'floor'} data-notouchfx />}
    {g.screen === 'intro' && issue && <div role="alert" className="eg-error">{issue}<button onClick={leave}>첫 화면으로</button></div>}
    {g.screen === 'play' && known && <div className={'hs-play ' + level.art + 'floor' + (script || panel ? ' talking' : '')} data-notouchfx>
      {children}
      <header className="eg-bar">
        <button className="eg-tool eg-place" aria-label="설정 및 나가기" onClick={() => open('settings')}><Icon name="gear" size={28} /><span>{level.rooms.find(r => r.id === g.room)!.name}</span></button>
        <Timer run={known} offset={offset} />
        <div className="eg-tools">
          <button className="eg-tool" onClick={() => open('hint')}><Icon name="hint" size={30} />힌트</button>
          <button className="eg-tool" onClick={() => open('bag')}><Icon name="bag" size={30} />가방</button>
        </div>
      </header>
      <div className="eg-objective" aria-live="polite"><Icon name="star" size={18} />{names(goal)}</div>
    </div>}
    {drawn && g.screen !== 'end' && <Talk script={drawn} series={level.art} names={names} who={id => castName(id, cast)} busy={busy} play={play} size={g.setLift} />}

    {g.screen === 'end' && <Finale episode={g.episode} state={state!} picture={end.picture} alt={end.alt}
      title={end.title} soon={end.soon} again={again} ranking={ranking} home={leave} choose={choose}>{end.text}</Finale>}
    {!panel && failure}

    {panel && <Modal title={title} close={close} busy={busy}>
      <fieldset className={'eg-content' + (sheet?.side ? ' hs-side' : '')} disabled={!!error}>
        {panel === 'settings' && <Settings sounds={sounds} leave={leave} close={() => open(null)} />}
        {panel === 'hint' && <><p className="eg-caption">{names(goal)}</p>{hints('친구들에게 물어보기')}<small>열어 본 힌트는 다시 봐도 무료예요.</small></>}
        {panel === 'show' && <><p>무엇을 보여 줄까?</p><div className="hs-things">{mine.map(t => <button key={t.id} type="button" disabled={busy} onClick={() => show(t.id)}>
          <Icon name={t.icon} size={64} /><b>{t.name}</b><small>{t.note}</small></button>)}</div></>}
        {panel === 'bag' && <>
          <div className="hs-tabs" role="tablist">{([['things', '물건'], ['notes', '수첩'], ['plan', '약도']] as const).map(([id, label]) =>
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); play('paper'); }}>{label}</button>)}</div>
          {tab === 'things' && <><div className="hs-things">{mine.filter(t => !t.fact).map(t => t.look
            ? <button key={t.id} type="button" onClick={() => { open(null); t.look!(); }}><Icon name={t.icon} size={64} /><b>{t.name}</b><small>눌러서 살펴보기</small></button>
            : <div key={t.id}><Icon name={t.icon} size={64} /><b>{t.name}</b><small>{t.note}</small></div>)}</div>
            <p className="eg-caption">누구와 이야기할 때든 물건을 보여 줄 수 있어요.</p></>}
          {tab === 'notes' && <div className="hs-notes">
            {diary}
            {(['talk', 'thing'] as const).map(from => {
              const list = notes.filter(n => n.from === from && has(n.id));
              return <section key={from}><h3>{from === 'talk' ? '들은 말' : '본 것'}</h3>
                {list.length ? list.map(n => <p key={n.id} className={from}><b>{names(n.title)}</b>{names(n.text)}</p>) : <p className="eg-caption">아직 적은 것이 없어요.</p>}</section>;
            })}
          </div>}
          {tab === 'plan' && <Plan g={g}>{pins}</Plan>}
        </>}
        {sheet?.body(hints)}
      </fieldset>
      {issue && <p role="alert" className="eg-issue">{issue}</p>}
      {failure}
    </Modal>}
  </>;
}

function Plan<Panel extends string>({ g, children }: { g: Game<Panel>; children?: ReactNode }) {
  const { level, visited, room } = g, [w, h] = level.floor.size, at = g.walk.current?.at();
  const spot = ([x, y]: readonly [number, number]) => ({ left: x / w * 100 + '%', top: y / h * 100 + '%' });
  return <div className={'hs-plan ' + level.art + 'floor'}><img src={art((level.painting ?? level.art) + 'plan')} alt="약도" />
    {level.rooms.map(r => <span key={r.id} className={r.id === room ? 'here' : visited.includes(r.id) ? '' : 'unseen'} style={spot(r.pin)}>{visited.includes(r.id) ? r.name : '?'}</span>)}
    {children}
    {at && <img className="hs-here" src={art('courier0')} alt="지금 있는 곳" style={spot(at)} />}</div>;
}
