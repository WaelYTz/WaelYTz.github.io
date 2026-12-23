// Everything a dream needs to build its place and its rules. How to use it, with a small example: src/game/ENGINE.md; a finished stage to copy from: stages/hill/index.ts
import * as T from 'three';
import { Geo, PAT, V, clamp, ease, rng, wrap, type P3, type RGB } from '../gfx/geo';
import { INK, type Palette, U } from '../gfx/ink';
import { Copies, type Copy } from '../gfx/copies';
import type { Gfx, Lamp, Shade } from '../gfx/render';
import { Signs } from '../gfx/things';
import type { Bed } from '../core/bed';
import type { Camera, Shot } from '../core/camera';
import { World, type Body, type Dark, type GroundPlan, type Solid } from '../core/world';
import { sound, type Sound, type Tune } from '../core/audio';
import type { Choice, Line } from '../types';

export interface Scene {
  /** where the bed starts: x, z, direction (0 looks towards +z, Math.PI towards -z) */
  start: [number, number, number];
  /** Optional scene before the opening narration. */
  bedtime?(): { play(): Promise<void>; finish(): void };
  /** every frame, dt in seconds */
  update?(dt: number, t: number): void;
  /** something that has to happen before the lines of a beat: the story waits for it */
  before?(beat: string): void | Promise<void>;
  /** a beat begins */
  beat?(id: string): void;
  /** somebody begins to say a line; beat is 'intro' or 'end' for the lines before and after the beats */
  line?(line: Line, index: number, beat: string): void;
  /** a choice was picked; the story waits until this is done */
  pick?(beat: string, index: number, choice: Choice): void | Promise<void>;
  /** from an effect such as 'pose:monster:happy'; actors also get it as actor.pose */
  pose?(who: string, pose: string): void;
  /** the one game button: what it says and does right now, or null */
  action?(): { label: string; /** a small second line */ sub?: string; act: () => void } | null;
  /** Return true when the scene used the tap, so the bed doesn't walk there too. */
  tap?(x: number, y: number): boolean;
  groundTap?(x: number, z: number): boolean;
  /** plays this beat by itself with the real controls: for the test robot. Not needed for talk, choice and reach */
  bot?(beat: string): void | Promise<void>;
  dispose?(): void;
}
export interface StageDef {
  /** the same as the id of the dream in src/game/dreams/<id>.ts */
  id: string;
  palette?: 'calm' | 'odd' | 'grand' | Palette | ((card: string) => Palette);
  /** calm: asleep, odd: memory, grand: ego. Follows the mood of the dream when left out */
  tune?: Tune;
  build(k: Kit): Scene | Promise<Scene>;
}
/** only here so that the editor helps you */
export const stage = (d: StageDef) => d;

export interface Place {
  x?: number; z?: number; /** above the ground */ y?: number; yaw?: number; s?: number;
  /** you cannot walk through it: how wide (radius); the camera also stays out when it is higher than 1.5 (h) */
  solid?: number; h?: number;
  /** radius of the drawn shadow, only for things that move; still things use darks in k.ground() */
  shade?: number;
}

