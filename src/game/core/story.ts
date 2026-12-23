// Plays a dream: lines, choices, goals and what ends a beat. The place itself is made by the stage.
import type { Beat, Choice, Dream, Line } from '../types';
import { SAVE, keep } from './save';
import { sound, type Sound } from './audio';

export interface DreamFile { default: Dream; asides?: Record<string, Line[]>; hints?: Record<string, string[]> }
export interface Hooks {
  /** say one line; blocking waits for the player, otherwise it goes on by itself */
  say(l: Line, blocking: boolean, stop: () => boolean, stay: boolean): Promise<void>;
  choose(c: Choice[], stop: () => boolean): Promise<number>;
  goal(goal: string | null, how?: string): void;
  hint(text: string): void;
  /** may take a moment, the beat waits for it */
  before(beat: Beat): void | Promise<void>; begin(beat: Beat): void; line(l: Line, i: number, beat: string): void; pick(beat: string, i: number, c: Choice): void | Promise<void>; pose(who: string, pose: string): void;
  inside(spot: string): boolean;
  /** true while people talk and the bed should wait */
  talking(on: boolean): void;
  end(d: Dream): void;
}
class Stop extends Error {}
const WIN = /^(talk|choice|reach:[\w-]+|flag:[\w-]+|(?:count:)?[\w-]+\s*(?:>=|=|>)\s*\d+)$/;

export class Story {
  /** no progress for a long time: offer help */
  stuck = false;
  dream: Dream | null = null; now: Beat | null = null; choosing = false;
  // A short aside can be cut off when the next step starts speaking.
  private speech = 0;
  private part = ''; private file: DreamFile | null = null; private n = new Map<string, number>(); private run = 0; private time = 0; private hinted = 0; private told = new Set<string>(); private busy = false; private queue: Line[][] = []; private picked: ((i: number) => void) | null = null; private open: Choice[] = [];
  constructor(private h: Hooks) {}
  get beat() { return this.now?.id ?? ''; }
  get(name: string) { return this.n.get(name) ?? 0; }
  count(what: string, by = 1) { this.n.set(what, this.get(what) + by); this.time = 0; this.stuck = false; this.hinted = 0; }
  flag(name: string, on = true) { this.n.set(name, on ? 1 : 0); }
  stop() { this.run++; this.dream = this.now = this.file = null; this.busy = this.stuck = false; this.open = []; this.choosing = false; this.picked = null; this.queue = []; this.h.talking(false); this.h.goal(null); }

