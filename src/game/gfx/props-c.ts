// Props of builder C: things that lie flat on a road (chalk, shadows, letters), and what stands in the traffic jam.
import { ARCH, Geo, HEART, PAT, hex, type P3, type RGB } from './geo';
import * as W from './things';

const LINE = W.LINE, G = PAT.glow, TAU = 6.28318, H = Math.PI / 2;

// ---- things that lie flat on the ground. They share the id of the ground (2), so no ink line runs round them
/** a shadow that belongs to a thing and moves with it; col is the colour of the ground in the shade */
export function blob(rx: number, rz: number, col: string, y = 0.02) { const g = new Geo(); g.set(col, 2, G).grid(24, 1, (u, v) => { const a = u * TAU, k = v * (1 + 0.05 * Math.sin(a * 3 + 1)); return [Math.cos(a) * rx * k, y, Math.sin(a) * rz * k, [0, 1, 0]]; }); return g; }
/** a chalk line through [x, z] points */
export function chalk(g: Geo, pts: [number, number][], w = 0.1, col = '#fffaf0', y = 0.035) {
  const L = pts.length - 1, at = (v: number): [number, number] => { const k = Math.min(L - 1e-6, Math.max(0, v) * L), i = Math.floor(k), f = k - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
  g.set(col, 2, G).grid(1, Math.max(5, L * 3), (u, v) => { const p = at(v), a = at(Math.max(0, v - 0.02)), b = at(Math.min(1, v + 0.02)), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, s = (u - 0.5) * 2 * w * (0.85 + 0.35 * Math.sin(v * 23 + p[0] * 5) * Math.sin(v * 7 + p[1])); return [p[0] - (dz / l) * s, y, p[1] + (dx / l) * s, [0, 1, 0]]; });
  return g;
}
/** letters in any colour, standing in the xy plane like Signs.letters; give them the id of what is behind them */
export function letters(g: Geo, S: W.Signs, text: string, w: number, col: RGB = [1, 0.98, 0.94], z = 0, id = 2) { const o = g.c.length; S.letters(g, text, w, z, id); for (let k = o; k < g.c.length; k += 3) { g.c[k] = col[0]; g.c[k + 1] = col[1]; g.c[k + 2] = col[2]; } return g; }
/** the same, lying on the ground, to be read from the +z side */
export function floorText(g: Geo, S: W.Signs, text: string, x: number, z: number, w: number, col?: RGB) { g.push().mv(x, 0.045, z).rot(-H, 0, 0); letters(g, S, text, w, col); return g.pop(); }

// ---- cheap building
/** a plain box of 12 triangles for things far away */
export function brick(g: Geo, w: number, h: number, d: number) { const S: P3 = [w / 2, h / 2, d / 2]; for (let a = 0; a < 3; a++) for (const q of [-1, 1]) g.grid(1, 1, (u, v) => { const p: P3 = [0, 0, 0], n: P3 = [0, 0, 0]; p[a] = q * S[a]; n[a] = q; p[(a + 1) % 3] = (u * 2 - 1) * S[(a + 1) % 3]; p[(a + 2) % 3] = (v * 2 - 1) * S[(a + 2) % 3]; return [...p, n]; }); return g; }
/** copies src into g; white parts take col. For many small still things in one mesh */
export function stamp(g: Geo, src: Geo, x: number, y: number, z: number, s = 1, yaw = 0, col?: string) { const o = g.c.length; g.push().mv(x, y, z).rot(0, yaw, 0).sc(s).add(src).pop(); if (col) { const t = hex(col); for (let k = 0; k < src.c.length; k++) g.c[o + k] = src.c[k] * t[k % 3]; } return g; }

// ---- the traffic jam
/** a bed that is a car: headboard behind, two headlights for eyes, sewn buttons for wheels. Looks towards +z, 3 long */
export function carBed(col: string, lid: string, blanket: [string, number], o: { cap?: string; wheel?: string; awake?: boolean } = {}) {
  const g = new Geo(); g.set('#ffe9d2', 10, PAT.wood).push().mv(0, 0.5, 0).box(1.42, 0.26, 2.8, 0.08, 1).pop();
  for (const s of [-1, 1]) for (const f of [-1, 1]) { g.push().mv(s * 0.8, 0.35, f * 0.92).rot(0, 0, -s * H); g.set(o.wheel ?? '#ffc93c', f > 0 ? 11 : 12).lathe([[1e-4, -0.1], [0.34, -0.09], [0.36, 0.0], [0.29, 0.07], [0.22, 0.03], [1e-4, 0.03]], 14); for (const a of [-1, 1]) for (const b of [-1, 1]) g.set(LINE, 13, G).push().mv(a * 0.085, 0.045, b * 0.085).grid(6, 1, (u, v) => [Math.cos(u * TAU) * 0.045 * v, 0, Math.sin(u * TAU) * 0.045 * v, [0, 1, 0]]).pop(); g.pop(); }
  g.set('#ffffff', 14).push().mv(0, 0.78, 0).box(1.4, 0.34, 2.6, 0.14, 2).pop(); g.set(blanket[0], 15, blanket[1]).push().mv(0, 0.92, 0.44).box(1.58, 0.44, 1.84, 0.18, 2, 0.1).pop(); g.set('#fffaf2', 16).push().mv(0, 1.08, -0.5).box(1.6, 0.17, 0.36, 0.08, 1).pop(); g.set('#efe8ff', 17).push().mv(0, 1.08, -0.98).rot(-0.25, 0, 0.05).box(1.12, 0.32, 0.56, 0.15, 2, 0.06).pop();
  g.set(col, 18).push().mv(0, 0.3, 1.42).slab(ARCH(1.66, 1.12, 0.46), 0.22, 0.08, 20, [0, 0.55]).pop(); g.set(col, 26).push().mv(0, 0.3, -1.42).slab(ARCH(1.7, 1.86, 0.62), 0.22, 0.08, 20, [0, 0.85]).pop(); g.set(lid, 27).push().mv(0, 1.72, -1.31).slab(HEART(0.52), 0.07, 0.03, 16).pop();
  for (const s of [-1, 1]) {
    g.set('#fff0dc', 19).push().mv(s * 0.45, 0.95, 1.53).rot(H, 0, 0).lathe([[0.25, -0.05], [0.31, -0.02], [0.3, 0.05], [0.23, 0.06]], 14).pop(); g.set('#ffe58a', 20, G).push().mv(s * 0.45, 0.93, 1.55).ball(0.25, 0.25, 0.1, 11).pop();
    if (o.awake) { g.set(LINE, 22, G).push().mv(s * 0.45 - 0.02, 0.9, 1.655).ball(0.085, 0.11, 0.03, 9).pop(); g.set(lid, 21).push().mv(s * 0.45, 1.06, 1.58).ball(0.265, 0.14, 0.12, 11).pop(); }
    else { g.set(lid, 21).push().mv(s * 0.45, 0.985, 1.57).ball(0.262, 0.235, 0.12, 11).pop(); const E: P3[] = []; for (let i = 0; i <= 6; i++) { const q = (i / 6) * 2 - 1; E.push([s * 0.45 + q * 0.21, 0.9 - 0.1 * (1 - q * q), 1.67 - 0.03 * q * q]); } g.set(LINE, 22, G).tube(E, 0.024, 5, 2); }
    g.set('#ff9dbf', 25).push().mv(s * 0.67, 0.66, 1.53).ball(0.09, 0.06, 0.03, 7).pop(); g.set('#ff5d7e', 28, G).push().mv(s * 0.58, 0.72, -1.54).ball(0.13, 0.1, 0.05, 7).pop();
  }
  if (o.awake) g.set('#5a1f4d', 23, G).push().mv(0, 0.6, 1.54).ball(0.14, 0.13, 0.03, 10).pop(); else g.set(LINE, 23, G).tube([[-0.09, 0.61, 1.545], [0, 0.565, 1.55], [0.09, 0.61, 1.545]], 0.018, 5, 2);
  g.set('#d9d3ff', 24).tube([[-0.84, 0.36, 1.4], [-0.55, 0.33, 1.6], [0.55, 0.33, 1.6], [0.84, 0.36, 1.4]], 0.085, 7, 2);
  if (o.cap) { g.set(o.cap, 29, PAT.stripes).tube([[0.5, 1.92, -1.42], [0.56, 2.32, -1.42], [0.86, 2.52, -1.4], [1.1, 2.22, -1.36]], (v) => 0.27 * (1 - v) + 0.05, 9, 3); g.set('#ffffff', 30).push().mv(1.12, 2.12, -1.35).ball(0.11, 0.11, 0.11, 8).pop(); }
  return g;
}
/** a fat pillow with a sleeping face on its +z side */
export function facePillow(col = '#fff8ff', trim = '#7fd8f0') { const g = new Geo(); g.set(col, 40).push().mv(0, 0.36, 0).box(1.75, 0.6, 2.2, 0.27, 4, 0.13).pop(); for (const a of [-1, 1]) for (const b of [-1, 1]) g.set(trim, 41).push().mv(a * 0.84, 0.36, b * 1.06).ball(0.13, 0.13, 0.13, 8).pop(); g.push().mv(0, 0.36, 1.235); W.sleepyFace(g, 0.27, 0.02, 0, 43, 1.8); g.set(LINE, 43, G).tube([[-0.06, -0.12, 0], [0, -0.15, 0], [0.06, -0.12, 0]], 0.02, 5, 2); g.pop(); return g; }
export function sheep(face = '#4a3a86') {
  const g = new Geo(); for (const [x, y, z, r] of [[0, 0.78, 0, 0.5], [0, 0.82, 0.38, 0.38], [0, 0.8, -0.4, 0.4], [0.3, 0.7, 0.12, 0.32], [-0.3, 0.7, 0.12, 0.32], [0.24, 0.72, -0.3, 0.3], [-0.24, 0.72, -0.3, 0.3], [0, 1.08, 0.05, 0.34]]) g.set('#fff6fb', 50).push().mv(x, y, z).ball(r, r * 0.86, r, 11).pop();
  g.set(face, 51).push().mv(0, 0.92, 0.78).ball(0.22, 0.27, 0.24, 12).pop(); for (const s of [-1, 1]) { g.set(face, 51).push().mv(s * 0.28, 0.98, 0.72).rot(0, 0, s * 0.5).ball(0.14, 0.06, 0.07, 8).pop(); for (const f of [-1, 1]) g.set(face, 52).limb([s * 0.22, 0.5, f * 0.32], [s * 0.22, 0.04, f * 0.32], 0.075, 0.065, 6); g.set('#ffffff', 53, G).push().mv(s * 0.1, 0.94, 0.995).ball(0.06, 0.018, 0.02, 7).pop(); }
  g.set('#fff6fb', 50).push().mv(0, 1.16, 0.7).ball(0.19, 0.13, 0.17, 9).pop(); return g;
}
const EAR: [number, number][] = [[1e-4, 0.36], [0.1, 0.2], [0.21, 0], [1e-4, 0]];
function catHead(g: Geo, O: string, D: string, id: number) {
  g.set(O, id).ball(0.62, 0.48, 0.5, 18);
  for (const s of [-1, 1]) { g.set(O, id + 1).push().mv(s * 0.36, 0.36, 0).rot(0, 0, -s * 0.3).lathe(EAR, 8).pop(); g.set('#ff9dbf', id + 2).push().mv(s * 0.36, 0.4, 0.09).rot(0.1, 0, -s * 0.3).sc(0.6).lathe(EAR, 8).pop(); g.set(LINE, id + 3, G); for (const q of [-0.05, 0.05]) g.tube([[s * 0.34, -0.08 + q, 0.44], [s * 0.62, -0.06 + q * 2.6, 0.42], [s * 0.88, -0.09 + q * 4, 0.36]], 0.014, 4, 2); }
  g.push().mv(0, 0, 0.47); W.sleepyFace(g, 0.24, 0.03, 0.02, id + 4, 1.9); g.pop(); g.set('#ff7fa0', id + 6).push().mv(0, -0.06, 0.5).ball(0.06, 0.042, 0.03, 8).pop(); for (const s of [-1, 1]) g.set(LINE, id + 3, G).tube([[0, -0.11, 0.5], [s * 0.05, -0.155, 0.495], [s * 0.12, -0.13, 0.485]], 0.015, 4, 2);
  for (const x of [-0.13, 0, 0.13]) g.set(D, id + 7).limb([x, 0.37, 0.33], [x * 0.8, 0.22, 0.45], 0.032, 0.02, 5);
}
/** the cat that blocks the motorway, curled up; the face looks to +z */
export function catAsleep(O = '#ffb35c', D = '#e8803c') {
  const g = new Geo(); g.set(O, 60).push().mv(0, 0.52, -0.1).ball(1.42, 0.68, 1.02, 22).pop(); g.push().mv(0.72, 0.5, -0.05).ball(0.78, 0.62, 0.88, 16).pop();
  for (const [x, w] of [[-0.35, 1.0], [0.1, 1.05], [0.55, 1.04], [0.98, 0.88]]) g.set(D, 61).tube([[x - 0.04, 0.5 + 0.35 * w, -0.85 * w], [x, 0.58 + 0.67 * w, -0.1], [x + 0.03, 0.5 + 0.36 * w, 0.64 * w]], (v) => 0.075 * Math.sin(v * 3.1) + 0.02, 6, 4);
  g.push().mv(-0.72, 0.47, 0.72); catHead(g, O, D, 62); g.pop();
  g.set(O, 72).tube([[1.35, 0.3, 0.2], [1.1, 0.2, 0.85], [0.35, 0.17, 1.12], [-0.05, 0.16, 1.2]], (v) => 0.2 - 0.05 * v, 10, 5); g.set('#fff6e8', 73).push().mv(-0.1, 0.16, 1.22).ball(0.2, 0.17, 0.17, 10).pop(); for (const s of [0, 1]) g.set('#fff6e8', 74 + s).push().mv(-1.05 + s * 0.5, 0.12, 1.14).ball(0.2, 0.13, 0.22, 10).pop(); return g;
}
/** the same cat on its feet, looking to +z */
export function catUp(O = '#ffb35c', D = '#e8803c') {
  const g = new Geo(); g.set(O, 60).limb([0, 1.05, -0.95], [0, 1.1, 0.7], 0.52, 0.46, 16); for (const z of [-0.8, -0.35, 0.1]) g.set(D, 61).tube([[-0.5, 1.05, z], [-0.35, 1.45, z], [0, 1.61, z], [0.35, 1.45, z], [0.5, 1.05, z]], 0.06, 5, 3);
  for (const s of [-1, 1]) for (const f of [-1, 1]) { g.set(O, f > 0 ? 76 : 77).limb([s * 0.27, 0.8, f * 0.72 - 0.1], [s * 0.28, 0.14, f * 0.76 - 0.1], 0.18, 0.15, 9); g.set('#fff6e8', 78).push().mv(s * 0.28, 0.1, f * 0.76).ball(0.18, 0.11, 0.23, 9).pop(); }
  g.set(O, 72).tube([[0, 1.2, -1.35], [0, 1.7, -1.8], [0.05, 2.5, -1.7], [0.2, 2.8, -1.4]], (v) => 0.17 - 0.05 * v, 9, 4); g.push().mv(0, 1.75, 1.12); catHead(g, O, D, 62); g.pop(); return g;
}
/** a traffic cone that sleeps */
export function cone(col = '#ff8a4c') { const g = new Geo(); g.set(col, 80).push().mv(0, 0.06, 0).box(0.72, 0.12, 0.72, 0.05, 1).pop(); g.set(col, 81).lathe([[0.29, 0.1], [0.235, 0.36], [0.23, 0.38]], 14); g.set('#fffaf2', 82).lathe([[0.235, 0.37], [0.165, 0.68]], 14); g.set(col, 83).lathe([[0.168, 0.67], [0.09, 1.02], [0.05, 1.07], [1e-4, 1.08]], 14); g.push().mv(0, 0.53, 0.205).rot(-0.2, 0, 0).sc(0.62); W.sleepyFace(g, 0.15, 0, 0, 84, 1); g.pop(); return g; }
/** a street lamp with a sleeping bedside shade; the arm reaches over the road (+z) */
export function roadLamp(h = 5.4, reach = 2.3, col = '#ffc98a') {
  const g = new Geo(); g.set('#6a4aa8', 100).lathe([[1e-4, 0], [0.42, 0], [0.4, 0.12], [0.17, 0.26], [0.12, 0.6], [1e-4, 0.6]], 12); g.tube([[0, 0.3, 0], [0, h * 0.55, 0], [0, h * 0.93, 0.15], [0, h * 1.03, reach * 0.5], [0, h * 0.97, reach]], 0.09, 8, 5);
  g.push().mv(0, h * 0.97 - 0.1, reach); g.set(col, 101, G).lathe([[1e-4, 0.12], [0.3, 0.1], [0.34, 0.06], [0.72, -0.72], [0.68, -0.74]], 18); g.set('#fff2cf', 102, G).push().mv(0, -0.72, 0).ball(0.3, 0.26, 0.3, 12).pop(); g.push().mv(0, -0.34, 0.56).rot(-0.45, 0, 0); W.sleepyFace(g, 0.2, 0, 0, 103, 1.6); g.pop(); g.set('#6a4aa8', 105).lathe([[1e-4, 0.24], [0.12, 0.2], [0.2, 0.1], [1e-4, 0.1]], 10); g.pop(); return g;
}
/** hangs from its pen, so that it can swing */
export function bell(s = 1, col = '#ffc93c') { const g = new Geo(); g.sc(s); g.set(col, 110).lathe([[1e-4, 0], [0.12, -0.02], [0.2, -0.14], [0.26, -0.36], [0.36, -0.5], [0.33, -0.52], [1e-4, -0.42]], 16); g.set('#e09a2c', 111).push().mv(0, -0.54, 0).ball(0.09, 0.09, 0.09, 8).pop(); g.set('#7a5cc4', 112).push().mv(0, 0.04, 0).ball(0.07, 0.07, 0.07, 7).pop(); return g; }
