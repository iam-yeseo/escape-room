import { Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import type { Names } from '../../shared/escape';
import { chapterOf, chapters, type Episode } from '../../shared/season';
import { reduced } from '../motion';
import { useSounds, type Sounds } from './audio';
import { Door, Lights, loadDoor, useArrival } from './Entrance';
import { LoadBoundary, lazyScreen } from './Loading';
import { Failure, FrontPage, gameTitle, Guide, Modal, NameForm, Ranking, Settings } from './Panels';
import { useSave, type Save } from './save';
import './escape.css';

/** What an episode is given once its door opens. */
export interface Stage {
  save: Save; sounds: Sounds; names: Names;
  /** Null picks up the saved run. Otherwise a new one begins, under this name. */
  entry: { name?: string } | null;
  /** The door is still closing or closed: nobody speaks yet. */ shut: boolean;
  leave: () => void; again: () => void; ranking: () => void; choose: (id: Episode) => void;
}
// One file per episode, so a visit downloads only the one it plays.
const play = (load: () => Promise<{ default: ComponentType<Stage> }>) => { const Play = lazyScreen(load); return { fetch: Play.fetch, Play }; };
const files: Record<Episode, ReturnType<typeof play>> = { 101: play(() => import('./house/Episode1')), 102: play(() => import('./house/Episode2')),
  103: play(() => import('./house/Episode3')), 104: play(() => import('./house/Episode4')),
  105: play(() => import('./house/Episode5')),
  106: play(() => import('./house/Episode6')), 107: play(() => import('./house/Episode7')),
  108: play(() => import('./house/Episode8')), 109: play(() => import('./house/Episode9')), 110: play(() => import('./house/Episode10')) };

const key = 'escape.last';
export default function EscapeGame() {
  const [episode, setEpisode] = useState<Episode>(() => {
    // Whatever else is kept here is not an episode.
    try { return chapters.find(c => String(c.id) === localStorage.getItem(key))?.id ?? chapters[0].id; } catch { return chapters[0].id; }
  });
  const choose = useCallback((id: Episode) => {
    try { localStorage.setItem(key, String(id)); } catch { /* optional */ }
    setEpisode(id);
  }, []);
  const sounds = useSounds(episode);
  // The first page arrives, every later one is turned to.
  const seen = useRef(false);
  useEffect(() => { seen.current = true; }, []);
  // Remount to drop the other episode's requests, sheets and screen.
  return <EpisodeGame key={episode} episode={episode} choose={choose} sounds={sounds} turned={seen.current} />;
}

const titles = { name: '방명록에 이름 남기기', restart: '처음부터 시작할까?', ranking: '시간 랭킹', settings: '소리', guide: '게임 방법' };

function EpisodeGame({ episode, choose, sounds, turned }: { episode: Episode; choose: (id: Episode) => void; sounds: Sounds; turned: boolean }) {
  const chapter = chapterOf(episode), { fetch, Play } = files[episode];
  const save = useSave(episode, () => sounds.play('oops'));
  const { state, busy, error } = save, run = state?.run, active = !!run && run.finished === null;
  const [panel, open] = useState<keyof typeof titles | null>(null);
  const [inside, enter] = useState<{ entry: Stage['entry']; turn: number } | null>(null);
  const [opening, setOpening] = useState(false);
  /** What covers the change between the front page and the episode. */
  const [way, setWay] = useState<{ by: 'door' | 'lights'; entry: Stage['entry']; open: boolean; turn: number } | null>(null);
  const root = useRef<HTMLElement>(null);
  useArrival(root, turned ? 'turn' : 'appear');

  useEffect(() => { if (state) sounds.load(inside || way ? 'room' : 'menu'); }, [!state, !inside && !way]);
  // Fetched behind the front page, so the door opens at once. A failure is met again, and shown, on entering.
  useEffect(() => { if (state) { void fetch().catch(() => {}); loadDoor(episode); } }, [!state, fetch]);

  function go(entry: Stage['entry']) {
    if (way?.by === 'door' && !way.open) return;
    open(null); save.setIssue(''); sounds.setActive(true);
    // A new story comes in by its door. A saved one is only lit again, and so is anyone who asked for less movement.
    const by = entry && !reduced() ? 'door' : 'lights';
    setWay(last => ({ by, entry, open: false, turn: (last?.turn ?? 0) + 1 }));
    if (by === 'lights') step(entry);
  }
  const step = (entry: Stage['entry']) => enter(last => ({ entry, turn: (last?.turn ?? 0) + 1 }));
  const leave = () => { sounds.setActive(false); enter(null); setWay(last => ({ by: 'lights', entry: null, open: true, turn: (last?.turn ?? 0) + 1 })); };
  async function ranking() {
    setOpening(true);
    if (await save.load()) open('ranking');
    setOpening(false);
  }
  return createPortal(<section ref={root} className="eg" aria-label={gameTitle} onPointerDown={sounds.unlock} onPointerUp={sounds.unlock} onKeyDown={sounds.unlock}
    onClickCapture={e => { if ((e.target as Element).closest('.primary-button, .secondary-button, .eg-tool, .eg-shelf button, .setting-row, .hs-choices button')) sounds.play('tap'); }}>
    {!inside && <FrontPage episode={episode} choose={choose} state={state}
      show={open} ranking={ranking} sound={sounds.prefs.music || sounds.prefs.effects ? '켜짐' : '꺼짐'} disabled={!state || opening}
      actions={!error && <>
        {active && <button className="secondary-button" aria-label="처음부터 시작" onClick={() => open('restart')}>처음부터</button>}
        <button className="primary-button" disabled={!state || opening} onClick={() => active ? go(null) : open('name')}>
          {!state ? '준비 중…' : active ? '이어하기' : run ? '다시 도전' : chapter.enter}</button>
      </>}>
      <Failure save={save} />
    </FrontPage>}
    {inside && state && <LoadBoundary><Suspense fallback={<div className="eg-checking" role="status">문을 여는 중…</div>}>
      <Play key={inside.turn} save={save} sounds={sounds} names={state.names} entry={inside.entry} shut={way?.by === 'door' && !way.open}
        leave={leave} again={() => go({ name: run?.name })} ranking={ranking} choose={choose} />
    </Suspense></LoadBoundary>}
    {way?.by === 'door' && <Door key={way.turn} episode={episode} ready={fetch} sound={sounds.play} dark={() => step(way.entry)}
      open={() => setWay(now => now && { ...now, open: true })} done={() => setWay(null)} />}
    {way?.by === 'lights' && <Lights key={way.turn} done={() => setWay(null)} />}
    {panel && (state || panel === 'guide' || panel === 'settings') && <Modal title={titles[panel]} close={() => open(null)} busy={busy}>
      <div className="eg-content">
        {panel === 'name' && <NameForm previous={run?.name} start={name => go({ name })} />}
        {panel === 'restart' && <>
          <p>이 편의 진행 기록이 사라지고 처음부터 시작해요.<br />최고 기록은 그대로 남아요.</p>
          <button className="primary-button" onClick={() => go({ name: run?.name })}>처음부터 시작</button>
          <button className="eg-link" onClick={() => open(null)}>취소</button>
        </>}
        {panel === 'ranking' && state && <Ranking episode={episode} state={state} />}
        {panel === 'guide' && <><Guide /><button className="primary-button" onClick={() => open(null)}>알겠어요</button></>}
        {panel === 'settings' && <Settings sounds={sounds} close={() => open(null)} />}
      </div>
    </Modal>}
  </section>, document.body);
}
