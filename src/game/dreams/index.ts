// Everything the engine needs from the script. Import from here, not from the single files.
import type { Dream, Line } from '../types';
import * as opening from './opening';
import * as hub from './hub';
import * as monster from './monster';
import * as exam from './exam';
import * as socks from './socks';
import * as slide from './slide';
import * as traffic from './traffic';
import * as crossing from './crossing';
import * as road from './road';
import * as sea from './sea';
import * as robots from './robots';
import * as sun from './sun';
import * as hill from './hill';
import * as morning from './morning';

interface Script { default: Dream; asides: Record<string, Line[]>; hints: Record<string, string[]> }
const all: Script[] = [opening, hub, monster, exam, socks, slide, traffic, crossing, road, sea, robots, sun, hill, morning];

/** in the order of the list */
export const DREAMS: Dream[] = all.map((s) => s.default);
/** ASIDES[dream][event]: small reactions the stage asks for when something happens. Never needed to finish a dream. */
export const ASIDES: Record<string, Record<string, Line[]>> = Object.fromEntries(all.map((s) => [s.default.id, s.asides]));
/** HINTS[dream][beat] = [after 20 seconds without progress, after 45 seconds] */
export const HINTS: Record<string, Record<string, string[]>> = Object.fromEntries(all.map((s) => [s.default.id, s.hints]));
export { cast as CAST, order as ORDER, tour as TOUR } from './hub';
export { UI } from './ui';
