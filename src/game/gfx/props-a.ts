// Things that the exam and the sock line share: puppet eyes, chalk, little beds, candles, books, and a calm camera for rooms.
import * as T from 'three';
import { ARCH, Geo, PAT, V, clamp, hex, lerp, rng, type P3 } from './geo';
import { INK, type Palette } from './ink';
import { LINE, sleepyFace, type Signs } from './things';
import type { Kit } from '../stages/kit';

// ---- colours
export const mixHex = (a: string, b: string, k: number) => { const B = hex(b); return '#' + hex(a).map((x, i) => Math.round(clamp(lerp(x, B[i], k)) * 255).toString(16).padStart(2, '0')).join(''); };
/** something between two palettes: for lights that go out */
export function between(a: Palette, b: Palette, k: number): Palette {
  const m = (x: string[], y: string[]) => x.map((h, i) => mixHex(h, y[i], k)), n = (x: number[], y: number[]) => x.map((v, i) => lerp(v, y[i], k));
  return { sky: m(a.sky, b.sky) as Palette['sky'], fog: m(a.fog, b.fog) as Palette['fog'], mist: n(a.mist, b.mist) as Palette['mist'], shade: mixHex(a.shade, b.shade, k), ink: mixHex(a.ink, b.ink, k), ground: m(a.ground, b.ground) as Palette['ground'], key: n(a.key, b.key) as Palette['key'], moon: k < 0.5 ? a.moon : b.moon };
}

// ---- drawing helpers
/** a flat piece between four points */
export const quad = (g: Geo, a: P3, b: P3, c: P3, d: P3) => g.grid(1, 1, (u, v) => [0, 1, 2].map((i) => lerp(lerp(a[i], b[i], u), lerp(d[i], c[i], u), v)) as P3);
/** letters in any colour, for blackboards and paper tags */
export function chalk(s: Signs, g: Geo, text: string, w: number, z = 0, col = '#f4f1ff', id = 250) { const n = g.c.length, c = hex(col); s.letters(g, text, w, z, id); for (let i = n; i < g.c.length; i += 3) [g.c[i], g.c[i + 1], g.c[i + 2]] = c; }
export const mesh = (g: Geo) => g.mesh(INK.solid);

// ---- eyes that look around
/** a puppet eye that looks along +z: a ball, a pupil that turns and a lid that opens and closes */
export class Eye {
  readonly g = new T.Group(); private p = new T.Group(); private l = new T.Group();
  constructor(R: number, o: { lid: string; id: number; white?: string; iris?: string; pupil?: number }) {
    const w = new Geo(), p = new Geo(), l = new Geo(), q = o.pupil ?? 0.38; w.set(o.white ?? '#ffffff', o.id, PAT.glow).ball(R, R, R, 18);
    if (o.iris) p.set(o.iris, o.id + 1, PAT.glow).push().mv(0, 0, R * 0.84).ball(R * q * 1.5, R * q * 1.6, R * 0.2, 14).pop();
    p.set(LINE, o.id + 2, PAT.glow).push().mv(0, 0, R * 0.93).ball(R * q, R * q * 1.18, R * 0.14, 12).pop(); p.set('#ffffff', o.id + 3, PAT.glow).push().mv(R * q * 0.35, R * q * 0.5, R * 1.05).ball(R * 0.1, R * 0.1, R * 0.05, 8).pop();
    l.set(o.lid, o.id + 4).grid(20, 7, (u, v) => { const t = u * 6.28318, f = v * 1.62, n: P3 = [Math.sin(f) * Math.cos(t), Math.sin(f) * Math.sin(t), Math.cos(f)]; return [n[0] * R * 1.08, n[1] * R * 1.08, n[2] * R * 1.08, n]; });
    this.p.add(mesh(p)); this.l.add(mesh(l)); this.g.add(mesh(w), this.p, this.l);
  }
  /** -1..1 to the right and up */
  look(x: number, y: number) { this.p.rotation.set(-y * 0.55, x * 0.6, 0); }
  /** 0 asleep, 0.7 bored, 1 wide awake */
  open(k: number) { this.l.rotation.x = lerp(-0.02, -2.15, k); }
}

