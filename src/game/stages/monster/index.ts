// The Monster Under the Bed: Mister Under, his sixteen rules, and a gate that needs a guard.
import { Geo, PAT, V, lerp, rng, wrap } from '../../gfx/geo';
import * as W from '../../gfx/things';
import { stage } from '../kit';

const FUR = '#7fe3d2', LID = '#58c4b6', GATE = { x: 8, z: -15.6 }, INTO = { x: 13.2, z: -19.6 };
const cap = (u: number, v: number, from: number, rx: number, ry: number, rz: number): [number, number, number, [number, number, number]] => { const t = u * 6.28318, f = from + v * (Math.PI - from), x = Math.sin(f) * Math.cos(t), y = -Math.cos(f), z = Math.sin(f) * Math.sin(t); return [x * rx, y * ry, z * rz, [x, y, z]]; };

/** Mister Under, 2.4 wide and 2.6 high; the lids and the open mouth are separate because they move */
function under(g: Geo) {
  g.push().mv(0, 1.12, 0).set(FUR, 1); g.grid(72, 46, (u, v) => { const t = u * 6.28318, f = v * Math.PI, b = 1 + 0.045 * Math.abs(Math.sin(t * 7 + Math.floor(v * 9) * 1.7)) * Math.sin(f) + 0.036 * Math.abs(Math.sin(v * 9 * Math.PI)), x = Math.sin(f) * Math.cos(t), y = -Math.cos(f), z = Math.sin(f) * Math.sin(t); return [x * 1.22 * b, Math.max(-1.1, y * 1.18 * b), z * 0.95 * b, [x / 1.22, y / 1.18, z / 0.95]]; }); g.pop();
  for (const s of [-1, 1]) {
    g.set('#ffe9c4', 2).push().mv(s * 0.44, 2.12, 0).rot(0, 0, -s * 0.26).lathe([[1e-4, -0.1], [0.16, -0.05], [0.13, 0.15], [0.085, 0.33], [0.03, 0.47], [1e-4, 0.5]], 14).pop();
    g.set(FUR, 3).push().mv(s * 0.98, 1.92, -0.05).rot(0, 0, -s * 0.75).ball(0.18, 0.33, 0.12, 16).pop(); g.set('#ffa9c8', 4).push().mv(s * 0.985, 1.915, 0.055).rot(0, 0, -s * 0.75).ball(0.1, 0.22, 0.04, 14).pop();
    const x = s * 0.37; g.set('#ffffff', 8).push().mv(x, 1.5, 0.76).ball(0.285, 0.315, 0.2, 24).pop(); g.set(W.LINE, 9, PAT.glow).push().mv(x - s * 0.045, 1.445, 0.945).ball(0.125, 0.15, 0.045, 18).pop(); g.set('#ffffff', 10, PAT.glow).push().mv(x - s * 0.045 - 0.045, 1.51, 0.992).ball(0.036, 0.04, 0.012, 10).pop();
    g.set('#ff9dc0', 12).push().mv(s * 0.74, 1.12, 0.745).rot(0, s * 0.55, 0).ball(0.15, 0.085, 0.03, 14).pop();
    g.set('#ef3f60', 20, PAT.dots).push().mv(s * 0.17, 0.79, 1.0).rot(0, 0, s * 0.1).sc(s, 1, 1).lathe([[1e-4, -0.12], [0.13, -0.1], [0.12, 0], [0.13, 0.1], [1e-4, 0.12]], 12).pop();
    g.set(FUR, s > 0 ? 17 : 16).tube(s < 0 ? [[-1.08, 1.1, 0.18], [-1.04, 0.66, 0.72], [-0.42, 0.46, 1.16], [0.2, 0.42, 1.38]] : [[1.08, 1.12, 0.18], [1.26, 0.88, 0.62], [1.14, 0.78, 1.06], [0.78, 0.84, 1.36]], (v) => 0.205 - 0.03 * v, 14, 5);
    const h = s < 0 ? [0.26, 0.42, 1.4] : [0.74, 0.85, 1.39]; for (let i = 0; i < 3; i++) g.push().mv(h[0] - s * 0.05, h[1] + (i - 1) * 0.105, h[2] + 0.05).ball(0.115, 0.07, 0.105, 12).pop();
  }
  g.set('#ffc93c', 21).push().mv(0, 0.79, 1.06).ball(0.06, 0.07, 0.05, 10).pop();
  g.set(W.LINE, 13, PAT.glow).tube([[-0.21, 1.04, 0.985], [-0.105, 0.965, 1.01], [0, 1.005, 1.015], [0.105, 0.965, 1.01], [0.21, 1.04, 0.985]], 0.021, 6, 4); for (const s of [-1, 1]) g.set('#ffffff', 14, PAT.glow).push().mv(s * 0.1, 0.94, 1.01).rot(0, 0, Math.PI).lathe([[1e-4, -0.03], [0.048, -0.02], [0.035, 0.05], [1e-4, 0.105]], 8).pop();
  // the key it never lets go of
  g.push().mv(0.62, 0.66, 1.2).rot(-0.1, -0.12, -0.62).sc(0.96); g.set('#ffc93c', 15); g.grid(12, 40, (u, v) => { const a = v * 6.28318, b = u * 6.28318, c = 0.27 + 0.092 * Math.cos(b); return [Math.sin(a) * c, 0.62 + Math.cos(a) * c, 0.092 * Math.sin(b), [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)]]; }); g.limb([0, 0.3, 0], [0, -0.86, 0], 0.082, 0.082, 12); g.push().mv(0.16, -0.6, 0).box(0.26, 0.13, 0.13, 0.04, 2).pop(); g.push().mv(0.19, -0.82, 0).box(0.34, 0.13, 0.13, 0.04, 2).pop(); g.pop();
  return g;
}
function bunny(col: string) {
  const g = new Geo(); g.set(col, 2).push().mv(0, 0.32, 0); g.grid(22, 14, (u, v) => { const [x, y, z, n] = cap(u, v, 0, 1, 1, 1), b = 1 + 0.1 * Math.abs(Math.sin(u * 28 + v * 9)); return [x * 0.4 * b, y * 0.32 * b, z * 0.42 * b, n]; }); g.pop();
  for (const s of [-1, 1]) { g.set(col, 3).push().mv(s * 0.13, 0.74, -0.08).rot(-0.2, 0, -s * 0.22).ball(0.075, 0.25, 0.05, 10).pop(); g.set(W.LINE, 4, PAT.glow).push().mv(s * 0.13, 0.4, 0.4).ball(0.036, 0.055, 0.02, 8).pop(); }
  g.set('#ff9dc0', 5).push().mv(0, 0.31, 0.44).ball(0.035, 0.025, 0.02, 8).pop(); return g;
}
function ghost() {
  const g = new Geo(); g.set('#fdf9ff', 30, PAT.skin).grid(44, 22, (u, v) => { const a = u * 6.28318, w = v * v, r = 0.6 * Math.sin(Math.min(v * 2.1, 1.57)) + 0.16 * v + 0.07 * w * Math.sin(a * 7), y = 1.42 * (1 - v) + 0.06 * w * Math.cos(a * 7); return [Math.cos(a) * r, y, Math.sin(a) * r, [Math.cos(a), 0.9 - v, Math.sin(a)]]; }, true);
  for (const s of [-1, 1]) { g.set(W.LINE, 31, PAT.glow).push().mv(s * 0.17, 0.96, 0.6).ball(0.065, 0.11, 0.03, 12).pop(); g.set('#ffb3c6', 32).push().mv(s * 0.32, 0.8, 0.58).ball(0.07, 0.04, 0.02, 8).pop(); }
  g.set(W.LINE, 33, PAT.glow).push().mv(0, 0.78, 0.655).ball(0.045, 0.055, 0.02, 10).pop(); return g;
}
function shadow(tag: (g: Geo) => void) {
  const g = new Geo(); g.set('#4a35a0', 40).grid(36, 26, (u, v) => { const a = u * 6.28318, r = 0.82 * Math.sin(Math.min(v * 2.6, 1.57)) + 0.1 * v + 0.05 * Math.sin(v * 9), w = v > 0.93 ? 0.08 * Math.sin(a * 9) : 0; return [Math.cos(a) * r, 3.5 * (1 - v) + w, Math.sin(a) * r * 0.86, [Math.cos(a), 0.7 - v, Math.sin(a)]]; }, true);
  for (const s of [-1, 1]) { g.set('#4a35a0', 42).tube([[s * 0.74, 2.1, 0.1], [s * 1.22, 1.6, 0.3], [s * 1.02, 1.1, 0.7]], 0.12, 9, 5); g.push().mv(s * 1.0, 1.02, 0.74).ball(0.19, 0.16, 0.16, 12).pop(); g.set('#fff0a8', 43, PAT.glow).push().mv(s * 0.3, 2.86, 0.64).ball(0.15, 0.17, 0.06, 14).pop(); g.set(W.LINE, 44, PAT.glow).push().mv(s * 0.27, 2.84, 0.7).ball(0.055, 0.075, 0.03, 10).pop(); }
  g.set('#8c1f4e', 45, PAT.glow).push().mv(0, 2.2, 0.68).ball(0.6, 0.25, 0.13, 20).pop(); g.set('#ffffff', 46, PAT.glow); for (let i = -5; i <= 5; i++) for (const d of [1, -1]) { const x = i * 0.1; g.push().mv(x, 2.2 + d * 0.23 * Math.sqrt(1 - (i / 6.2) ** 2), 0.8 - x * x * 0.24).rot(0, 0, d > 0 ? Math.PI : 0).lathe([[0.05, 0], [0.03, 0.09], [1e-4, 0.15]], 6).pop(); }
  g.set('#fffaf2', 47).push().mv(0.3, 1.52, 0.86).rot(-0.05, 0.1, 0.08).box(0.86, 0.46, 0.04, 0.03, 2); tag(g); g.pop(); return g;
}
/** our bed in the wrong colours; the one eye that peeks is separate */
function twin() {
  const g = new Geo(), F = '#9fb8f0'; g.ink(F, PAT.wood).push().mv(0, 0.78, 0).box(1.6, 0.24, 2.8, 0.08).pop(); g.ink(F, PAT.wood).push().mv(0, 1.2, -1.42).box(1.72, 1.4, 0.16, 0.12).pop(); g.ink(F, PAT.wood).push().mv(0, 0.92, 1.42).box(1.66, 0.56, 0.14, 0.08).pop();
  for (const a of [-0.68, 0.68]) for (const b of [-1.25, 1.25]) { g.ink(F, PAT.wood).limb([a, 0.72, b], [a, 0.1, b], 0.1, 0.08, 8); g.ink('#ffc93c').push().mv(a, 0.07, b + 0.05).ball(0.13, 0.09, 0.2, 10).pop(); }
  g.ink('#f4efff').push().mv(0, 1.0, 0).box(1.46, 0.3, 2.6, 0.12, 3, 0.05).pop(); g.ink('#fffaf2').push().mv(0, 1.36, -1.1).rot(-0.5, 0, 0).box(1.2, 0.34, 0.6, 0.15, 3, 0.1).pop(); g.ink('#54cbb4', PAT.stars).push().mv(0, 1.14, 0.42).box(1.72, 0.42, 1.9, 0.18, 3, 0.1).pop();
  g.push().mv(0, 1.72, -0.72); g.ink('#ffe3cc', PAT.skin).ball(0.46, 0.42, 0.42, 20); g.ink('#f7f2ff').push().mv(0, 0.14, -0.08).ball(0.52, 0.42, 0.46, 18).pop(); for (let i = 0; i < 7; i++) g.ink('#f7f2ff').push().mv((i - 3) * 0.13, 0.26 - Math.abs(i - 3) * 0.035, 0.34).rot(0.5, 0, (i - 3) * 0.12).ball(0.09, 0.15, 0.05, 8).pop();
  g.set(W.LINE, 60, PAT.glow).tube([[-0.25, -0.02, 0.4], [-0.17, -0.06, 0.415], [-0.09, -0.02, 0.42]], 0.018, 6, 3); g.tube([[-0.07, -0.19, 0.4], [0.02, -0.21, 0.4], [0.12, -0.16, 0.39]], 0.016, 6, 3); g.pop(); return g;
}