export interface ActorOpts extends Place { /** the shape, looking towards +z */ look: Geo | T.Object3D; /** how high the mouth is, for the speech bubble */ head: number; /** walks in little hops this high */ hop?: number }
export type Side = 'back' | 'front' | 'left' | 'right';
/** somebody who stands in the dream, can be looked at, walks and talks */
export class Actor {
  readonly g = new T.Group();
  /** holds the look; wobble, hop and grow move this one */
  readonly body = new T.Group();
  x = 0; z = 0; y = 0; yaw = 0;
  /** true while it rides on the bed: k.carry(actor) */
  held = false;
  /** the last pose from the story, such as 'happy' */
  pose = '';
  /** 0..1, moves while this one is speaking: open the mouth with it */
  talk = 0;
  /** true while walking */
  busy = false;
  shade: Shade | null = null; head: number; hop: number;
  private to: { x: number; z: number; v: number; done: () => void } | null = null; private want: number | null = null; private step = 0; private jump = 0; private jv = 0;
  constructor(readonly id: string, o: ActorOpts, private W: World) {
    this.head = o.head; this.hop = o.hop ?? 0.22; this.x = o.x ?? 0; this.z = o.z ?? 0; this.y = o.y ?? 0; this.yaw = o.yaw ?? 0; this.g.scale.setScalar(o.s ?? 1); this.g.add(this.body); this.body.add(o.look instanceof Geo ? o.look.mesh(INK.solid) : o.look); this.sync();
  }
  /** walk there; the promise is done on arrival */
  go(x: number, z: number, v = 2.4) { this.to?.done(); this.want = null; return new Promise<void>((done) => { this.to = { x, z, v, done }; this.busy = true; }); }
  /** turn towards a point */
  face(x: number, z: number) { this.want = Math.atan2(x - this.x, z - this.z); }
  /** used by the line of ducklings */
  stride(d: number) { this.step += d * 0.62; this.busy = true; this.lift = Math.abs(Math.sin(this.step * Math.PI)) * this.hop; }
  rest() { this.busy = false; this.step = 0; this.lift = 0; }
  private lift = 0;
  /** jump up once */
  leap(v = 4) { if (this.jump <= 0.01) this.jv = v; }
  /** where the words come from */
  mouth(to = V()) { if (this.held) { this.g.getWorldPosition(to); to.y += this.head * this.g.scale.y; return to; } return to.set(this.x, this.W.H(this.x, this.z) + this.y + this.jump + this.head * this.g.scale.y, this.z); }
  update(dt: number) {
    if (this.held) return; let up = 0;
    if (this.to) {
      const dx = this.to.x - this.x, dz = this.to.z - this.z, l = Math.hypot(dx, dz), d = this.to.v * dt; this.yaw += wrap(Math.atan2(dx, dz) - this.yaw) * ease(9, dt);
      if (l <= d) { this.x = this.to.x; this.z = this.to.z; const f = this.to.done; this.to = null; this.busy = false; this.step = 0; f(); } else { this.x += (dx / l) * d; this.z += (dz / l) * d; this.step += dt * (1.6 + this.to.v * 0.5); up = Math.abs(Math.sin(this.step * Math.PI)) * this.hop; }
    } else if (this.want != null) this.yaw += wrap(this.want - this.yaw) * ease(6, dt);
    this.jv -= 16 * dt; this.jump = Math.max(0, this.jump + this.jv * dt); if (this.jump === 0) this.jv = Math.max(0, this.jv); this.sync(up + this.lift);
  }
  private sync(up = 0) { this.g.position.set(this.x, this.W.H(this.x, this.z) + this.y + this.jump + up, this.z); this.g.rotation.y = this.yaw; if (this.shade) { this.shade.x = this.x; this.shade.z = this.z; } }
}

/** something to do next to a thing: the game button shows the label while the bed is near */
export interface Tap { label: string; x: number; z: number; r: number; act: () => void; off?: boolean }
type Thing = T.Object3D | Actor;
const bodyOf = (o: Thing) => (o instanceof Actor ? o.body : o);

/** a thing that says something when you tap it or come close */
export interface Notice { key: string; at: T.Vector3; r: number; /** also when the bed comes this close, once */ near?: number; seen?: boolean }
export interface StoryPort { count(what: string, by?: number): void; flag(name: string, on?: boolean): void; get(name: string): number; aside(key: string, again?: boolean): void; /** an aside that the story waits for: await it in before() or pick() */ tell(key: string): Promise<void>; say(lines: Line[]): Promise<void>; pick(i: number): void; readonly beat: string; readonly choosing: boolean }