// ---- things
/** a bed a third as big as ours, somebody small is asleep in it; it walks towards +z, headboard first */
export function littleBed(blanket: string, pat: number, cap: string, id = 1) {
  const g = new Geo().from(id), fr = '#fff0dc';
  g.ink(fr, PAT.wood).push().mv(0, 0.34, 0).box(0.76, 0.13, 1.26, 0.05, 2).pop();
  for (const a of [-1, 1]) for (const b of [1, -1]) { const h = b > 0 ? 0.98 : 0.68; g.ink(fr, PAT.wood).limb([a * 0.35, 0.1, b * 0.6], [a * 0.35, h, b * 0.6], 0.055, 0.045, 8); g.push().mv(a * 0.35, h + 0.05, b * 0.6).ball(0.075, 0.075, 0.075, 8).pop(); g.ink('#ff5f86').push().mv(a * 0.35, 0.065, b * 0.6 + 0.04).ball(0.09, 0.065, 0.12, 9).pop(); }
  g.ink(fr, PAT.wood).push().mv(0, 0.42, 0.6).slab(ARCH(0.66, 0.66, 0.28), 0.08, 0.03, 24).pop(); g.ink(fr, PAT.wood).push().mv(0, 0.5, -0.6).box(0.66, 0.28, 0.08, 0.03, 2).pop();
  g.ink('#e6e0ff').push().mv(0, 0.46, 0).box(0.7, 0.18, 1.14, 0.07, 2).pop(); g.ink(blanket, pat).push().mv(0, 0.55, -0.2).box(0.84, 0.3, 0.84, 0.11, 3, 0.07).pop(); g.ink('#fffaf2').push().mv(0, 0.65, 0.2).box(0.86, 0.15, 0.15, 0.07, 2).pop();
  g.ink('#ffffff').push().mv(0, 0.62, 0.42).rot(-0.25, 0, 0).box(0.58, 0.17, 0.34, 0.08, 2, 0.03).pop();
  g.push().mv(0, 0.9, 0.34).rot(-0.42, Math.PI, 0); g.ink('#ffdcbc', PAT.skin).ball(0.25, 0.23, 0.23, 14); sleepyFace(g, 0.1, 0, 0.225, 200 + (id % 40), 0.78);
  g.ink('#fffaf2').lathe([[0.22, 0.06], [0.275, 0.09], [0.26, 0.15], [0.2, 0.15]], 14); g.ink(cap).lathe([[0.25, 0.12], [0.21, 0.24], [0.1, 0.38], [1e-4, 0.42]], 12); g.tube([[0, 0.36, 0], [0.12, 0.44, -0.02], [0.26, 0.36, 0.02], [0.3, 0.2, 0.04]], (v) => 0.1 - 0.06 * v, 7, 3); g.ink('#fffaf2').push().mv(0.31, 0.16, 0.05).ball(0.075, 0.075, 0.075, 8).pop(); g.pop();
  return g;
}
/** a candle with a small sleepy face; its flame is a thing of its own: flame() */
export function candle(g: Geo, h = 0.9, id = 120) {
  g.set('#ffc93c', id).lathe([[1e-4, 0], [0.36, 0], [0.4, 0.05], [0.38, 0.09], [0.1, 0.05]], 16); g.set('#fff0dc', id + 1).lathe([[0.17, 0.05], [0.18, h * 0.6], [0.2, h * 0.92], [0.17, h], [1e-4, h - 0.05]], 14);
  for (const [a, l] of [[0.4, 0.3], [2.2, 0.5], [3.9, 0.36]]) g.set('#fff7ea', id + 2).limb([Math.cos(a) * 0.19, h - 0.05, Math.sin(a) * 0.19], [Math.cos(a) * 0.19, h - l * h, Math.sin(a) * 0.19], 0.04, 0.05, 6);
  g.set(LINE, id + 3, 5).limb([0, h - 0.05, 0], [0, h + 0.09, 0], 0.015, 0.015, 5); g.push().mv(0, h * 0.48, 0); sleepyFace(g, 0.075, 0, 0.18, id + 3, 0.72); g.pop();
}
export function flame(s = 1) { const g = new Geo(); g.set('#ffb03c', 131, PAT.glow).lathe([[1e-4, 0], [0.09 * s, 0.04 * s], [0.12 * s, 0.13 * s], [0.06 * s, 0.28 * s], [1e-4, 0.42 * s]], 10); g.set('#fff6c8', 132, PAT.glow).push().mv(0, 0.12 * s, 0.06 * s).ball(0.055 * s, 0.09 * s, 0.07 * s, 8).pop(); return g; }
/** a row of books, w wide, standing on the pen and looking to +z */
export function books(g: Geo, w: number, h: number, seed = 1, d = 0.6) { const r = rng(seed), C = ['#ff7d9c', '#6fd3ff', '#ffc93c', '#8ff0c0', '#c9a0ff', '#ff9a5c', '#f4efff']; let x = -w / 2; while (x < w / 2 - 0.3) { const b = 0.18 + r() * 0.24, q = h * (0.66 + r() * 0.34); g.ink(C[Math.floor(r() * 7)], r() < 0.3 ? PAT.stripes : 0).push().mv(x + b / 2, q / 2, 0).box(b * 0.94, q, d, 0.03, 1).pop(); x += b; } }
export function paperPlane() { const g = new Geo(), n: P3 = [0, 0, 0.75], t: P3 = [0, 0, -0.6]; for (const s of [-1, 1]) { g.set(s > 0 ? '#ffffff' : '#e8e2ff', 60 + s); quad(g, n, [s * 0.02, 0, 0.7], [s * 0.62, 0.16, -0.62], t); g.set('#cfc4ff', 64 + s); quad(g, n, [s * 0.02, 0, 0.6], [s * 0.05, -0.24, -0.5], t); } return g; }
/** a flat ring of dashes that lies on the ground */
export function dashes(R: number, n = 18, col = '#ffe58a', w = 0.075) { const g = new Geo(); for (let i = 0; i < n; i++) g.set(col, 150 + (i % 2), PAT.glow).grid(4, 1, (u, v) => { const a = ((i + u * 0.62) / n) * 6.28318, r = R + (v - 0.5) * 2 * w; return [Math.cos(a) * r, 0, Math.sin(a) * r, [0, 1, 0]]; }); return g; }

