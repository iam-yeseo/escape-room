import { useImperativeHandle, useState, type Ref } from 'react';
import { art, hasArt } from '../pictures';

export type Facing = 'up' | 'down' | 'left' | 'right';
export type Pose = { direction: Facing; frame: number };
const offsets: Record<Facing, number> = { down: 0, right: 3, left: 3, up: 6 };

/** The walker. Its picture changes several times a second, so it is drawn apart from the map. */
export function Courier({ hero, turn }: { hero: Ref<HTMLDivElement>; turn: Ref<(pose: Pose) => void> }) {
  const [pose, setPose] = useState<Pose>({ direction: 'down', frame: 0 });
  useImperativeHandle(turn, () => setPose, []);
  const standing = offsets[pose.direction], drawn = hasArt('courier' + (standing + pose.frame));
  const sprite = drawn ? standing + pose.frame : hasArt('courier' + standing) ? standing : 0;
  return <div ref={hero} className={'eg-courier facing-' + pose.direction} aria-label="배달부 모루" role="img">
    <div>
      <img src={art('courier' + sprite)} alt="" />
      {drawn && pose.frame === 2 && pose.direction !== 'left' && pose.direction !== 'right' &&
        <img className="eg-stride" src={art('courier' + sprite)} alt="" />}
    </div>
  </div>;
}
