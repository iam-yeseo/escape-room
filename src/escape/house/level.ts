import type { Guest, Speaker } from '../../../shared/case';
import type { Floor, Point, Rect } from './walk';

export interface Place { id: string; name: string; room: string; mark: Point; stand: Point; who?: Guest; /** Another spot it can be reached from. */ also?: Point; /** What is done there, when it is not looked at: a sign over it, and the name says the rest. */ sign?: string }
export const place = (id: string, name: string, room: string, mark: Point, stand: Point, who?: Guest): Place => ({ id, name, room, mark, stand, who });
/** Something that stands on the floor and can move: its picture, the left end and the height of its foot, and its size. */
export interface Prop { id: string; art: string; x: number; foot: number; wide: number; tall: number; look?: string }
export interface Room { id: string; name: string; at: Rect; pin: Point }
/** One floor of the building: its painting, and where everything in it is on the painting's own scale. */
export interface Level {
  /** The first part of the names of its pictures. `<art>map` is the painting. */
  art: string;
  /** Another episode's painting, for a place that is visited twice. */
  painting?: string;
  floor: Floor;
  /** Pieces of the painting that hide whoever is behind them: where their back stands on the floor, then the outline. */
  front: [number, Point[]][];
  rooms: Room[];
  /** The room that begins where no other one does. */
  hall: string;
  /** Rooms that stay dark until they are entered or lit. */
  dark: Partial<Record<string, Rect>>;
  places: Place[];
  /** How tall everybody is drawn. */
  tall: Partial<Record<Guest, number>>;
  start: Point;
  /** Where the walker is brought back to after being caught. */
  returned: Point;
  waiting: string;
}
/** The picture of a face. Each belongs to the episode in which its owner first appears. */
const debut: Partial<Record<Speaker, string>> = { han: 'c2-', dam: 'c3-', mun: 'c4-', ahn: 'c5-', bit: 'c7-', nam: 'c8-', oh: 'c9-' };
export const faceArt = (who: Speaker, face: number) => (debut[who] ?? 'c1-') + who + face;
export const mapArt = ({ painting, art }: Level) => (painting ?? art) + 'map';
