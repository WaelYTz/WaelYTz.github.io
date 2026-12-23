// Dreams that are only a postcard: a small live picture of the place, with the bed in it. The card around it is made by ui.postcard().
import { Geo, PAT, V, ss, type P3 } from '../../gfx/geo';
import type { Palette } from '../../gfx/ink';
import { PALETTES } from '../../gfx/ink';
import * as W from '../../gfx/things';
import * as P from '../../gfx/props-town';
import { hill, scatter } from '../../core/world';
import type { Shot } from '../../core/camera';
import { stage, type Kit } from '../kit';
import { landmarkGeo } from '../hub';

interface View { palette: Palette; start: [number, number, number]; shot: Shot; draw(k: Kit): ((t: number) => void) | void }
const bow = (g: Geo, id: number, s = 1, col = '#ff86b8') => { for (const q of [-1, 1]) g.set(col, id).push().mv(q * 0.42 * s, 0.04 * s, 0).rot(0, 0, q * 0.35).ball(0.42 * s, 0.27 * s, 0.17 * s, 12).pop(); g.set('#ffd0e4', id + 1).push().ball(0.15 * s, 0.17 * s, 0.2 * s, 10).pop(); };
const cart = (g: Geo, col: string, id: number, blue = false) => { g.set('#ffe3c2', id, PAT.wood).push().mv(0, 0.5, 0).box(1.35, 0.34, 1.9, 0.08, 2).pop(); for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) g.set('#7a5cc4', id + 1).push().mv(s * 0.74, 0.3, z).rot(0, 0, 1.57).lathe([[1e-4, -0.08], [0.28, -0.08], [0.32, 0], [0.28, 0.08], [1e-4, 0.08]], 14).pop(); g.set(col, id + 2).push().mv(0, 0.98, 0).box(1.15, 0.72, 1.5, 0.3, 3, 0.1).pop(); g.push().mv(0, 1.05, 0); W.sleepyFace(g, 0.24, 0.02, 0.86, id + 3, 1.5); g.pop(); if (blue) g.set('#5fb4ff', id + 5, PAT.glow).push().mv(0, 1.52, 0).ball(0.2, 0.22, 0.2, 12).pop(); };

