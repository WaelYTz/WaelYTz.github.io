// The bed and its old sleeper, made in code. Model space: the headboard is at -x, the foot end at +x, y = 0 is the frame.
import { Geo, V, type P3 } from '../gfx/geo';

const post = (g: Geo, h: number, r = 0.075) => g.lathe([[1e-4, -0.12], [r * 1.1, -0.12], [r * 1.1, -0.02], [r * 0.8, 0.02], [r * 0.95, h * 0.35], [r * 0.75, h * 0.62], [r * 1.2, h * 0.7], [r * 0.8, h * 0.76], [r * 0.85, h], [1e-4, h]], 12);
export function crown(g: Geo, s = 1) {
  g.push().sc(s); g.set('#ffc93c', 50).lathe([[0.17, 0], [0.225, 0], [0.235, 0.035], [0.225, 0.13], [0.18, 0.13], [0.17, 0]], 20);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 0.3, x = Math.cos(a) * 0.205, z = Math.sin(a) * 0.205; g.set('#ffc93c', 50).limb([x, 0.09, z], [x * 1.22, 0.31, z * 1.22], 0.062, 0.012, 8);
    g.set('#fff2b0', 51).push().mv(x * 1.25, 0.335, z * 1.25).ball(0.036, 0.036, 0.036, 8).pop(); g.set(i % 2 ? '#ff5d7e' : '#6fe3ff', 52).push().mv(x * 1.1, 0.066, z * 1.1).ball(0.03, 0.03, 0.03, 8).pop();
  }
  return g.pop();
}
const E2 = (x: number, a: number, w: number) => ((x - a) / w) ** 2;
export const top = (x: number, z: number, b = 0) => 0.545 + (1 + b) * (0.4 * Math.exp(-E2(x, -0.4, 0.27) - E2(z, 0, 0.36)) + 0.27 * Math.exp(-E2(x, -0.08, 0.4) - E2(z, 0, 0.32)) + 0.4 * Math.exp(-E2(x, 0.2, 0.29) - E2(z, -0.04, 0.36))) + 0.3 * Math.exp(-E2(x, 0.62, 0.24) - E2(z, 0.2, 0.27)) + 0.17 * Math.exp(-E2(x, 0.98, 0.26) - E2(z, -0.06, 0.26));
/** a point of the blanket; t is time, w how much it flaps */
export function blanketPt(u: number, v: number, t = 0, w = 0): P3 {
  const x = -0.5 + u * 1.8, s = (v - 0.5) * 2 * 1.44, a = Math.abs(s), g = Math.sign(s) || 1, b = 0.1 * Math.sin(t * 1.05);
  if (a < 0.78) return [x, top(x, s, b), s];
  const h = a - 0.78, c = Math.min(1, h / 0.09);
  return [x, top(x, g * 0.78, b) - 0.05 * (1 - Math.cos(c * 1.57)) - Math.max(0, h - 0.05) * (1 - 0.1 * w) + 0.02 * Math.sin(x * 6 + 2) * Math.min(1, h / 0.5), g * (0.78 + 0.105 * Math.sin(c * 1.57) + (0.028 + 0.04 * w) * (1 + Math.sin(x * 8.5 + g * 1.3 + t * 7 * w)) * Math.min(1, h / 0.4) + 0.05 * w * h * (1 + Math.sin(t * 7 + x * 4)))];
}
export function frame(o: { frame?: string; sheet?: string; crown?: boolean } = {}) {
  const g = new Geo(), fr = o.frame ?? '#fff0dc', H = Math.PI / 2;
  g.set(fr, 10, 4).push().mv(0, 0.1, 0).box(2.72, 0.24, 1.62, 0.07).pop();
  g.set(o.sheet ?? '#e6e0ff', 11).push().mv(0, 0.37, 0).box(2.5, 0.34, 1.5, 0.14, 4, 0.03).pop();
  for (const z of [-0.8, 0.8]) {
    const k = z > 0 ? 1 : 0; g.set(fr, 12 + k, 4).push().mv(-1.38, 0, z); post(g, 1.34); g.mv(0, 1.4, 0).ball(0.095, 0.095, 0.095, 12).pop();
    g.set(fr, 14 + k, 4).push().mv(1.38, 0, z); post(g, 0.76); g.mv(0, 0.82, 0).ball(0.085, 0.085, 0.085, 12).pop();
  }
  g.set(fr, 16, 4).push().mv(-1.38, 0.62, 0).box(0.12, 0.86, 1.44, 0.05).pop(); g.push().mv(-1.38, 1.0, 0).rot(0, 0, H).sc(0.62, 1, 1); g.lathe([[1e-4, -0.06], [0.68, -0.06], [0.72, -0.02], [0.72, 0.02], [0.68, 0.06], [1e-4, 0.06]], 28).pop();
  g.set('#ff8fb0', 17).push().mv(-1.3, 1.12, 0).ball(0.035, 0.13, 0.13, 14).pop(); g.set('#ff8fb0', 17).push().mv(-1.46, 1.12, 0).ball(0.035, 0.13, 0.13, 14).pop();
  g.set(fr, 18, 4).push().mv(1.38, 0.42, 0).box(0.11, 0.46, 1.44, 0.05).pop();
  g.set('#ffffff', 19).push().mv(-0.98, 0.66, 0.02).rot(0, 0.05, 0.16).box(0.62, 0.24, 1.16, 0.115, 4, 0.05).pop();
  if (o.crown !== false) { g.push().mv(-1.38, 1.44, -0.8).rot(0.1, 0.4, -0.3); crown(g, 1.32); g.pop(); }
  return g;
}
export const blanket = (col = '#ef3f60', pat = 3) => { const g = new Geo(); return g.set(col, 20, pat).grid(34, 34, (u, v) => blanketPt(u, v), true); };
/** the white edge; also gives, for every point, where on the blanket it hangs */
export function trim() {
  const g = new Geo(), at: number[] = [], tube = (n: number, f: (k: number) => [number, number], out: number, up: number, r: number, id: number) => {
    const P: P3[] = []; for (let i = 0; i <= n; i++) { const p = blanketPt(...f(i / n)); P.push([p[0] - out, p[1] + up, p[2] * 1.01]); }
    const o = g.p.length / 3, s = n === 16 ? 10 : 9; g.set('#fffaf2', id, 7).tube(P, r, s, 2); for (let k = o; k < g.p.length / 3; k++) at.push(...f(g.u[k * 2 + 1]));
  };
  tube(16, (k) => [0, k], 0.01, 0.02, 0.098, 21); for (const v of [0, 1]) tube(14, (k) => [k, v], 0, 0, 0.074, 22 + v);
  return { g, at };
}
export const HEAD = { at: V(-0.83, 1.05, 0.16), up: V(-0.8, 0.6, 0.06).normalize() };
export function lantern() {
  const g = new Geo(); g.set('#5b3b8c', 60).lathe([[1e-4, 0.02], [0.035, 0.02], [0.05, -0.03], [1e-4, -0.03]], 10); g.set('#5b3b8c', 60).lathe([[1e-4, -0.03], [0.06, -0.04], [0.19, -0.13], [0.19, -0.16], [1e-4, -0.16]], 14);
  g.set('#ffd97a', 61, 5).push().mv(0, -0.31, 0).ball(0.165, 0.165, 0.165, 14).pop(); g.set('#fff6d8', 62, 5).push().mv(0, -0.31, 0).ball(0.085, 0.09, 0.17, 10).pop();
  g.set('#5b3b8c', 63).push().mv(0, -0.47, 0).lathe([[1e-4, -0.03], [0.15, -0.03], [0.17, 0.02], [0.14, 0.05], [1e-4, 0.05]], 14).pop();
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; g.set('#5b3b8c', 64).limb([Math.cos(a) * 0.17, -0.15, Math.sin(a) * 0.17], [Math.cos(a) * 0.16, -0.45, Math.sin(a) * 0.16], 0.014, 0.014, 5); }
  return g;
}
/** the lantern leads the way, so its pole stands at the headboard */
export const HOOK = V(-2.42, 2.2, 0);
export const pole = () => new Geo().set('#5b3b8c', 59).tube([[-1.47, 0.3, -0.55], [-1.52, 1.2, -0.52], [-1.66, 1.95, -0.36], [-2.05, 2.33, -0.12], [-2.42, 2.2, 0]], 0.036, 8, 4);
export const L1 = 0.47, L2 = 0.44, SOLE = 0.1;
/** one leg: plain wood down to the ankle, and a slipper that stays flat on the ground; all look towards +z */
export type Wear = '' | 'slippers' | 'stripes';
export function leg(wear: Wear = '') {
  const u = new Geo(), l = new Geo(), s = new Geo();
  u.set('#ffe3c2', 24, 4).limb([0, 0.06, 0], [0, -L1, 0], 0.115, 0.08, 12); u.push().mv(0, -L1, 0).ball(0.092, 0.092, 0.092, 12).pop();
  l.set('#ffe3c2', 25, 4).limb([0, 0, 0], [0, -L2, 0], 0.078, 0.062, 12);
  const c = { '': ['#ff5f86', 0], slippers: ['#6fd3ff', 0], stripes: ['#ff5f86', 8] }[wear] as [string, number];
  s.set(c[0], 26, c[1]).push().mv(0, -0.01, 0.05).ball(0.102, 0.078, 0.15, 16).pop(); s.set('#fffaf2', 27).push().mv(0, 0.04, -0.005).ball(0.09, 0.04, 0.092, 14).pop(); if (wear === 'slippers') s.set('#fffaf2', 28).push().mv(0, 0.07, 0.13).ball(0.05, 0.045, 0.05, 10).pop();
  return { u, l, s };
}
export function zed(i: number) { const g = new Geo(); g.set('#ffffff', 248 + i, 5).limb([-0.13, 0.15, 0], [0.13, 0.15, 0], 0.034, 0.034, 6); g.limb([0.13, 0.15, 0], [-0.13, -0.15, 0], 0.034, 0.034, 6); g.limb([-0.13, -0.15, 0], [0.13, -0.15, 0], 0.034, 0.034, 6); return g; }