/** the blanket of the big bed: 62 wide, 6.9 long, in square pieces so that the stars keep their shape */
function hanging(g: Geo) {
  const at = (x: number, v: number): [number, number, number] => [x, -6.9 * v - 0.18 * Math.sin(x * 1.1) * v, Math.sin(x * 1.7) * 0.7 * (0.25 + 0.75 * v) + Math.sin(x * 0.6 + 1) * 0.5 * v], hem: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) g.set('#ef3f60', 201, PAT.stars).grid(12, 6, (u, v) => at(-31 + (i + u) * 6.9, v)); for (let i = 0; i <= 100; i++) hem.push(at(-31 + i * 0.62, 1)); g.set('#fffaf2', 202).tube(hem, 0.22, 7, 1);
}

export default stage({
  id: 'monster', tune: 'grand',
  palette: { sky: ['#ffc4de', '#b877dc', '#3a2788', '#170c48'], fog: ['#9a5fd0', '#4a3398'], mist: [17, 0.02, 0.82], shade: '#6a55cc', ink: '#130834', ground: ['#7d62d0', '#6d54c2', '#8d6cda', '#d9b2ee', '#43309a'], key: [-0.36, 0.78, 0.52], moon: [0, -1, 0, 0.001] },
  build(k) {
    const r = rng(7), DESK = -15.4;
    k.ground({ floor: 'planks', size: 92, cz: -8, edge: { x: 0, z: -4, r: 18.5 }, darks: [{ x: 0, z: -16.6, r: 3.6 }, { x: -11, z: 2, r: 2.4, rz: 3.2 }, { x: -14.6, z: 8, r: 2.6 }, { x: 14.6, z: 8, r: 2.6 }, { x: 13.2, z: 2.2, r: 1.4 }] });
    k.spot('desk', 0, -11.6, 2.4); k.spot('gate', GATE.x, GATE.z + 1.4, 1.9); k.cam.roof = 9.2;

    // ---- the big bed, seen from below: slats, mattress, legs like towers, the blanket all around with light under it
    const big = new Geo();
    for (let z = 13, i = 0; z > -36; z -= 3.3, i++) { big.ink(i % 2 ? '#ffe0bd' : '#f7d2b0', PAT.wood).push().mv(0, 9.9, z).rot(0, 0.012 * Math.sin(i * 3), 0).box(48, 0.5, 1.7, 0.14, 2).pop(); big.ink('#cfc2ff', PAT.skin).push().mv(0, 10.75, z - 1.65).sc(1, 0.8, 1).limb([-24, 0, 0], [24, 0, 0], 1.02, 1.02, 14).pop(); }
    for (const [x, z] of [[-14.6, 8], [14.6, 8], [-14.6, -28], [14.6, -28]]) { big.ink('#ffe6c8', PAT.wood).push().mv(x, 0, z).lathe([[1e-4, 0], [1.5, 0], [1.75, 0.5], [1.3, 1.3], [1.15, 2], [1.7, 2.7], [1.9, 4], [1.55, 5.6], [1.2, 6.6], [1.75, 7.2], [1.9, 7.8], [1.9, 10]], 26).pop(); k.solid({ x, z, r: 2, h: 9 }); }
    big.push().mv(0, 10, -33); hanging(big); big.pop(); for (const s of [-1, 1]) { big.push().mv(s * 24, 10, -8).rot(0, -s * Math.PI / 2, 0); hanging(big); big.pop(); }
    k.add(big);

    // ---- what gets lost under a bed
    const lost = new Geo();
    lost.push().mv(-11, 0, 2).rot(0, 0.7, 0); lost.ink('#a82a4c').push().mv(0, 0.26, 0).ball(1.5, 0.28, 3, 22).pop(); lost.ink('#5a2a72').push().mv(0, 0.62, -0.7).ball(1.18, 0.5, 1.7, 18).pop(); lost.ink('#ff5d7e', PAT.dots).push().mv(0, 0.35, 1.15).ball(1.56, 1.5, 1.82, 24).pop(); lost.ink('#fffaf2').tube([[-1.5, 0.5, 0.3], [-1.1, 1.35, 0.1], [0, 1.8, 0], [1.1, 1.35, 0.1], [1.5, 0.5, 0.3]], (v) => 0.26 + 0.05 * Math.sin(v * 40), 10, 6); lost.pop(); k.solid({ x: -11, z: 2, r: 2.3 }); k.solid({ x: -9.6, z: 3.8, r: 1.6 });
    W.put(lost, 13.2, 0, 2.2, (g) => W.spool(g, '#ff86b8', 90), 1.35, 0.4); k.solid({ x: 13.2, z: 2.2, r: 1.4 }); W.put(lost, -5.2, 0.02, 5.6, (g) => W.button(g, '#ffc93c', 95, 1.15)); lost.push().mv(5.4, 0.3, 3.4).rot(0, 0.5, Math.PI / 2).sc(0.3); W.pencil(lost, '#8ff0c0', 130); lost.pop(); W.put(lost, -13.4, 0, -8.6, (g) => W.clock(g, '#7be0cf', 220), 2.5, 0.9); k.solid({ x: -13.4, z: -8.6, r: 1.3 });
    k.add(lost);
    const marble = new Geo(); marble.set('#9fe4ff', 30, PAT.skin).ball(0.95, 0.95, 0.95, 24); for (let i = 0; i < 3; i++) { marble.set(['#ff86b8', '#fff6d0', '#8f6bea'][i], 31 + i, PAT.glow).push().rot(i * 0.5, i * 1.9, 0.4).tube([[-0.5, -0.82, 0.05], [-0.2, -0.3, 0.9], [0.3, 0.35, 0.86], [0.5, 0.8, 0.2]], 0.075, 6, 5).pop(); } k.push('marble', marble, { x: 6.4, z: -3.4, r: 0.95, m: 0.8, rolls: true });

    // ---- the night water desk
    const desk = new Geo(); desk.push().mv(0, 0, DESK); desk.ink('#c98a62', PAT.wood).push().mv(0, 1.62, 0).box(6.4, 0.3, 1.9, 0.12).pop(); desk.ink('#a96f58', PAT.wood).push().mv(0, 0.8, 0.45).box(5.7, 1.4, 0.24, 0.06).pop(); for (const s of [-1, 1]) { desk.ink('#8f5a50', PAT.wood).push().mv(s * 2.72, 0.78, -0.1).box(0.44, 1.5, 1.5, 0.1).pop(); desk.ink('#dba277', PAT.wood).push().mv(s * 1.75, 0.82, 0.6).box(1.3, 0.86, 0.1, 0.05).pop(); desk.ink('#ffc93c').push().mv(s * 1.75, 0.86, 0.68).ball(0.09).pop(); }
    desk.ink('#fffaf2').push().mv(0, 0.86, 0.62).box(1.7, 0.72, 0.05, 0.03).pop(); desk.push().mv(0, 0.86, 0.65); k.signs.letters(desk, 'NIGHT\nWATER', 1.55, 0.01); desk.pop();
    W.put(desk, -2.35, 1.77, -0.1, (g) => W.lamp(g, 100), 1.25); desk.ink('#ffc93c').push().mv(2.25, 1.77, 0.3).lathe([[1e-4, 0.42], [0.06, 0.42], [0.1, 0.34], [0.3, 0.2], [0.36, 0.06], [1e-4, 0.05]], 18).pop(); desk.ink('#fffaf2', PAT.ruled).push().mv(-0.85, 1.8, 0.35).rot(0, 0.25, 0).box(0.95, 0.05, 0.7, 0.02).pop(); W.put(desk, 2.75, 1.77, -0.45, (g) => W.mug(g, '#8fe6da', 64), 1.1, 2); desk.pop();
    // a plant without leaves, and the last leaf
    desk.push().mv(4.35, 0, -13.9); desk.ink('#ff8a6b').lathe([[1e-4, 0], [0.42, 0], [0.56, 0.72], [0.62, 0.74], [0.62, 0.88], [1e-4, 0.8]], 18); desk.ink('#8a5a4a', PAT.wood).tube([[0, 0.7, 0], [0.05, 1.3, 0], [-0.08, 1.9, 0.02], [0.1, 2.5, 0]], (v) => 0.09 - 0.05 * v, 7, 5); desk.limb([0, 1.4, 0], [0.55, 2.05, 0.1], 0.05, 0.02, 6).limb([-0.04, 1.75, 0], [-0.5, 2.3, 0], 0.045, 0.02, 6).limb([0.03, 2.1, 0], [0.4, 2.7, -0.1], 0.04, 0.02, 6); desk.ink('#ffb35c').push().mv(-0.6, 0.06, 0.9).rot(0, 0.7, 0).ball(0.3, 0.035, 0.15, 12).pop(); desk.pop(); k.solid({ x: 4.35, z: -13.9, r: 0.7 }); k.notice('leaf', 4.35, -13.9, 1.4, 1, 2.6);
    // hanging sign, pencil fence with a gap, shelf of cups behind it
    desk.push().mv(0, 7.75, DESK - 0.4); k.signs.board(desk, 'ASK NICELY', 4.2); for (const s of [-1, 1]) desk.ink('#fff6e6').limb([s * 1.6, 0.5, 0], [s * 1.6, 2.2, 0], 0.03, 0.03, 5); desk.pop();
    const COL = ['#ffc93c', '#ff86b8', '#8fe6da', '#b9a7ff', '#ff8a6b', '#8ff0c0']; for (let x = -19.4, i = 0; x < 19.5; x += 0.72, i++) { if (Math.abs(x) < 3.4 || Math.abs(x - GATE.x) < 2.15) continue; desk.push().mv(x, 3.0 + 0.3 * Math.sin(i * 2.1), GATE.z + 0.12 * Math.sin(i * 1.3)).rot(Math.PI, 0, 0.05 * Math.sin(i * 1.7)).sc(0.31); W.pencil(desk, COL[i % 6], 140 + (i % 5) * 6, 6); desk.pop(); if (i % 2 === 0) k.solid({ x, z: GATE.z, r: 0.78 }); }
    for (const x of [-2.4, -0.8, 0.8, 2.4]) k.solid({ x, z: DESK, r: 1.05 }); const shut = k.solid({ x: GATE.x, z: GATE.z, r: 2.1 });
    desk.push().mv(GATE.x, 0, -22.4); desk.ink('#a96f58', PAT.wood).push().mv(0, 2.3, -0.3).box(6.6, 4.6, 0.2, 0.08).pop(); for (let y = 0; y < 3; y++) { desk.ink('#dba277', PAT.wood).push().mv(0, 0.8 + y * 1.35, 0.1).box(6.4, 0.16, 0.8, 0.05).pop(); for (let i = 0; i < 6; i++) W.put(desk, -2.6 + i * 1.04, 0.88 + y * 1.35, 0.15, (g) => W.mug(g, COL[(i + y * 2) % 6], 170 + ((i + y) % 4) * 3), 1.15, i + y); } desk.pop();
    desk.push().mv(GATE.x + 3.1, 0, GATE.z + 1); k.signs.post(desk, 'GATE', 1.7, 2.1); desk.pop(); k.add(desk);

    // ---- sixteen notes on the wall; number four is loose
    const wall = new Geo(), N = { x: -8.3, z: -14.6 }; wall.push().mv(N.x, 0, N.z); wall.ink('#b9805f', PAT.wood).push().mv(0, 3.15, 0).box(7.4, 4.7, 0.24, 0.1).pop(); for (const s of [-1, 1]) wall.ink('#8f5a50', PAT.wood).limb([s * 3.35, 0, -0.16], [s * 3.35, 5.9, -0.16], 0.17, 0.14, 8);
    const at = (i: number): [number, number, number] => [(i % 4 - 1.5) * 1.72 + 0.09 * Math.sin(i * 5), 4.72 - Math.floor(i / 4) * 1.05 + 0.06 * Math.cos(i * 3), 0.08 * Math.sin(i * 7.7)], paper = (g: Geo, i: number, text?: string) => { g.ink(['#fffaf2', '#fff0a8', '#ffd1e6', '#d6f4ff'][(i * 7) % 4], text ? 0 : PAT.ruled).box(1.4, 0.82, 0.04, 0.02, 2); if (text) k.signs.letters(g, text, 1.35, 0.03); g.ink('#ef3f60', PAT.glow).push().mv(0, 0.33, 0.05).ball(0.07).pop(); };
    const TEXT: Record<number, string> = { 0: '1  THE SECRET\nSTAYS SECRET', 3: '4  NO WATER\nAFTER LAST LEAF', 4: '5  NOT TOO\nMUCH' }; for (let i = 0; i < 16; i++) if (i !== 3) { const [x, y, a] = at(i); wall.push().mv(x, y, 0.16).rot(0, 0, a); paper(wall, i, TEXT[i]); wall.pop(); }
    wall.push().mv(0, 5.95, 0.1); k.signs.board(wall, 'MY 16 RULES', 3.4); wall.pop(); wall.pop(); k.add(wall); for (const x of [-11, -9.2, -7.4, -5.6]) k.solid({ x, z: N.z, r: 0.95 });
    const four = new Geo(); paper(four, 3, TEXT[3]); const [fx, fy, fa] = at(3), note = k.add(four); note.position.set(N.x + fx, fy, N.z + 0.18); note.rotation.z = fa;
    for (const [key, i] of [['note:1', 0], ['note:4', 3], ['note:5', 4], ['note:other', 10]] as [string, number][]) k.notice(key, N.x + at(i)[0], N.z + 0.3, at(i)[1], 0.8);

    // ---- who lives here
    const mon = k.actor('monster', { look: under(new Geo()), head: 2.7, x: 0, z: DESK - 3.5, s: 2.15, shade: 2.6 });
    const own = (g: Geo, x: number, y: number, z: number) => { const m = k.add(g); mon.body.add(m); m.position.set(x, y, z); return m; };
    const lids = [-1, 1].map((s) => own(new Geo().set(LID, 11).grid(28, 12, (u, v) => cap(u, v, 1.72, 0.315, 0.345, 0.235)), s * 0.37, 1.5, 0.76)), mouth = own(new Geo().set('#5a1440', 19, PAT.glow).ball(0.13, 0.1, 0.03, 16), 0, 0.985, 0.995);
    const rabbits = ([[-3, 3], [3.4, 0.4], [-2.2, -3.2], [2.2, -5.6], [-6.4, -1.2], [8.4, 1.6], [-4.6, -8], [5.6, -9.4], [-9, -8.4]] as [number, number][]).map(([x, z], i) => { const o = k.add(bunny(['#cdbcff', '#b9a7ff', '#e3d6ff'][i % 3]), { x, z, yaw: r() * 6 }); return { o, x, z, x0: x, z0: z, x1: x, z1: z, t: 0, i }; });
    const glow = k.lamp(-1.2, DESK + 1.6, 3.2, 9.5, [1, 0.78, 0.5]), gateLight = k.lamp(GATE.x, GATE.z - 3, 2.6, 7, [0.7, 0.95, 1]); gateLight.on = 0.35; k.lamp(-8, 2, 1.6, 7, [0.86, 0.6, 1]);
    const mugs = new Geo(); W.mug(mugs, '#ff9dc6', 60); const cup = k.add(mugs, { x: 1.35, z: DESK - 0.35, y: 1.77, s: 1.35 });

    // ---- guests
    type Who = ReturnType<typeof k.actor>; const guests: Record<string, Who> = {}; let tall: { scale: { y: number; x: number; z: number } } | null = null, peek: { visible: boolean } | null = null, wink = 0;
    function guest(id: string): Who {
      if (guests[id]) return guests[id]; let a: Who; const base = { x: 15.6, z: -9.4, yaw: -1.4 };
      if (id === 'ghost') a = k.actor('ghost', { ...base, look: ghost(), head: 1.6, s: 1.05, shade: 0.7, hop: 0.05 });
      else if (id === 'shadow') { const dot = new Geo(); dot.set('#4a35a0', 40).push().mv(0, 0.1, 0).ball(0.3, 0.05, 0.3, 8).pop(); a = k.actor('shadow', { ...base, look: dot, head: 3.7, shade: 1, hop: 0.12 }); const m = k.add(shadow((g) => k.signs.letters(g, 'SHADE', 0.8, 0.03))); a.body.add(m); m.position.set(0, 0, 0); tall = m; }
      else { a = k.actor('twin', { ...base, look: twin(), head: 2.3, shade: 1.2, hop: 0.14 }); const eye = new Geo(); eye.set('#ffffff', 61, PAT.glow).ball(0.1, 0.12, 0.03, 12); eye.set(W.LINE, 62, PAT.glow).push().mv(-0.015, -0.01, 0.025).ball(0.055, 0.075, 0.02, 10).pop(); const m = k.add(eye); a.body.add(m); m.position.set(0.17, 1.71, -0.31); peek = m; }
      return (guests[id] = a);
    }
    /** a guest talks to the bed, but turns enough for us to see the face */
    const show = (a: Who) => a.face(a.x - 3.2, a.z + 2.6);
    const come = async (id: string, z = -11.9) => { const a = guest(id); await a.go(GATE.x + 2.7, z, 3.2); show(a); };
    async function serve(a: Who, n: number) {
      const flat = tall && a === guests.shadow ? tall : null; await k.stand(true); if (flat) await k.tween(0.4, (q) => { flat.scale.y = lerp(1, 0.36, q); flat.scale.x = flat.scale.z = lerp(1, 1.15, q); });
      await a.go(GATE.x, GATE.z + 2.6, 2.8); await a.go(GATE.x, GATE.z - 3.4, 2.8); if (flat) await k.tween(0.3, (q) => { flat.scale.y = lerp(0.36, 1, q); flat.scale.x = flat.scale.z = lerp(1.15, 1, q); });
      const g = new Geo(); W.mug(g, n ? '#ffd1e6' : '#fff0a8', 60); const c = k.add(g); a.body.add(c); c.position.set(0.62, n ? 1.1 : 0.5, n ? 0.85 : 0.55); c.scale.setScalar(0.9); k.fx('cup'); k.ring(GATE.x, GATE.z - 3.4, { r: 1.6 }); await k.hop(a, 0.7, 0.45); await a.go(INTO.x + n * 2.2, INTO.z - n * 0.9, 3); a.face(GATE.x, GATE.z + 4); await k.stand();
    }

    // ---- the bed turns by itself so that the sleeping face stays in the picture
    let beat = '', mood = 'stern', sat = 0, lean = 0, wide = 0, ringIn = 0, nextBlink = 2, blink = 0, fell = false, there = false;
    const settle = (x: number, z: number, yaw: number, sec = 0.9) => { const b = k.bed, x0 = b.x, z0 = b.z, y0 = b.yaw, d = wrap(yaw - y0); b.v = 0; return k.tween(sec, (q) => { const e = q * q * (3 - 2 * q); b.x = lerp(x0, x, e); b.z = lerp(z0, z, e); b.yaw = y0 + d * e; b.v = 0; }); };
    const narrow = innerWidth < innerHeight; // a phone held upright: further away, a little more to the left
    const TALK = { at: V(narrow ? -1.3 : -0.2, 2.75, -14.6), yaw: narrow ? 0.12 : 0.3, pitch: 0.09, dist: narrow ? 14.5 : 11.2, speed: 1.6 }, NOTES = { at: V(-5, 2.9, -14.4), yaw: 0.02, pitch: 0.05, dist: 11.5, speed: 1.8 }, WATCH = { at: V(GATE.x + (narrow ? 1.2 : 0.5), 1.75, -14.4), yaw: narrow ? 0.1 : 0.3, pitch: 0.17, dist: narrow ? 14.5 : 11.2, speed: 1.6 }, FIRST = { at: V(0, 4.2, -11), yaw: 0.3, pitch: -0.02, dist: 18.5, speed: 0.8 };
    async function down() { if (beat !== 'lie') return; lieTap.off = true; k.hold(true); await settle(-1.5, -11.3, -2.05); await k.lie(); }
    const lieTap = k.tap('Lie down', 0, -11.6, 4.2, () => { void down(); }); lieTap.off = true;
    function fall() { if (fell) return; fell = true; k.fx('paper'); const x0 = note.position.x, y0 = note.position.y, z0 = note.position.z; void k.tween(2.6, (q) => { note.position.set(x0 + q * 1.4 + Math.sin(q * 11) * 0.45 * (1 - q), lerp(y0, 0.07, q), z0 + q * 1.9); note.rotation.set(-Math.PI / 2 * q, 0, fa + Math.sin(q * 11) * 0.5 * (1 - q)); }).then(() => { wide = 1; k.fx('bell'); }); }
    async function slide() { const x0 = cup.position.x, z0 = cup.position.z; k.fx('whoosh', 0.5); await k.tween(0.8, (q) => { cup.position.x = lerp(x0, -0.9, q); cup.position.z = lerp(z0, DESK + 0.75, q); cup.rotation.y = q * 5; }); cup.scale.setScalar(0.85); k.carry(cup, [0.42, 1.02, -0.85]); k.fx('cup'); }
    k.shot(FIRST);
    return {
      start: [0, 7.4, Math.PI],
      beat(id) {
        beat = id; ringIn = 0;
        if (id === 'lamp') void k.wait(1.4).then(() => { if (beat === 'lamp') k.shot(null); });
        if (id === 'lie') { k.shot(TALK); lieTap.off = false; k.fx('bell'); }
        if (['rules', 'ask', 'cup', 'secret'].includes(id)) { k.hold(true); k.shot(TALK); if (k.bed.pose !== 'lie') { void settle(-1.5, -11.3, -2.05, 0.4); void k.lie(); } }
        if (id === 'swap') { lean = 0; wide = 0; mood = 'kind'; shut.off = true; gateLight.on = 1; k.shot(null); void k.stand().then(() => k.hold(false)); }
        if (['ghost', 'shadow', 'twin'].includes(id)) { shut.off = true; gateLight.on = 1; sat = 1; k.hold(true); k.shot(WATCH); if (!there) { there = true; void settle(GATE.x, GATE.z, -Math.PI / 2); } void come(id, id === 'twin' ? -11.3 : -12.1); }
        if (id === '' || id === 'end') k.shot(WATCH);
      },
      line(_, i, id) {
        if (id === 'cup' && i === 1) { k.shot(NOTES); void slide(); fall(); } if (id === 'cup' && i === 3) k.shot(TALK);
        if (id === 'secret') { wide = 0; mood = 'kind'; lean = i === 1 ? 1 : 0; } if (id === 'swap' && i === 0) sat = 1; if (id === 'twin' && i === 1) wink = 1;
      },
      pose(who, p) { if (who === 'monster') mood = p; },
      async pick(b, i) {
        if (b === 'ask') { if (i < 2) { k.fx('no'); void k.wobble(mon, 0.35, 0.6); } else k.fx('yes'); return; }
        const a = guests[b]; if (!a) return;
        if (b === 'twin') { if (i === 0) { await k.stand(true); await a.go(GATE.x + 0.2, GATE.z + 2.5, 1.6); wide = 1; k.fx('no'); await k.wait(0.6); await a.go(GATE.x + 2.7, -11.3, 2); show(a); wide = 0; } else { await k.lie(); wink = 1; await k.wait(1.1); k.fx('win'); await a.go(15.8, -8.4, 3); } return; }
        if (i === 0) await serve(a, b === 'ghost' ? 0 : 1); else { await k.lie(); await k.wobble(a, 0.25, 0.5); }
      },
      update(dt, t) {
        ringIn -= dt; if (ringIn <= 0 && (beat === 'lamp' || beat === 'swap')) { ringIn = 1.5; if (beat === 'lamp') k.ring(0, -11.6, { r: 2.2, sec: 1.3 }); else k.ring(GATE.x, GATE.z + 1.4, { r: 2, sec: 1.3 }); }
        // Mister Under breathes, blinks, looks, talks
        nextBlink -= dt; if (nextBlink < 0) { nextBlink = 2.2 + r() * 3; blink = 1; } blink = Math.max(0, blink - dt * 5); const shutEye = Math.sin(blink * Math.PI), open = wide ? -0.75 : mood === 'stern' ? 0.32 : mood === 'kind' ? 0.02 : 0.12;
        lids.forEach((l, i) => { const s = i ? 1 : -1, x = lerp(open + sat * 0.18, 1.02, shutEye); l.rotation.x += (x - l.rotation.x) * Math.min(1, dt * 22); l.rotation.z = -s * (mood === 'stern' && !wide ? -0.2 : 0.1); });
        mouth.scale.y = 0.02 + mon.talk * (0.8 + 0.4 * Math.sin(t * 17)); mouth.visible = mon.talk > 0.05; const B = mon.body; B.rotation.z = 0.025 * Math.sin(t * 0.9) + (sat ? 0.03 : 0); B.rotation.x += (lean * 0.2 - B.rotation.x) * Math.min(1, dt * 3); glow.on = 0.94 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
        if (guests.ghost) guests.ghost.body.position.y = 0.16 + 0.09 * Math.sin(t * 2.2); if (peek) { wink = Math.max(0, wink - dt * 1.3); peek.visible = wink > 0 ? Math.sin(wink * 9.4) > -0.2 : Math.sin(t * 1.3) > 0.55; }
        // dust bunnies want nothing to do with this
        for (const b of rabbits) {
          if (b.t <= 0) { const d = Math.hypot(b.x - k.bed.x, b.z - k.bed.z); b.o.scale.y = 1 + 0.05 * Math.sin(t * 3 + b.i * 2); if (d < 3) { let best = -1; for (let n = 0; n < 9; n++) { const a = r() * 6.283, x = b.x + Math.sin(a) * 3.6, z = b.z + Math.cos(a) * 3.6, far = Math.hypot(x - k.bed.x, z - k.bed.z); if (Math.hypot(x, z + 3) < 14.5 && z > -12.8 && Math.hypot(x + 10.5, z - 2.6) > 3.4 && far > best) { best = far; b.x1 = x; b.z1 = z; } } b.x0 = b.x; b.z0 = b.z; b.t = 1; b.o.rotation.y = Math.atan2(b.x1 - b.x0, b.z1 - b.z0); k.fx('hop', 0.35); k.story.aside('bunny'); } }
          else { b.t = Math.max(0, b.t - dt * 2.1); const q = 1 - b.t; b.x = lerp(b.x0, b.x1, q); b.z = lerp(b.z0, b.z1, q); b.o.position.set(b.x, Math.abs(Math.sin(q * 6.283)) * 0.75, b.z); if (b.t === 0) k.puff(b.x, b.z, 3); }
        }
      },
      async bot(b) { if (b === 'lie') await down(); },
    };
  },
});