const VIEWS: Record<string, View> = {
  sun: {
    palette: { sky: ['#ffe9a8', '#ffb46a', '#ee6f94', '#7a3fa4'], fog: ['#ffd08c', '#f28f9a'], mist: [30, 0.011, 0.72], shade: '#cf6a92', ink: '#3a0f45', ground: ['#ffb648', '#ffa23c', '#ffc96c', '#fff0bd', '#d9702e'], key: [-0.3, 0.7, 0.6], stars: 0.5 },
    start: [-3.4, -2.2, 2.75], shot: { at: V(0, 6, -9), yaw: 0.06, pitch: 0.06, dist: 19 },
    draw(k) {
      k.ground({ H: (x, z) => hill(x, z, 0, -16, 2.6, 15), size: 110, cz: -14, edge: { x: 0, z: -6, r: 24 }, darks: [{ x: 4.6, z: -5, r: 1.1 }, { x: -7, z: -8, r: 0.9 }, { x: 7.5, z: -12, r: 1.3 }] });
      const g = new Geo(); g.push().mv(0, 7.4, -31); for (let i = 0; i < 13; i++) { const a = 0.12 + (i / 12) * 2.9, c = Math.cos(a), s = Math.sin(a), l = 2.6 + 1.1 * Math.sin(i * 2.7), q = i % 2 ? 1 : -1; g.set(i % 3 ? '#ff9a4a' : '#ff7f52', 20 + i, PAT.glow).tube([[c * 7.2, s * 7.2, -1], [c * (8.6 + l * 0.4), s * (8.6 + l * 0.4), 0], [c * (8.8 + l) - s * q * 1.3, s * (8.8 + l) + c * q * 1.3, 0.4], [c * (7.9 + l) - s * q * 2.2, s * (7.9 + l) + c * q * 2.2, 0.8], [c * (7.7 + l * 0.7) - s * q * 1.2, s * (7.7 + l * 0.7) + c * q * 1.2, 1]], (v) => 0.72 * (1 - v * 0.72), 9, 5); }
      g.set('#ffd45e', 40, PAT.glow).ball(8.4, 8.2, 3.4, 44); W.sleepyFace(g, 2.7, 1.1, 3.45, 42, 12); g.set(W.LINE, 44, PAT.glow).tube([[-1.1, -1.7, 3.35], [-0.4, -2.15, 3.4], [0.5, -2.1, 3.4], [1.3, -1.5, 3.35]] as P3[], 0.17, 7, 4); g.push().mv(4.6, 6.6, 2.4).rot(0, 0, -0.5); bow(g, 46, 2.9, '#ef3f60'); g.pop(); g.pop();
      for (const [x, z, a, n] of [[3.6, -4.4, 0.35, 0], [-7.6, -9.4, -0.4, 1]] as const) { g.push().mv(x, k.world.H(x, z), z).rot(0, a, 0); g.set('#7a2a55', 50 + n * 4).tube([[-2.4, 0.15, 0.3], [-1.5, 0.5, -0.4], [-0.6, 1.5, 0], [0.2, 1.65, 0.3], [0.9, 0.7, 0.2], [1.6, 0.35, -0.4], [2.6, 0.12, 0.1]] as P3[], (v) => 0.3 * Math.sin(v * 2.9 + 0.12) + 0.05, 10, 5); g.push().mv(-0.15, 1.75, 0.35); bow(g, 52 + n * 4, 1); g.pop(); g.pop(); }
      for (const [x, z, r] of [[1.9, -11, 1.1], [7.5, -12, 1.4], [-3.4, -15, 1.2]]) g.set('#e07f3a', 64).push().mv(x, k.world.H(x, z) + 0.02, z).ball(r, 0.14, r * 0.8, 18).pop(); k.add(g);
      k.many(W.tuft(), scatter(300, 5, { x: 0, z: -10, r: 26 }, () => true).map(([x, z, a, b, c]) => ({ x, z, s: 1.1 + b * 1.3, r: c * 6, col: a < 0.6 ? '#ff7a4a' : '#fff0a0' }))); k.lamp(0, -14, 5, 15, [1, 0.78, 0.45]);
    },
  },
  road: {
    palette: { sky: ['#ffd89a', '#ffa093', '#a266c6', '#3f2c88'], fog: ['#ffc09c', '#b47fd2'], mist: [24, 0.014, 0.82], shade: '#8a68c6', ink: '#1f0e45', ground: ['#8b86e2', '#7b97dc', '#9d86e4', '#ffe6cc', '#5d53b6'], key: [-0.6, 0.55, 0.5], stars: 0.5 },
    start: [-1.9, 0.6, 2.7], shot: { at: V(0.4, 2.5, -4.5), yaw: -0.12, pitch: 0.17, dist: 14.5 },
    draw(k) {
      k.ground({ H: (x, z) => hill(x, z, -20, -40, 5, 14) + hill(x, z, 24, -42, 6, 15), size: 110, cz: -14, edge: { x: 0, z: -6, r: 24 }, paths: [[[-3.5, 9], [-1.4, 0], [1.6, -8], [0, -17], [2.4, -28], [1, -40]]], width: 1.9, darks: [{ x: -7.8, z: -8.5, r: 3 }, { x: 8.6, z: -9.5, r: 3 }, { x: -8.4, z: -17.5, r: 3 }, { x: 9.6, z: -18.5, r: 3 }, { x: 4.1, z: -2, r: 0.9 }] });
      const g = new Geo(); ([[-7.8, -8.5, 0.62, '#ffe0c0', '#d94f66', 20], [8.6, -9.5, -0.55, '#e2d5ff', '#6a5fc0', 32], [-8.4, -17.5, 0.5, '#ffd1dd', '#4d9aa8', 44], [9.6, -18.5, -0.4, '#fff0c8', '#c9705a', 56], [-7, -27, 0.3, '#d9ecff', '#8a5fb8', 68], [10.4, -28, -0.3, '#ffe0c0', '#d94f66', 80]] as const).forEach(([x, z, a, c, r, id]) => W.put(g, x, 0, z, (q) => P.house(q, c, r, id, { lit: true }), 0.98, a));
      W.put(g, -4.4, 0, -4.6, (q) => P.streetLamp(q, 92, true), 0.9, 0.5); W.put(g, 5, 0, -13.4, (q) => P.streetLamp(q, 96, true), 0.9, -0.5); k.lamp(-4, -4, 4.4, 5.5); k.lamp(4.7, -12.8, 4.4, 5.5); k.lamp(-6, -5, 1.6, 4); k.lamp(7, -6.4, 1.6, 4);
      // the mapkeeper and a map that is not finished
      W.put(g, 4.2, 0, -2, (q) => P.heron(q, 100), 0.95, -0.5); g.push().mv(2.5, 0, -3.1).rot(0, 0.12, 0); for (const s of [-1, 1]) g.set('#c98a5a', 108, PAT.wood).limb([s * 0.6, 0, 0.1], [s * 0.35, 2.7, 0], 0.05, 0.05, 6); g.limb([0, 0, -0.8], [0, 2.4, -0.05], 0.05, 0.05, 6); g.set('#fffaf2', 109).push().mv(0, 1.75, 0.1).rot(-0.1, 0, 0.02).box(1.7, 1.25, 0.08, 0.03, 1).pop(); g.set('#7a5cc4', 110, PAT.glow).tube([[-0.65, 1.4, 0.2], [-0.2, 1.65, 0.17], [0.1, 1.5, 0.19], [0.6, 1.95, 0.14]] as P3[], 0.03, 5, 4); g.set('#ef3f60', 111, PAT.glow).tube([[-0.2, 1.65, 0.18], [-0.35, 1.95, 0.15], [0.05, 2.15, 0.12]] as P3[], 0.034, 5, 4); g.pop();
      for (let i = 0; i < 12; i++) { const z = -4 - i * 2.6, x = 0.4 + 1.2 * Math.sin(z * 0.24) + (i % 2 ? 0.7 : -0.7); g.set('#fff2b0', 114, PAT.glow).push().mv(x, 0.42 + 0.1 * Math.sin(i * 2), z).ball(0.17, 0.2, 0.17, 10).pop(); g.set('#8a6ad0', 115).push().mv(x, 0.64 + 0.1 * Math.sin(i * 2), z).rot(0, 0, 0.2).lathe([[0.17, 0], [1e-4, 0.34]], 10).pop(); } g.set('#ffd070', 118, PAT.glow).push().mv(-9, 7, -66).ball(5.4, 5.4, 2, 30).pop(); k.add(g);
      k.many(W.tree(1), [[-13, -11], [14, -12], [-14, -22], [15, -23], [-11.5, 0], [12, 0.5]].map(([x, z], i) => ({ x, z, s: 1 + 0.2 * Math.sin(i * 3), r: i, col: ['#ff9ad4', '#8fe6da', '#ffc08a'][i % 3] }))); k.many(W.tuft(), scatter(260, 5, { x: 0, z: -8, r: 22 }, (x, z) => k.world.toPath(x, z) > 2.4).map(([x, z, a, b, c]) => ({ x, z, s: 0.9 + b * 0.8, r: c * 6, col: W.TUFT_COLOURS[a < 0.5 ? 0 : 1] })));
    },
  },
  crossing: {
    palette: PALETTES.odd, start: [0, 0, 2.5], shot: { at: V(0.2, 1.9, -2.2), yaw: 0.42, pitch: 0.36, dist: 15.5 },
    draw(k) {
      k.ground({ H: (x, z) => 0.42 * ss(3, 2.5, Math.hypot(x, z)), size: 100, cz: -8, edge: { x: 0, z: 0, r: 26 }, paths: [[[-40, 0], [-14, 0], [14, 0], [40, 0]], [[0, -44], [0, -15], [0, 12], [0, 30]]], width: 2.5, darks: [{ x: -4.6, z: -4.8, r: 1.1 }, { x: 4.7, z: -4.4, r: 0.6 }] });
      const g = new Geo(); g.set('#ffe9f3', 10, PAT.stripes).push().mv(0, 0.4, 0).lathe([[2.55, 0], [2.62, 0.03], [2.55, 0.06], [2.3, 0.04]], 40).pop(); for (const a of [0, 1, 2, 3]) for (let i = 0; i < 4; i++) { g.push().rot(0, a * 1.571, 0); g.set('#fffaf2', 12).push().mv(-1.65 + i * 1.1, 0.03, 4.1).box(0.55, 0.03, 1.5, 0.01, 1).pop(); g.pop(); }
      const C = ['#ff9dc6', '#6fd3ff', '#ffd45e', '#8ff0c0', '#c9a0ff', '#ff8a7a']; let n = 0; for (const [dx, dz, a, m] of [[0, -1, 0, 5], [1, 0, -Math.PI / 2, 4], [-1, 0, Math.PI / 2, 4], [0, 1, Math.PI, 1]] as const) for (let i = 0; i < m; i++) { const d = 7 + i * 2.7; W.put(g, dx * d + dz * 0.1, 0.02, dz * d, (q) => cart(q, C[(n + i) % 6], 20 + ((n++ * 6) % 180), n === 7), 0.98, a + 0.05 * Math.sin(n * 3)); }
      W.put(g, 4.7, 0, -4.4, (q) => W.trafficLight(q, 206, 2), 0.95, -0.5); W.put(g, -4.7, 0, 4.4, (q) => W.trafficLight(q, 212, 0), 0.8, 2.4); W.put(g, -4.6, 0, -4.8, (q) => P.tock(q, 220), 1.25, 0.6); k.add(g); const arm = new Geo(); arm.set('#fff0dc', 230).limb([0, 0, 0], [0, 2.5, 0], 0.05, 0.04, 6); arm.set('#ffc93c', 231).push().mv(0, 1.75, 0).box(0.42, 0.34, 0.16, 0.05, 1).pop(); const A = k.add(arm, { x: -4.2, z: -4.15, y: 0.8, yaw: 0.6 });
      for (const [x, z] of [[-9, -5], [9.5, -5.5], [5, 6]]) { const l = new Geo(); W.lamp(l, 236); k.add(l, { x, z }); k.lamp(x, z); } k.many(W.tree(0), [[-12, -11], [11, -12], [-8, -17], [9, -20], [17, -9], [-18, -9]].map(([x, z], i) => ({ x, z, s: 1.1 + 0.2 * Math.sin(i * 3), r: i, col: W.TREE_COLOURS[i % 5] }))); k.many(W.tuft(), scatter(240, 5, { x: 0, z: -6, r: 22 }, (x, z) => k.world.toPath(x, z) > 3).map(([x, z, a, b, c]) => ({ x, z, s: 0.8 + b * 0.8, r: c * 6, col: W.TUFT_COLOURS[a < 0.6 ? 0 : 1] })));
      return (t) => { A.rotation.z = 0.5 * Math.sin(t * 3.1); };
    },
  },
};
const other = (id: string): View => ({ palette: PALETTES.calm, start: [-3.4, 0.6, 2.6], shot: { at: V(0.4, 2.2, -5), yaw: 0.12, pitch: 0.2, dist: 14 }, draw(k) { k.ground({ floor: 'quilt', unit: 5.2, size: 100, cz: -8, edge: { x: 0, z: 0, r: 26 }, darks: [{ x: 0, z: -7, r: 3 }] }); k.add(landmarkGeo(k, id).g, { x: 0.8, z: -7, s: 1.15 }); k.many(W.tree(0), [[-9, -10], [9, -11], [-13, -17], [13, -18], [2, -22]].map(([x, z], i) => ({ x, z, s: 1.1, r: i, col: W.TREE_COLOURS[i % 5] }))); k.many(W.flower(), scatter(120, 8, { x: 0, z: -5, r: 16 }, (x, z) => Math.hypot(x, z + 7) > 5).map(([x, z, a, b]) => ({ x, z, s: 1 + b * 0.6, r: a, col: W.FLOWER_COLOURS[Math.floor(a * 4)] }))); } });

export default stage({ id: 'postcard', palette: (card) => (VIEWS[card] ?? other(card)).palette, build(k) { const v = VIEWS[k.card] ?? other(k.card), tick = v.draw(k); return { start: v.start, update(_, t) { tick?.(t); if (!k.cam.shot) k.shot(v.shot); }, bot() {} }; } });