export class Kit {
  readonly root = new T.Group();
  readonly signs = new Signs();
  readonly actors: Record<string, Actor> = {};
  readonly notices: Notice[] = [];
  world!: World;
  /** random numbers that are the same on every visit */
  readonly rnd = rng(7);
  private crowd: Copies[] = []; private jobs = new Set<{ t: number; d: number; f: (k: number) => void; done: () => void }>(); private lamps: Lamp[] = []; private shades: Shade[] = []; private bits: { m: T.Mesh; v: T.Vector3; life: number }[] = []; private geos = new Set<T.BufferGeometry>(); private sheet: T.CanvasTexture | null = null;
  calm = false; held = false;
  private taps: Tap[] = []; private line: { a: Actor; gap: number }[] = []; private trail: { x: number; z: number }[] = []; private riding = new Set<T.Object3D>();
  /** the bed walks there by itself, round things, with the real controls: for bot() and little scenes */
  walk: (x: number, z: number, near?: number, run?: boolean) => Promise<void> = () => Promise.resolve();
  /** the dream you came from, a way into another one, and a way to change the place while the story goes on */
  from = ''; /** only for the postcard stage: whose picture it is */ card = ''; visit: (id: string) => void = () => {}; become: (id: string, colour?: string) => Promise<void> = () => Promise.resolve();
  private walls: { g: T.Group; x: number; z: number; nx: number; nz: number }[] = [];

  constructor(readonly gfx: Gfx, readonly bed: Bed, readonly cam: Camera, readonly story: StoryPort) {}

