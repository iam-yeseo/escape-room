import { useEffect, useState } from 'react';
import { formatClock, score, type EscapeRun } from '../../shared/escape';
import { Icon } from './Icon';

// Drawn once a second, as the second turns. The result shows the exact time.
export function Timer({ run, offset }: { run: EscapeRun; offset: number }) {
  const [shown, show] = useState(() => score(run, Date.now() + offset));
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const ms = score(run, Date.now() + offset);
      show(ms);
      timer = window.setTimeout(tick, 1000 - ms % 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [run, offset]);
  return <time className="eg-time"><Icon name="time" size={24} />{formatClock(shown)}</time>;
}
