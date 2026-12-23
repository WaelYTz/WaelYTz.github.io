// Ready-made things in the look of the dream. Each one draws into a Geo where its pen is: put(g, ...) or g.push().mv(...).
// Things that take an id use it and a few after it, so leave a gap of about 6 between neighbours.
import { Geo, V, hex, rng, type P3 } from './geo';

export const LINE = '#1b0e45';
/** draw f standing at x, y, z, turned and scaled */
export function put(g: Geo, x: number, y: number, z: number, f: (g: Geo) => void, s = 1, yaw = 0) { g.push().mv(x, y, z).rot(0, yaw, 0).sc(s); f(g); g.pop(); return g; }

// ---- plants: white parts take the colour of each copy (use with kit.many)
export function tree(k = 0) {
  const g = new Geo(), r = rng(k * 7 + 1); g.set('#5a3c8e', 70, 4).tube([[0, -0.4, 0], [0.05, 0.7, 0], [-0.08, 1.5, 0.04], [0.02, 2.3, 0]], (v) => 0.21 - 0.09 * v, 9, 4); g.limb([-0.04, 1.45, 0], [0.55, 2.1, 0.1], 0.09, 0.05, 7);
  for (const [x, y, z, s] of [[0, 3.0, 0, 1.15], [-0.85, 2.6, 0.15, 0.8], [0.86, 2.66, 0.05, 0.82], [0.12, 2.5, 0.72, 0.76], [-0.3, 3.75, 0.05, 0.72], [0.45, 3.6, -0.1, 0.66]]) g.set('#ffffff', 71, 0, 0.012).push().mv(x + (r() - 0.5) * 0.25, y + (r() - 0.5) * 0.2, z + (r() - 0.5) * 0.2).ball(s, s * 0.9, s, 14).pop();
  return g;
}
export function tuft() {
  const g = new Geo(), r = rng(2);
  for (let k = 0; k < 6; k++) { const a = r() * 6.28, l = 0.24 + r() * 0.26, b = 0.12 + r() * 0.16, w = 0.034, cx = Math.cos(a), sz = Math.sin(a); g.set('#ffffff', 80, 0, 0.35).grid(1, 3, (u, v) => { const s = (u - 0.5) * 2 * w * (1 - v * 0.92); return [cx * b * v * v - sz * s + cx * 0.05, l * v, sz * b * v * v + cx * s + sz * 0.05, [0, 1, 0.35]]; }); }
  return g;
}
export function flower() {
  const g = new Geo(); g.set('#4fc7b4', 81, 0, 0.25).limb([0, 0, 0], [0.02, 0.34, 0], 0.016, 0.012, 3); g.push().mv(0.02, 0.38, 0).rot(0.65, 0, 0);
  g.set('#ffffff', 82, 0, 0.18).grid(30, 3, (u, v) => { const t = u * 6.28318, k = Math.abs(Math.cos(2.5 * t)), R = 0.142 * (0.62 + 0.38 * k ** 0.55), q = v * 1.02; return [Math.cos(t) * R * Math.min(1, q), 0.03 * Math.sin(v * 3) * (0.35 + 0.65 * k), Math.sin(t) * R * Math.min(1, q), [Math.cos(t) * (v - 0.45) * 1.1 - Math.sin(t) * Math.sin(5 * t) * 0.55, 1, Math.sin(t) * (v - 0.45) * 1.1 + Math.cos(t) * Math.sin(5 * t) * 0.55]]; });
  g.set('#ffd45e', 83, 0, 0.18).push().mv(0, 0.022, 0).ball(0.044, 0.034, 0.044, 7).pop(); g.pop(); return g;
}
export const TREE_COLOURS = ['#ff9ad4', '#ff9ad4', '#8fe6da', '#c9a0ff', '#ffc0dc'], TUFT_COLOURS = ['#6be0cf', '#7f6cf0'], FLOWER_COLOURS = ['#ffffff', '#ffd1e6', '#fff0a8', '#ffffff'];