// ---- rooms
/** four straight walls you cannot walk through; the camera does not mind them */
export function walls(k: Kit, x0: number, x1: number, z0: number, z1: number, R = 6, gap = 2.5) {
  for (let x = x0; x <= x1 + gap * 0.5; x += gap) { k.solid({ x, z: z0 - R, r: R }); k.solid({ x, z: z1 + R, r: R }); } for (let z = z0; z <= z1 + gap * 0.5; z += gap) { k.solid({ x: x0 - R, z, r: R }); k.solid({ x: x1 + R, z, r: R }); }
}
export interface View { yaw: number; pitch: number; dist: number; /** where to look, for a bed at x, z */ at: (x: number, z: number) => P3 }
/** a camera for a room: it stays on its side and goes along with the bed; the player can still turn it */
export class RoomCam {
  private p = V(); private v: View | null = null; private s: object | null = null;
  constructor(private k: Kit) {}
  use(v: View) { this.v = v; this.p.set(...v.at(this.k.bed.x, this.k.bed.z)); const s = { at: this.p, yaw: v.yaw, pitch: v.pitch, dist: v.dist, speed: 3.4 }; this.s = s; this.k.shot(s); }
  update() { if (this.v && this.k.cam.shot === this.s) this.p.set(...this.v.at(this.k.bed.x, this.k.bed.z)); }
}
