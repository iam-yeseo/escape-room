import type { CSSProperties } from 'react';
import { pivots, questions, sunlight, type Walls } from '../../../shared/puzzles/showroom';
import { art } from '../pictures';
import { gx, gy, propsAt } from './ep08';
import type { Point, Rect } from './walk';

/** The devices of episode 8: a model that shows the next room the wrong way round, and the questions a friend may ask. */
const HEIGHT = 492, HALF = 5;
/** Sunlight on the floor of the room, in the map's own scale. */
export const beams = (walls: Walls, mirror: number): Rect[] => {
  const path = sunlight(walls, mirror), row = path.filter(([, r]) => r === path[0]![1]), [last] = row[row.length - 1]!, turned = path.length > row.length;
  const end = last === 4 ? (gx[4]! + gx[5]!) / 2 : gx[last + 1]! - 8, [, r] = path[path.length - 1]!, across: Rect = [gx[0]! + 12, HEIGHT - HALF, end, HEIGHT + HALF];
  return turned ? [across, r < 1 ? [end - HALF, 292, end + HALF, HEIGHT] : [end - HALF, HEIGHT, end + HALF, gy[r + 1]! - (r < 4 ? 58 : 6)]] : [across];
};
const LEFT = 756, TOP = 140, WIDE = 700, TALL = 826;
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({ left: (x - LEFT) / WIDE * 100 + '%', top: (y - TOP) / TALL * 100 + '%',
  ...(w === undefined ? {} : { width: w / WIDE * 100 + '%', height: h! / TALL * 100 + '%' }) });
export function Model({ walls, mirror, sun, moru, goi, busy, turn }: { walls: Walls; mirror: number; sun: boolean; moru: Point | undefined; goi: readonly number[] | null; busy: boolean; turn: (wall: number) => void }) {
  return <div className="c8-model" role="group" aria-label="견본관 모형, 좌우가 뒤집혀 있다" style={{ backgroundImage: `url("${art('c8-map')}")` }}>
    <img src={art('c8-i-flowers')} alt="" style={at(962, 236, 58, 66)} />
    {sun && beams(walls, mirror).map(([x1, y1, x2, y2], i) => <i key={i} className="c8-beam" style={at(x1, y1, x2 - x1, y2 - y1)} />)}
    <img src={art('c8-i-lamp')} alt="" style={at(764, 456, 52, 62)} />
    {propsAt(walls, mirror).sort((a, b) => a.foot - b.foot).map(p => <img key={p.id} className={p.look} src={art(p.art)} alt="" style={{ ...at(p.x, p.foot - p.tall, p.wide, p.tall), zIndex: 10 }} />)}
    {moru && moru[0] > LEFT && <img className="doll" src={art('c8-i-moru')} alt="지금 모루가 있는 곳" style={at(...moru)} />}
    {goi && <img className="doll" src={art('c8-i-goi')} alt="지금 고이 실장이 있는 곳" style={at(goi[0]!, goi[1]!)} />}
    {pivots.map(([c, r], i) => <button key={i} type="button" className="turn" disabled={busy} aria-label={`${i + 1}번 벽 돌리기, 지금 ${walls[i] ? '세로' : '가로'}`} style={at(gx[c]!, gy[r]! - 48)} onClick={() => turn(i)}><b>{i + 1}</b></button>)}
  </div>;
}
export const Asking = ({ busy, submit }: { busy: boolean; submit: (which: number) => void }) =>
  <div className="c8-asks">{questions.map((q, i) => <button key={q} type="button" disabled={busy} onClick={() => submit(i)}>“{q}”</button>)}</div>;