  async play(file: DreamFile, from?: string) {
    const my = ++this.run, d = file.default, live = () => { if (my !== this.run) throw new Stop(); }; this.file = file; this.dream = d; this.n.clear(); this.told.clear(); this.busy = false; this.queue = []; this.part = 'intro';
    try {
      // Remember the dream even if the visitor leaves before the first dialogue ends.
      if (!from && d.beats.length) { SAVE.at = { dream: d.id, beat: d.beats[0].id }; keep(); }
      let b: Beat | undefined = from ? d.beats.find((x) => x.id === from) : undefined; if (!b) { await this.talk(d.intro, true, my); live(); b = d.beats[0]; }
      while (b) {
        this.now = b; this.stuck = false; this.time = 0; this.hinted = 0; SAVE.at = { dream: d.id, beat: b.id }; keep(); this.part = b.id; this.busy = true; await this.h.before(b); live(); this.busy = false; this.h.begin(b); this.h.goal(b.goal, b.how);
        const win = WIN.test(b.win) ? b.win : b.choices?.length ? 'choice' : 'talk', talk = win === 'talk' || win === 'choice'; let next: string | undefined = b.next, off = false; const cur: Beat = b;
        const lines = this.talk(b.lines, talk && !b.auto, my, () => off, !!b.choices?.length); if (talk) await lines; else lines.catch(() => {}); live();
        let left = b.choices ?? [];
        while (left.length) {
          this.choosing = true; this.open = left; this.h.talking(true); const i = await Promise.race([this.h.choose(left, () => my !== this.run || this.open !== left), new Promise<number>((r) => { this.picked = r; })]); live(); this.picked = null; this.choosing = false; this.h.talking(false); const c = left[i], all = b.choices!.indexOf(c); this.open = []; live();
          const again = this.effect(c.effect); sound.fx('pop'); this.busy = true; await this.h.pick(b.id, all, c); live(); this.busy = false; if (c.reply) { await this.talk(c.reply, true, my); live(); }
          if (again) { left = left.filter((x) => x !== c); continue; } next = c.goto ?? next; break;
        }
        while (!(win === 'talk' || win === 'choice' || this.won(win))) { await new Promise((r) => setTimeout(r, 60)); live(); } off = true;
        if (next === 'end') break; const at: number = d.beats.indexOf(cur); b = next ? d.beats.find((x) => x.id === next) : d.beats[at + 1]; if (next && !b) console.warn(`dream ${d.id}: no beat called ${next}`);
      }
      this.now = null; this.h.goal(null); this.part = 'end'; await this.talk(d.end, true, my); live(); if (!SAVE.done.includes(d.id)) SAVE.done.push(d.id); SAVE.at = null; keep(); this.h.end(d);
    } catch (e) { if (!(e instanceof Stop)) throw e; }
  }
  private async talk(lines: Line[], blocking: boolean, my: number, off: () => boolean = () => false, ask = false) {
    if (!lines.length) return; const speech = ++this.speech, stop = () => my !== this.run || speech !== this.speech || off(); this.busy = true; if (blocking) this.h.talking(true);
    for (let i = 0; i < lines.length && !stop(); i++) { this.h.line(lines[i], i, this.part); await this.h.say(lines[i], blocking, stop, ask && i === lines.length - 1); }
    if (my === this.run && speech === this.speech) { this.busy = false; if (blocking && !ask) this.h.talking(false); } if (my !== this.run) throw new Stop();
  }
  private effect(e?: string) {
    let again = false;
    for (const w of (e ?? '').split(/\s+/).filter(Boolean)) {
      const m = /^([\w-]+)([+-]|=)(\d+)$/.exec(w); if (m) { this.n.set(m[1], m[2] === '=' ? +m[3] : this.get(m[1]) + (m[2] === '+' ? 1 : -1) * +m[3]); continue; }
      const [k, a, b] = w.split(':'); if (k === 'flag') this.flag(a); else if (k === 'pose') this.h.pose(a, b); else if (k === 'sound') sound.fx(a as Sound); else if (k === 'retry') again = true;
    }
    return again;
  }
  private won(w: string) { if (w.startsWith('reach:')) return this.h.inside(w.slice(6)); if (w.startsWith('flag:')) return this.get(w.slice(5)) > 0; const m = /^(?:count:)?([\w-]+)\s*(>=|=|>)\s*(\d+)$/.exec(w)!; return m[2] === '>' ? this.get(m[1]) > +m[3] : this.get(m[1]) >= +m[3]; }
  /** pick a choice from outside, for example with the game button */
  pick(i: number) { if (this.open[i]) this.picked?.(i); }
  get choices() { return this.choosing ? this.open : []; }
  /** a small reaction from the dream file */
  aside(key: string, again = false) { const L = this.file?.asides?.[key]; if (!L || (!again && this.told.has(key))) return; this.told.add(key); void this.say(L); }
  async tell(key: string) { const L = this.file?.asides?.[key]; if (L) await this.talk(L, true, this.run); }
  /** extra lines that do not stop the game */
  async say(L: Line[]) { if (this.busy || this.choosing) { this.queue.push(L); return; } const my = this.run; try { await this.talk(L, false, my); } catch { /* another dream began */ } }
  update(dt: number) {
    if (!this.now) return; if (!this.busy && !this.choosing && this.queue.length) void this.say(this.queue.shift()!);
    if (this.busy || this.choosing) return; this.time += dt; if (this.time > 35) this.stuck = true; const H = this.file?.hints?.[this.now.id]; if (!H) return;
    if (this.hinted === 0 && this.time > 20 && H[0]) { this.hinted = 1; this.h.hint(H[0]); } else if (this.hinted === 1 && this.time > 45 && H[1]) { this.hinted = 2; this.h.hint(H[1]); }
  }
}