  /** call this first: the ground, its paths, and drawn shadows under things that never move */
  ground(p: GroundPlan) { this.world = new World(p); this.root.add(this.world.ground); return this.world; }
  /** four walls. A wall is hidden while the camera is behind it. Each one is a group: x runs along the wall, y up, +z into the room, 0 is its middle on the floor;
   *  add windows, doors and pictures to it. holes: { back: [{ x, y, w, h }] }, x and y are the middle and the bottom of the hole */
  room(o: { x?: number; z?: number; w: number; d: number; h?: number; col?: string; pat?: number; trim?: string; holes?: Partial<Record<Side, { x: number; y: number; w: number; h: number }[]>> }) {
    const X = o.x ?? 0, Z = o.z ?? 0, h = o.h ?? 4.4, out = {} as Record<Side, T.Group>;
    ([['back', 0, -1, o.w], ['front', 0, 1, o.w], ['left', -1, 0, o.d], ['right', 1, 0, o.d]] as const).forEach(([side, sx, sz, L], n) => {
      const g = new Geo(), holes = o.holes?.[side] ?? [], cuts = [-L / 2, ...holes.flatMap((q) => [q.x - q.w / 2, q.x + q.w / 2]), L / 2].sort((a, b) => a - b), col = o.col ?? '#7c69dd', plate = (a: number, b: number, c: number, d: number) => { if (b - a > 0.01 && d - c > 0.01) { const f = g.u.length; g.set(col, 240 + n, o.pat ?? 0).grid(1, 1, (u, v) => [a + (b - a) * u, c + (d - c) * v, 0, [0, 0, 1]]); for (let i = f; i < g.u.length; i += 2) { g.u[i] = ((g.u[i] ? b : a) + L / 2) / 6; g.u[i + 1] = (g.u[i + 1] ? d : c) / 5; } } };
      for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1], q = holes.find((p) => p.x > a && p.x < b); if (q) { plate(a, b, 0, q.y); plate(a, b, q.y + q.h, h); } else plate(a, b, 0, h); if (!q || q.y > 0.3) g.set(o.trim ?? '#fff0dc', 244 + n, PAT.wood).push().mv((a + b) / 2, 0.16, 0.06).box(b - a, 0.32, 0.12, 0.03, 1).pop(); }
      g.set(o.trim ?? '#fff0dc', 248 + n, PAT.wood).push().mv(0, h, 0).box(L + 0.3, 0.2, 0.3, 0.06, 2).pop(); const G0 = (out[side] = new T.Group()); G0.position.set(X + (sx * o.w) / 2, 0, Z + (sz * o.d) / 2); G0.rotation.y = side === 'back' ? 0 : side === 'front' ? Math.PI : side === 'left' ? Math.PI / 2 : -Math.PI / 2; G0.add(g.mesh(INK.solid)); this.root.add(G0); this.walls.push({ g: G0, x: G0.position.x, z: G0.position.z, nx: -sx, nz: -sz });
    });
    return out;
  }
  /** put a shape or an object into the world, standing on the ground */
  add<O extends T.Object3D = T.Mesh>(what: Geo | O, p: Place = {}): O {
    const o = (what instanceof Geo ? what.mesh(INK.solid) : what) as O, x = p.x ?? 0, z = p.z ?? 0; o.position.set(x, this.world.H(x, z) + (p.y ?? 0), z); if (p.yaw != null) o.rotation.y = p.yaw; if (p.s != null) o.scale.setScalar(p.s); this.root.add(o);
    if (p.solid) this.solid({ x, z, r: p.solid, h: p.h ?? 1 }); if (p.shade) this.shade({ x, z, rx: p.shade, rz: p.shade, a: 0 }); return o;
  }
  /** only the "you cannot walk through here" part; set .off = true to open it later */
  solid(s: Solid) { this.world.solids.push(s); return s; }
  /** a drawn shadow that can move (at most 11 at a time) */
  shade(s: Shade) { this.shades.push(s); this.gfx.shades.push(s); return s; }
  /** the same shape many times: [x, z, size, turn, colour]; white parts of the shape take the colour */
  many(g: Geo, list: Omit<Copy, 'y'>[] | Copy[], o: { far?: number; ducks?: boolean } = {}) { const c = new Copies(g, list.map((p) => ({ ...p, y: 'y' in p ? (p as Copy).y : this.world.H(p.x, p.z) })), o.far ?? 200, o.ducks); this.crowd.push(c); this.root.add(c.group); return c; }
  /** warm light around a point: y above the ground, r how far it reaches (about 4.5) */
  lamp(x: number, z: number, y = 1.5, r = 4.6, col: RGB = [1, 0.74, 0.55]) { const l: Lamp = { at: this.world.on(x, z, y), r, col, on: 1 }; this.lamps.push(l); this.gfx.lamps.push(l); return l; }
  /** a named place, for win: 'reach:<name>' */
  spot(name: string, x: number, z: number, r = 2.2) { return (this.world.spots[name] = { x, z, r }); }
  /** something the bed can push around */
  push(id: string, what: Geo | T.Object3D, p: Omit<Body, 'id' | 'o'> & { s?: number; yaw?: number }) { const o = what instanceof Geo ? what.mesh(INK.solid) : what; if (p.s) o.scale.setScalar(p.s); if (p.yaw) o.rotation.y = p.yaw; this.root.add(o); const b: Body = { id, o, ...p }; this.world.bodies.push(b); return b; }
  /** somebody who can speak: the id is the `who` of the lines */
  actor(id: string, o: ActorOpts) { const a = new Actor(id, o, this.world); this.actors[id] = a; this.root.add(a.g); if (o.solid) this.solid({ x: a.x, z: a.z, r: o.solid, h: o.h ?? 2 }); if (o.shade) a.shade = this.shade({ x: a.x, z: a.z, rx: o.shade, rz: o.shade, a: 0 }); return a; }
  /** plays asides[key] when tapped (r is how big it is), or by itself when the bed comes near */
  notice(key: string, x: number, z: number, y = 0.8, r = 1, near?: number) { const n: Notice = { key, at: this.world.on(x, z, y), r, near }; this.notices.push(n); return n; }
  /** while the bed is within r of the place, the game button says label; pressing it runs act. Set .off = true to hide it */
  tap(label: string, x: number, z: number, r: number, act: () => void) { const t: Tap = { label, x, z, r, act }; this.taps.push(t); return t; }
  /** the bed folds its legs. When it is down, flag:lying is set */
  async lie() { this.bed.pose = 'lie'; this.fx('creak'); await this.wait(0.5); this.story.flag('lying'); }
  /** the bed gets up again; tall lifts it high enough for others to walk under it */
  async stand(tall = false) { this.story.flag('lying', false); this.bed.pose = tall ? 'tall' : 'stand'; this.fx('creak'); await this.wait(0.5); }
  /** an actor trails the bed like a duckling, exactly on the way the bed came; in the order you add them */
  follow(a: Actor, gap = 1.6) { if (!this.line.some((f) => f.a === a)) this.line.push({ a, gap }); }
  /** out of the line; it stops where it is */
  unfollow(a: Actor) { this.line = this.line.filter((f) => f.a !== a); }
  get followers() { return this.line.map((f) => f.a); }
  /** an actor or a thing rides on the bed. at: across, up, towards the headboard; the default is the foot end of the blanket */
  carry(o: Thing, at: P3 = [0, 0.74, -0.95], yaw = Math.PI) { const g = o instanceof Actor ? o.g : o; if (o instanceof Actor) { o.held = true; if (o.shade) o.shade.rx = 0; } this.bed.body.add(g); g.position.set(...at); g.rotation.set(0, yaw, 0); this.riding.add(g); }
  /** takes it off the bed and puts it on the ground */
  putDown(o: Thing, x: number, z: number, y = 0) { const g = o instanceof Actor ? o.g : o; this.root.add(g); this.riding.delete(g); g.position.copy(this.world.on(x, z, y)); if (o instanceof Actor) { o.held = false; o.x = x; o.z = z; } }
  /** a ring of light that runs over the ground and fades; each(radius) is called on the way */
  ring(x: number, z: number, o: { r?: number; sec?: number; col?: string; w?: number; each?: (radius: number) => void } = {}) {
    const N = 96, g = new Geo(), R = o.r ?? 5, w = o.w ?? 0.13; g.set(o.col ?? '#fff2b0', 254, PAT.glow).grid(N, 1, () => [0, 0, 0, [0, 1, 0]]); const m = g.mesh(INK.solid); m.frustumCulled = false; this.root.add(m); const P = m.geometry.attributes.position as T.BufferAttribute;
    return this.tween(o.sec ?? 1, (k) => { const q = R * (1 - (1 - k) ** 1.6), h = w * Math.min(1, k * 10) * (1 - k * k) * (0.6 + R * 0.03); for (let i = 0; i <= N; i++) for (const j of [0, 1]) { const a = (i / N) * 6.28318, d = Math.max(0, q + (j ? h : -h)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; P.setXYZ(j * (N + 1) + i, px, this.world.H(px, pz) + 0.07, pz); } P.needsUpdate = true; o.each?.(q); }).then(() => { m.removeFromParent(); m.geometry.dispose(); });
  }
  // ---- four small movements; all of them can be awaited
  /** one jump on the spot */
  hop(o: Thing, h = 0.5, sec = 0.38) { const b = bodyOf(o), y = b.userData.y0 ??= b.position.y; return this.tween(sec, (k) => { b.position.y = y + 4 * h * k * (1 - k); }); }
  /** shakes it like a pudding */
  wobble(o: Thing, much = 0.12, sec = 0.7) { const b = bodyOf(o), z = b.userData.z0 ??= b.rotation.z; return this.tween(sec, (k) => { b.rotation.z = z + much * Math.sin(k * 25) * (1 - k); }); }
  /** from nothing (or from) to its full size (or to), with a small bounce */
  grow(o: Thing, sec = 0.5, from = 0, to = 1) { const b = bodyOf(o); return this.tween(sec, (k) => b.scale.setScalar(Math.max(1e-3, from + (to - from) * (1 - (1 - k) ** 3) + (to - from) * 0.22 * Math.sin(k * Math.PI) * k))); }
  /** falls down from above and squashes a little */
  async drop(o: Thing, from = 6, sec = 0.55) { const b = bodyOf(o), y = b.userData.y0 ??= b.position.y, s = b.scale.x; await this.tween(sec, (k) => { b.position.y = y + from * (1 - k * k); }); this.fx('thud', 0.7); await this.tween(0.28, (k) => { const q = 0.22 * Math.sin(k * Math.PI) * (1 - k * 0.5); b.scale.set(s * (1 + q * 0.6), s * (1 - q), s * (1 + q * 0.6)); }); }
  /** nobody can steer the bed while this is on: for little scenes. Do not forget to switch it off */
  hold(on: boolean) { this.held = on; }
  /** a soft note in tune with the music, such as 'D4' or 'F#4' */
  note(n: string, o?: { len?: number; loud?: number; at?: number }) { sound.note(n, o); }
  /** wait, in game time */
  wait(sec: number) { return this.tween(sec, () => {}); }
  /** f gets 0..1 during sec seconds; await it to go on afterwards */
  tween(sec: number, f: (k: number) => void) { return new Promise<void>((done) => { this.jobs.add({ t: 0, d: Math.max(sec, 1e-3), f, done }); }); }
  fx(s: Sound, k = 1) { sound.fx(s, k); }
  /** ask the camera for a view; null gives it back to the player */
  shot(s: Shot | null) { this.cam.show(s); }
  /** little clouds of dust, or stars when you give colours */
  puff(x: number, z: number, n = 6, y = 0.1, cols: string[] = ['#ffffff'], up = 1) {
    if (this.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.bits.length < 60; i++) { const g = new Geo(); if (cols.length > 1) g.ink(cols[i % cols.length]).star(0.16); else g.ink(cols[0]).ball(0.13, 0.1, 0.13, 8); const m = this.add(g, { x, z, y }) as T.Mesh, a = this.rnd() * 6.283; this.bits.push({ m, v: V(Math.cos(a) * (0.6 + this.rnd()), (0.8 + this.rnd() * 1.6) * up, Math.sin(a) * (0.6 + this.rnd())), life: 1 }); }
  }

  // ---- used by the engine
  async ready() { const c = await this.signs.paint(); this.sheet = new T.CanvasTexture(c); this.sheet.anisotropy = 4; this.use(); }
  use() { this.world.use(); U.uTxt.value = this.sheet; }
  update(dt: number) {
    for (const j of [...this.jobs]) { j.t += dt; const k = clamp(j.t / j.d); j.f(k); if (k >= 1) { this.jobs.delete(j); j.done(); } }
    this.ducklings(dt); for (const a of Object.values(this.actors)) a.update(dt);
    for (const b of this.bits) { b.life -= dt * 1.5; b.m.position.addScaledVector(b.v, dt); b.v.multiplyScalar(Math.exp(-dt * 2.2)); b.v.y -= dt * 0.8; b.m.rotation.y += dt * 2; b.m.scale.setScalar(Math.max(0.001, Math.min(1, b.life * 1.6))); }
    for (const b of this.bits.filter((q) => q.life <= 0)) { this.root.remove(b.m); b.m.geometry.dispose(); } this.bits = this.bits.filter((q) => q.life > 0);
    const C = this.gfx.cam.position; for (const w of this.walls) w.g.visible = (C.x - w.x) * w.nx + (C.z - w.z) * w.nz > 0.05; for (const c of this.crowd) c.cull(C);
  }
  /** the nearest thing to do */
  get near(): Tap | null { const b = this.bed; let best: Tap | null = null, m = 1e9; for (const t of this.taps) { const d = Math.hypot(t.x - b.x, t.z - b.z); if (!t.off && d < t.r && d < m) { m = d; best = t; } } return best; }
  private ducklings(dt: number) {
    const b = this.bed, T0 = this.trail, l = T0[0]; if (!l || Math.hypot(l.x - b.x, l.z - b.z) > 0.15) { T0.unshift({ x: b.x, z: b.z }); if (T0.length > 420) T0.pop(); } if (!this.line.length) return;
    let need = 1.1, i = 0, run = 0, p = { x: b.x, z: b.z }; for (const f of this.line) { need += f.gap; while (i < T0.length && run < need) { run += Math.hypot(T0[i].x - p.x, T0[i].z - p.z); p = T0[i++]; } if (run < need - 0.3) break; const a = f.a, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); if (d > 0.12) { const v = Math.min(9, 1 + d * 4.5) * dt, k = Math.min(1, v / d); a.x += dx * k; a.z += dz * k; a.stride(v); a.yaw += wrap(Math.atan2(dx, dz) - a.yaw) * ease(9, dt); } else a.rest(); }
  }
  clear() {
    for (const g of this.riding) this.root.add(g);
    for (const L of this.lamps) this.gfx.lamps.splice(this.gfx.lamps.indexOf(L), 1); for (const s of this.shades) this.gfx.shades.splice(this.gfx.shades.indexOf(s), 1);
    this.jobs.clear(); this.root.traverse((o) => { if (o instanceof T.Mesh) this.geos.add(o.geometry); }); for (const g of this.geos) g.dispose(); this.world.dispose(); this.sheet?.dispose(); this.root.removeFromParent();
  }
}
export type { Body, Dark, Shot, Solid };
