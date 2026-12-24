import { art } from './pictures';

export function Icon({ name, label = '', size = 32 }: { name: string; label?: string; size?: number }) {
  return <img className="eg-icon" draggable={false} src={art(name)} width={size} height={size} alt={label} />;
}