// ---- things to put into the world
export function lamp(g: Geo, id = 100) { g.set('#6a4aa8', id).lathe([[1e-4, 0], [0.34, 0], [0.32, 0.07], [0.09, 0.13], [0.055, 0.25], [0.05, 1.55], [1e-4, 1.55]], 14); g.set('#ffc98a', id + 1, 5).push().mv(0, 1.42, 0).lathe([[0.46, 0], [0.475, 0.02], [0.27, 0.52], [0.25, 0.52], [1e-4, 0.5]], 18).pop(); g.set('#fff2cf', id + 2, 5).push().mv(0, 1.43, 0).lathe([[1e-4, 0], [0.4, 0], [0.4, 0.02], [1e-4, 0.02]], 16).pop(); }
/** closed, sleeping eyes and a small smile on the front (+z) of something round: w apart, at height y, on depth z */
export function sleepyFace(g: Geo, w: number, y: number, z: number, id: number, s = 1) {
  for (const k of [-1, 1]) { const E: P3[] = []; for (let i = 0; i <= 6; i++) { const q = (i / 6) * 2 - 1; E.push([k * w + q * 0.07 * s, y - 0.045 * s * (1 - q * q), z]); } g.set(LINE, id, 5).tube(E, 0.017 * s, 6, 2); g.set('#ffb3c6', id + 1).push().mv(k * w * 1.65, y - 0.11 * s, z - 0.03).ball(0.052 * s, 0.034 * s, 0.02, 8).pop(); }
}
export function clock(g: Geo, col = '#7be0cf', id = 200) {
  g.push().rot(-0.16, 0, 0); g.push().mv(0, 0.52, 0).rot(Math.PI / 2, 0, 0); g.set(col, id).lathe([[1e-4, -0.18], [0.36, -0.18], [0.43, -0.11], [0.44, 0.08], [0.42, 0.15], [0.36, 0.16]], 22); g.set('#fffaf0', id + 1).lathe([[0.36, 0.15], [0.36, 0.13], [1e-4, 0.13]], 22); g.pop();
  for (const s of [-1, 1]) {
    g.set('#ffc93c', id + 2).push().mv(s * 0.222, 0.905, 0).rot(0, 0, -s * 0.53).lathe([[1e-4, 0.16], [0.09, 0.14], [0.165, 0.05], [0.175, 0], [1e-4, 0]], 14).pop(); g.set(col, id).limb([s * 0.2, 0.12, 0], [s * 0.3, -0.06, 0.05], 0.06, 0.05, 8);
    const E: P3[] = []; for (let i = 0; i <= 5; i++) { const q = (i / 5) * 2 - 1; E.push([s * 0.145 + q * 0.07, 0.56 - 0.045 * (1 - q * q), 0.165]); } g.set(LINE, id + 3, 5).tube(E, 0.017, 6, 2); g.set('#ffb3c6', id + 1).push().mv(s * 0.24, 0.45, 0.135).ball(0.052, 0.034, 0.02, 8).pop();
  }
  g.set(LINE, id + 3, 5).push().mv(0, 0.44, 0.155).ball(0.024, 0.02, 0.02, 8).pop(); g.limb([0, 0.94, 0], [0, 1.1, 0], 0.02, 0.02, 6); g.push().mv(0, 1.11, 0).ball(0.045, 0.035, 0.045, 10).pop(); g.pop();
}
export const pillow = (g: Geo, col = '#f4efff', id = 212) => { g.set(col, id).push().mv(0, 0.32, 0).rot(0.12, 0, 0.1).box(1.15, 0.42, 0.8, 0.2, 3, 0.1).pop(); };
export function cloud(g: Geo, id = 216, col = '#fff1fb') { for (const [a, b, c] of [[0, 0, 1], [1.15, -0.2, 0.8], [-1.2, -0.22, 0.85], [2.05, -0.42, 0.5], [-2.1, -0.45, 0.5], [0.5, 0.55, 0.7], [-0.55, 0.45, 0.65]]) g.set(col, id).push().mv(a, b, 0).ball(c, c * 0.8, c * 0.7, 14).pop(); }
/** a star that hangs on a string from the sky */
export function hangingStar(g: Geo, R = 0.8, col = '#ffe58a', id = 225, up = 40) { g.set(col, id).star(R); g.set('#cdbcff', 232).limb([0, R * 0.9, 0], [0, up, 0], 0.025, 0.025, 4); }
export function island(g: Geo, id = 234, leaves = '#ff9dd0') {
  g.set('#8f7bf0', id).push().ball(1.5, 0.3, 1.1, 20).pop(); g.set('#6b4fc0', id + 1).push().mv(0, -0.05, 0).lathe([[1e-4, -1.5], [0.35, -1.0], [0.8, -0.6], [1.35, -0.1], [1.45, 0.02]], 12).pop();
  g.push().mv(0.25, 0.2, 0).sc(0.34); g.set('#5a3c8e', id + 2).limb([0, 0, 0], [0, 2.2, 0], 0.2, 0.12, 8); for (const [a, b, d] of [[0, 3, 1.1], [-0.8, 2.6, 0.8], [0.8, 2.6, 0.8]]) g.set(leaves, id + 3).push().mv(a, b, 0).ball(d, d * 0.9, d, 14).pop(); g.pop();
}
/** a pencil standing on its tip, 11 units long and 1.9 thick; scale it */
export function pencil(g: Geo, col = '#ffc93c', id = 156, sides = 6) { g.set(col, id).lathe([[0.95, 1.8], [0.95, 9.2]], sides); g.set('#ffe6c4', id + 1).lathe([[0.12, 0.5], [0.95, 1.9]], 10); g.set(LINE, id + 2).lathe([[1e-4, 0], [0.16, 0.62]], 8); g.set('#d9d3ff', id + 3).lathe([[0.98, 9.1], [0.98, 9.8]], 14); g.set('#ff86a8', id + 4).lathe([[0.93, 9.8], [0.93, 10.6], [0.6, 10.95], [1e-4, 11]], 14); }
export function schoolDesk(g: Geo, id = 150) {
  g.set('#ffd9a8', id, 4).push().mv(0, 1.05, 0).box(1.5, 0.12, 0.95, 0.04, 2).pop(); for (const a of [-0.62, 0.62]) for (const b of [-0.36, 0.36]) g.set('#7a5cc4', id + 1).limb([a, 1.0, b], [a, 0, b], 0.045, 0.045, 5);
  g.set('#ffffff', id + 2).push().mv(-0.1, 1.13, 0.04).rot(0, 0.2, 0).box(0.52, 0.02, 0.66, 0.01, 1).pop(); g.set('#ff9dbf', id + 3, 4).push().mv(0, 0.62, 1.05).box(0.8, 0.1, 0.7, 0.04, 2).pop(); g.push().mv(0, 1.12, 1.38).box(0.8, 0.62, 0.09, 0.04, 2).pop();
  for (const a of [-0.32, 0.32]) for (const b of [0.78, 1.34]) g.set('#7a5cc4', id + 4).limb([a, 0.6, b], [a, 0, b], 0.04, 0.04, 5);
}
export function trafficLight(g: Geo, id = 180, on = 0) { g.set('#4a2f86', id).limb([0, 0, 0], [0, 4.4, 0], 0.11, 0.09, 8); g.push().mv(0, 5.1, 0).box(0.85, 2.1, 0.6, 0.14, 2).pop(); [['#ff4d62', '#7a2e4a', 5.75], ['#ffd45e', '#7a6a2e', 5.1], ['#5fe0a0', '#2e6a52', 4.45]].forEach(([c, d, y], i) => g.set((i === on ? c : d) as string, id + 1 + i, i === on ? 5 : 0).push().mv(0, y as number, 0.3).ball(0.24, 0.24, 0.1, 12).pop()); }
/** a door frame with a glowing inside; open is how far the door stands open */
export function door(g: Geo, col = '#ef3f60', id = 190, open = 1.05) {
  g.set('#ffe9d2', id, 4); for (const s of [-1, 1]) g.push().mv(s * 1.25, 1.9, 0).box(0.34, 3.9, 0.5, 0.06, 2).pop(); g.push().mv(0, 3.95, 0).box(2.9, 0.36, 0.6, 0.08, 2).pop(); g.set('#fff0b8', id + 1, 5).push().mv(0, 1.9, -0.05).box(2.2, 3.7, 0.06, 0.02, 1).pop();
  g.set(col, id + 2, 4).push().mv(1.1, 1.9, 0.2).rot(0, -open, 0).mv(-1.05, 0, 0).box(2.1, 3.7, 0.16, 0.05, 2); g.set('#ffc93c', id + 3).push().mv(-0.85, -0.1, 0.13).ball(0.11, 0.11, 0.09, 10).pop(); g.pop();
}
export function mug(g: Geo, col = '#ff9dc6', id = 60, water = true) {
  g.set(col, id).lathe([[1e-4, 0], [0.24, 0], [0.28, 0.04], [0.3, 0.5], [0.28, 0.53], [0.26, 0.5], [0.25, 0.3]], 18); g.set(col, id).tube([[0.28, 0.42, 0], [0.46, 0.4, 0], [0.47, 0.2, 0], [0.28, 0.12, 0]], 0.045, 7, 4); if (water) g.set('#9fe4ff', id + 1, 5).push().mv(0, 0.4, 0).lathe([[1e-4, 0.01], [0.26, 0]], 16).pop();
}
export function spool(g: Geo, col = '#ff86b8', id = 90) { g.set('#ffe3c2', id, 4).lathe([[1e-4, 0], [1, 0], [1, 0.22], [0.8, 0.3]], 20); g.set(col, id + 1, 8).lathe([[0.8, 0.3], [0.86, 0.5], [0.86, 2.1], [0.8, 2.3]], 20); g.set('#ffe3c2', id + 2, 4).lathe([[0.8, 2.3], [1, 2.38], [1, 2.6], [0.3, 2.6], [1e-4, 2.6]], 20); }
export function button(g: Geo, col = '#ffc93c', id = 95, R = 1) { g.set(col, id).lathe([[1e-4, 0], [R, 0], [R * 1.02, 0.12 * R], [R * 0.94, 0.2 * R], [R * 0.78, 0.15 * R], [1e-4, 0.13 * R]], 24); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.set(LINE, id + 1, 5).push().mv(a * 0.2 * R, 0.15 * R, b * 0.2 * R).ball(0.085 * R, 0.02 * R, 0.085 * R, 8).pop(); }
/** a wavy sheet that hangs from y = 0 down to -h; wide along x */
export function curtain(g: Geo, w: number, h: number, col: string, id: number, o: { wave?: number; n?: number; pat?: number; hem?: string } = {}) {
  const W = o.wave ?? 0.4, n = o.n ?? Math.round(w * 1.6), at = (u: number, v: number): P3 => [(u - 0.5) * w, -h * v - 0.25 * Math.sin(u * w * 1.1) * v * W, Math.sin(u * w * 1.7) * W * (0.25 + 0.75 * v) + Math.sin(u * w * 0.6 + 1) * W * 0.7 * v];
  g.set(col, id, o.pat ?? 0).grid(n, 6, at); if (o.hem) { const P: P3[] = []; for (let i = 0; i <= n; i++) P.push(at(i / n, 1)); g.set(o.hem, id + 1).tube(P, 0.16, 7, 1); }
}
export { V, hex };

