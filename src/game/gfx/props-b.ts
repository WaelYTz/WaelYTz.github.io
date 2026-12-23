// Props shared by the slide and the sea: ribbon bows, music notes, books, long pencils and light clouds.
// Drawn where the pen is, like the things in things.ts; each one uses its id and a few after it.
import { Geo, PAT, type P3 } from './geo';
import { LINE } from './things';

/** a ribbon bow that looks to +z, about 2 wide */
export function bow(g: Geo, col = '#ff5d8f', id = 60, s = 1) {
  g.push().sc(s);
  for (const k of [-1, 1]) {
    g.set(col, id + (k > 0 ? 1 : 0)).push().mv(k * 0.3, -0.42, -0.04).rot(0, 0, k * 0.5).box(0.28, 0.8, 0.09, 0.04, 2).pop();
    g.set(col, id + (k > 0 ? 3 : 2)).push().mv(k * 0.55, 0.1, 0).rot(0, 0, k * 0.26).ball(0.52, 0.36, 0.2, 14).pop();
    g.set(LINE, id + 5, PAT.glow).line([[k * 0.22, 0.05, 0.19], [k * 0.46, 0.13, 0.225], [k * 0.7, 0.15, 0.2]], 0.024);
  }
  g.set(col, id + 4).ball(0.2, 0.23, 0.22, 12); return g.pop();
}
/** a music note, about 1 high */
export function note(g: Geo, col = '#fff2b0', id = 70, two = false) {
  g.set(col, id, PAT.glow).push().rot(0, 0, 0.35).ball(0.19, 0.14, 0.1, 10).pop(); g.limb([0.16, 0.04, 0], [0.16, 0.86, 0], 0.035, 0.035, 5);
  if (two) { g.push().mv(0.62, 0.08, 0).rot(0, 0, 0.35).ball(0.19, 0.14, 0.1, 10).pop(); g.limb([0.78, 0.12, 0], [0.78, 0.94, 0], 0.035, 0.035, 5); g.limb([0.16, 0.86, 0], [0.78, 0.94, 0], 0.075, 0.075, 5); }
  else g.tube([[0.16, 0.86, 0], [0.32, 0.7, 0], [0.4, 0.5, 0], [0.34, 0.36, 0]], (v) => 0.05 * (1 - v * 0.7), 5, 3);
  return g;
}
/** a closed book that lies flat, 2 wide, h high */
export function book(g: Geo, col = '#ff86b8', id = 80, h = 0.5) {
  g.set('#fffaf0', id).push().mv(0.04, h / 2, 0).box(1.86, h * 0.72, 1.3, 0.03, 2).pop();
  g.set(col, id + 1); for (const y of [0.05, h - 0.05]) g.push().mv(0, y, 0).box(2, 0.1, 1.45, 0.05, 2).pop(); g.push().mv(-0.98, h / 2, 0).box(0.14, h, 1.45, 0.07, 2).pop(); return g;
}
/** half of an open book, for one that flies: k is -1 or 1, the spine lies along z in the middle */
export function wing(k: number, col = '#ff86b8', id = 88) {
  const g = new Geo(); g.set(col, id).push().mv(k * 0.72, 0, 0).box(1.44, 0.07, 1.9, 0.03, 2).pop(); g.set('#fffaf0', id + 1, PAT.ruled).push().mv(k * 0.68, 0.09, 0).box(1.3, 0.13, 1.72, 0.05, 2, 0.02).pop(); return g;
}
/** a long pencil with its tip up; the tip is where the pen is, the rest goes down */
export function pole(g: Geo, len: number, r = 0.6, col = '#ffc93c', id = 100) {
  g.set(LINE, id).lathe([[r * 0.24, -r * 0.7], [1e-4, 0]], 8); g.set('#ffe6c4', id + 1, PAT.wood).lathe([[r, -r * 2.8], [r * 0.22, -r * 0.62]], 10); g.set(col, id + 2).lathe([[r, -len], [r, -r * 2.6]], 6); return g;
}
/** a cloud with few triangles, about 5 wide */
export function puff(g: Geo, col = '#fff1fb', id = 216) {
  for (const [a, b, c, d] of [[0, 0, 1.1, 0], [1.2, -0.2, 0.85, 0.2], [-1.25, -0.22, 0.9, -0.1], [0.5, 0.55, 0.75, -0.2], [2.1, -0.4, 0.5, 0], [-2.1, -0.42, 0.5, 0.1]]) g.set(col, id).push().mv(a, b, d).ball(c, c * 0.8, c * 0.8, 10).pop();
  return g;
}
/** little round glasses, 0.8 wide, looking to +z */
export function glasses(g: Geo, col = '#5a2f86', id = 96) {
  for (const k of [-1, 1]) { const P: P3[] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * 6.28318; P.push([k * 0.2 + Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0]); } g.set(col, id, PAT.glow).tube(P, 0.026, 6, 2); }
  return g.limb([-0.05, 0.03, 0], [0.05, 0.03, 0], 0.022, 0.022, 5);
}