// ---- hand-lettered boards: every stage has one sheet with room for 20 texts
export class Signs {
  private texts: string[] = []; private cv = document.createElement('canvas');
  /** only the letters, w wide and 0.4 w high, on a plate in the xy plane that looks to +z; several lines with \n */
  letters(g: Geo, text: string, w: number, z = 0, id = 250) {
    const n = this.texts.push(text) - 1, c = n % 2, r = Math.floor(n / 2), o = g.u.length / 2, h = w * 0.4; if (n > 19) console.warn('too many signs in one stage');
    g.set(LINE, id, 11).grid(1, 1, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, z, [0, 0, 1]]); for (let i = 0; i < 4; i++) { const u = g.u[(o + i) * 2], v = g.u[(o + i) * 2 + 1]; g.u[(o + i) * 2] = (c + u) / 2; g.u[(o + i) * 2 + 1] = 1 - (r + 1 - v) / 10; }
  }
  /** a wooden board with letters on it, centred on the pen */
  board(g: Geo, text: string, w: number, id = 246, col = '#fff0dc') { const h = w * 0.4; g.push().rot(0, 0, -0.03); g.set(col, id, 4).box(w, h, 0.09 * w, 0.05, 2); this.letters(g, text, w * 0.94, 0.045 * w + 0.02, id + 1); g.pop(); }
  /** the same on a post, standing on the ground */
  post(g: Geo, text: string, w: number, h = 1.1, id = 245) { g.set('#ffe3c2', id, 4).limb([0, 0, -0.04 * w], [0, h, -0.04 * w], 0.06, 0.05, 6); g.push().mv(0, h + w * 0.12, 0); this.board(g, text, w, id + 1); g.pop(); }
  async paint() {
    const c = this.cv; c.width = 1024; c.height = 2048; await Promise.race([document.fonts.load('800 80px "Shantell Sans"'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    const x = c.getContext('2d')!; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    this.texts.forEach((s, i) => { const L = s.split('\n'), cx = (i % 2) * 512 + 256, cy = Math.floor(i / 2) * 204.8 + 102; let f = Math.min(150, 172 / L.length); do x.font = `800 ${f--}px "Shantell Sans",cursive`; while (Math.max(...L.map((l) => x.measureText(l).width)) > 486 && f > 10); L.forEach((l, k) => { const y = cy + (k - (L.length - 1) / 2) * f * 1.02 + f * 0.05; x.fillText(l, cx, y); }); });
    return c;
  }
}
