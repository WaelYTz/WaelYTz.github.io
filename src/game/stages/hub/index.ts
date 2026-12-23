// The cool side of the pillow: the hills from the first test page, one landmark, one sewn button and one thread for every dream.
import { Geo, PAT, V, rng } from '../../gfx/geo';
import * as W from '../../gfx/things';
import { curve, hill, scatter } from '../../core/world';
import * as P from '../../gfx/props-town';
import { PALETTES, U, mixPalette, type Palette } from '../../gfx/ink';
import { DREAMS, ORDER } from '../../dreams';
import { SAVE } from '../../core/save';
import { stage, type Kit } from '../kit';

export const PLACES: Record<string, [number, number]> = { monster: [-12, -14], exam: [-17, -32], socks: [13, -9], slide: [21, -39], traffic: [7, -32], sea: [37, -22], robots: [30, -4], sun: [0, -60], hill: [-30, -46], crossing: [18, -24], road: [-34, -22], morning: [0, 9] };
const H = (x: number, z: number) => 0.8 * Math.sin(x * 0.11 + 0.6) * Math.cos(z * 0.09) + 0.6 * Math.sin(x * 0.05 - z * 0.07 + 1) + hill(x, z, 21, -46, 3.6, 15) + hill(x, z, -30, -50, 4.2, 12) + hill(x, z, 0, -64, 5, 13) + Math.max(0, Math.hypot(x, z + 20) - 47) * 0.2;
const THREAD: Record<string, string> = { monster: '#ef3f60', exam: '#ffc93c', socks: '#6fd3ff', slide: '#ff86b8', traffic: '#8ff0c0', sea: '#5fb4ff', robots: '#ffb35c', sun: '#ffd45e', hill: '#ffffff', crossing: '#c9a0ff', road: '#8fe6da', morning: '#ff9dd0' };

/** the sky gets lighter with every finished dream */
const DAWN: Palette = { ...PALETTES.calm, sky: ['#ffe2bc', '#ffb6d0', '#b392f0', '#6c6cda'], fog: ['#ffd2d4', '#ccaaf3'], shade: '#9d8ce8', ground: ['#9b88f4', '#8aa2fa', '#ba8ef4', '#ffdfef', '#6652c6'] };
const finished = () => ORDER.filter(id => id !== 'morning' && SAVE.done.includes(id)).length;

/** the small version of a dream that stands behind its button, front to +z */
export function landmarkGeo(k: Kit, id: string) {
  const g = new Geo(); let solid = 1.4, h = 3;
  if (id === 'monster') { for (const s of [-1, 1]) for (const f of [-1, 1]) g.set('#fff0dc', 10, PAT.wood).limb([s * 3.4, 0, f * 2], [s * 3.4, 4, f * 2], 0.34, 0.3, 10); g.set('#fff0dc', 11, PAT.wood).push().mv(0, 4.2, 0).box(7.6, 0.7, 4.8, 0.2).pop(); g.set('#e6e0ff', 12).push().mv(0, 5, 0).box(7.2, 1.1, 4.5, 0.45).pop(); g.set('#ef3f60', 13, PAT.stars).push().mv(0, 5.7, 0.1).box(7.4, 0.5, 4.8, 0.24).pop(); g.push().mv(0, 5.6, 2.45); W.curtain(g, 7.4, 2.6, '#ef3f60', 14, { hem: '#fffaf2', wave: 0.2 }); g.pop(); for (const s of [-1, 1]) { g.set('#fff6d8', 16, 5).push().mv(s * 0.55, 1.5, 0.4).ball(0.34, 0.4, 0.2, 14).pop(); g.set(W.LINE, 17, 5).push().mv(s * 0.55, 1.45, 0.58).ball(0.13, 0.2, 0.06, 10).pop(); } g.set('#3a2a78', 18).push().mv(0, 1.2, -0.4).ball(1.9, 1.6, 0.9, 18).pop(); solid = 3.4; h = 6; }
  else if (id === 'exam') { for (let i = 0; i < 3; i++) W.put(g, -2.6 + i * 2.6, 0, i % 2, (q) => W.schoolDesk(q, 20 + i * 8), 1.1, 0.1 * i); W.put(g, 3.6, 0, -2, (q) => W.pencil(q, '#ffc93c', 60), 0.62, 0.3); solid = 2.8; }
  else if (id === 'socks') { g.set('#ffe3c2', 20, PAT.wood).limb([-3.6, 0, 0], [-3.6, 3.6, 0], 0.13, 0.1, 8); g.limb([3.6, 0, 0], [3.6, 3.6, 0], 0.13, 0.1, 8); g.set('#fffaf2', 21).tube([[-3.6, 3.4, 0], [0, 2.9, 0], [3.6, 3.4, 0]], 0.04, 5, 6); ['#ff5d7e', '#6fd3ff', '#ffd45e', '#8ff0c0', '#c9a0ff'].forEach((c, i) => { const px = -2.6 + i * 1.3; g.set(c, 24 + i, PAT.socks).tube([[px, 2.95, 0], [px, 2.1, 0], [px + 0.12, 1.75, 0], [px + 0.55, 1.62, 0]], 0.23, 10, 4); }); solid = 0.6; h = 1; }
  else if (id === 'slide') { const L = (u: number) => 7.4 * Math.exp(-u * 4.2) + 1.1 + 0.3 * Math.exp(-u * 2) * Math.sin(u * 40); g.set('#ff86b8', 30, PAT.stripes).grid(3, 80, (u, v) => { const s = (u - 0.5) * 2; return [-7 + v * 15, L(v) + 0.5 * Math.abs(s) ** 3, s]; }, true); for (const s of [-1, 1]) g.set('#ffe9f3', 31).tube(Array.from({ length: 30 }, (_, i) => [-7 + (i / 29) * 15, L(i / 29) + 0.5, s * 1.05] as [number, number, number]), 0.14, 7, 1); for (let i = 0; i < 6; i++) g.set('#7a5cc4', 33, 4).limb([-6.6 + i * 2.8, -1, 0], [-6.6 + i * 2.8, L((0.4 + i * 2.8) / 15), 0], 0.12, 0.12, 6); g.push().mv(-7.2, 9.4, 0); k.signs.board(g, 'loss', 3.4, 40); g.pop(); solid = 2.2; h = 8; }
  else if (id === 'traffic') { ['#6fd3ff', '#ffd45e', '#8ff0c0', '#ff9dd0'].forEach((c, i) => W.put(g, -3.4 + i * 2.2, 0, 0.4 * (i % 2), (q) => { q.set('#ffe9d2', 40 + i * 5, PAT.wood).push().mv(0, 0.7, 0).box(1.3, 0.2, 2.3, 0.06).pop(); q.push().mv(0, 1.1, -1.15).box(1.3, 1, 0.12, 0.1).pop(); for (const a of [-0.5, 0.5]) for (const b of [-0.95, 0.95]) q.limb([a, 0.6, b], [a, 0, b], 0.07, 0.06, 6); q.set(c, 42 + i * 5).push().mv(0, 0.98, 0.25).box(1.34, 0.34, 1.7, 0.16).pop(); q.set('#ffffff', 43 + i * 5).push().mv(0, 0.98, -0.8).box(1, 0.26, 0.42, 0.12).pop(); })); W.put(g, 5.2, 0, 0, (q) => W.trafficLight(q, 70), 0.9); solid = 3.2; }
  else if (id === 'sea') { g.set('#5fb4ff', 30).push().mv(0, 0.1, 0).ball(5, 0.16, 3, 26).pop(); g.set('#9fe4ff', 31).push().mv(0, 0.2, 0).ball(3.6, 0.14, 2, 24).pop(); W.put(g, 0.4, 0.2, -0.4, (q) => W.island(q, 34), 0.9); g.set('#3f7fd8', 40).push().mv(-2.4, 0.5, 0.6).rot(0, 0, 0.5).ball(0.9, 0.5, 0.5, 14).pop(); g.limb([-3.1, 0.2, 0.6], [-3.7, 0.9, 0.6], 0.14, 0.3, 8); solid = 3.4; h = 1; }
  else if (id === 'robots') { [['#ffb35c', -1.8], ['#8fe6da', 0], ['#ff9dc6', 1.8]].forEach(([c, px], i) => { const a = 30 + i * 8; g.push().mv(px as number, 0, 0); g.set(c as string, a).push().mv(0, 0.72, 0).box(1, 0.95, 0.8, 0.22).pop(); g.push().mv(0, 1.65, 0).box(1.15, 0.8, 0.85, 0.24).pop(); g.set(W.LINE, a + 1, 5); for (const s of [-1, 1]) g.push().mv(s * 0.24, 1.68, 0.44).ball(0.09, 0.12, 0.04, 8).pop(); g.set('#7a5cc4', a + 2).limb([0, 2, 0], [0, 2.5, 0], 0.04, 0.04, 5); g.set('#ffd45e', a + 3, 5).push().mv(0, 2.58, 0).ball(0.13, 0.13, 0.13, 8).pop(); for (const s of [-1, 1]) g.set('#7a5cc4', a + 2).limb([s * 0.26, 0.3, 0], [s * 0.26, 0, 0.08], 0.12, 0.13, 7); g.pop(); }); solid = 2.4; h = 2.6; }
  else if (id === 'sun') { g.set('#ffd45e', 30, 5).push().mv(0, 7, -4).ball(4.2, 4.2, 3.4, 30).pop(); g.set('#ff9a4a', 31, 5).tube([[-3, 9.6, -1.6], [-1, 10.4, -0.9], [1.4, 9.7, -0.7], [3, 8.4, -1.4]], (v) => 0.26 * Math.sin(v * 3) + 0.05, 8, 6); g.push().mv(0, 6.7, -0.55); W.sleepyFace(g, 1.1, 0.3, 0, 34, 3); g.pop(); solid = 3; h = 11; }
  else if (id === 'hill') { g.set('#fff0dc', 30, PAT.wood).push().mv(0, 0.9, 0).box(2.4, 0.16, 0.7, 0.06).pop(); for (const s of [-1, 1]) g.limb([s * 0.9, 0.9, 0], [s * 0.9, 0, 0], 0.09, 0.09, 6); g.set('#ffc93c', 31).push().mv(0.6, 1.14, 0).rot(0, 0.4, 0.1).lathe([[0.26, 0], [0.3, 0.02], [0.32, 0.24], [0.24, 0.2]], 16).pop(); g.set('#ff9ad4', 32).push().mv(-2.6, 3, -1).ball(1.5, 1.35, 1.4, 16).pop(); g.set('#5a3c8e', 33, 4).limb([-2.6, 0, -1], [-2.6, 2.2, -1], 0.2, 0.14, 8); solid = 1.4; h = 1; }
  else if (id === 'crossing') { g.set('#6b5ad0', 30).push().mv(0, 0.05, 0).box(7, 0.1, 2, 0.05).pop(); g.push().mv(0, 0.06, 0).box(2, 0.1, 7, 0.05).pop(); for (let i = 0; i < 4; i++) g.set('#fffaf2', 31).push().mv(-0.75 + i * 0.5, 0.13, 1.9).box(0.28, 0.04, 1, 0.02, 1).pop(); W.put(g, 2, 0, -1.9, (q) => W.trafficLight(q, 36, 2), 0.72); W.put(g, -2.1, 0, 1.9, (q) => W.trafficLight(q, 44, 0), 0.72, 0.8); solid = 0.5; h = 1; }
  else if (id === 'road') { [['#ffe9d2', '#ef3f60', -2.4], ['#ffd1e6', '#7a5cc4', 0], ['#fff6d0', '#4fb7c4', 2.4]].forEach(([a, b, px], i) => { g.push().mv(px as number, 0, -Math.abs(i - 1) * 0.5); g.set(a as string, 30 + i * 6).push().mv(0, 1, 0).box(1.9, 2, 1.7, 0.08).pop(); g.set(b as string, 31 + i * 6).push().mv(0, 1.95, 0).lathe([[1.55, 0], [1.6, 0.06], [1e-4, 1.35]], 4).pop(); g.set('#7a5cc4', 32 + i * 6, 4).push().mv(-0.3, 0.55, 0.86).box(0.5, 1.05, 0.08, 0.04).pop(); g.set('#fff0b8', 33 + i * 6, 5).push().mv(0.5, 1.2, 0.86).box(0.5, 0.5, 0.06, 0.04).pop(); g.pop(); }); solid = 3.2; h = 3.4; }
  else { W.door(g, '#ef3f60', 30, 1.1); solid = 0.4; h = 1; }
  return { g, solid, h };
}
function landmark(k: Kit, id: string, x: number, z: number) { const dir = Math.atan2(-x, -20 - z), at = V(x - Math.sin(dir) * 4.2, 0, z - Math.cos(dir) * 4.2), { g, solid, h } = landmarkGeo(k, id); k.add(g, { x: at.x, z: at.z, yaw: dir }); if (id !== 'morning') k.solid({ x: at.x, z: at.z, r: solid, h }); }

export default stage({
  id: 'hub', palette: () => mixPalette(PALETTES.calm, DAWN, Math.min(1, finished() / 11)), tune: 'calm',
  async build(k) {
    const ids = Object.keys(PLACES).filter((i) => i !== 'morning'), paths = ids.map((id) => { const [x, z] = PLACES[id], b = 3 * Math.sin(x * 0.7 + z); return [[0, 1], [x * 0.35 + b * 0.4, 1 + (z - 1) * 0.4], [x * 0.75 - b * 0.3, 1 + (z - 1) * 0.76], [x, z]] as [number, number][]; });
    const w = k.ground({ H, size: 128, cz: -8, edge: { x: 0, z: -20, r: 47 }, floor: 'quilt', unit: 5.2, darks: ids.map((id) => ({ x: PLACES[id][0], z: PLACES[id][1], r: 1.9 })) });
    const places = Object.values(PLACES), curves = paths.map((p) => curve(p).getSpacedPoints(60));
    const points = curves.flat();
    const far = (x: number, z: number) => {
      let d = x*x + (z-2)**2;
      for (const [a,b] of places) d = Math.min(d,(a-x)**2+(b-z)**2);
      return Math.sqrt(d);
    };
    const road = (x: number, z: number) => {
      let d = Infinity;
      for (const p of points) d = Math.min(d,(p.x-x)**2+(p.z-z)**2);
      return Math.sqrt(d);
    };
    // coloured threads with stitches, and the big sewn buttons
    const th = new Geo(); ids.forEach((id, i) => { const c = curves[i]; th.set(THREAD[id], 60 + i * 3); for (let j = 2; j < 58; j += 2) { const a = c[j], b = c[j + 1]; th.limb([a.x, H(a.x, a.z) + 0.05, a.z], [b.x, H(b.x, b.z) + 0.05, b.z], 0.09, 0.09, 5); } }); k.add(th);
    const btns: Record<string, ReturnType<typeof k.add>> = {}; for (const [id, [x, z]] of Object.entries(PLACES)) { if (id !== 'morning') { const g = new Geo(); W.button(g, THREAD[id], 95, 1.7); btns[id] = k.add(g, { x, z, y: 0.02 }); } if (id !== 'morning' || finished() >= 3) landmark(k, id, x, z); k.spot(id, x, z, 2.1); }
    const gold = ids.filter((id) => SAVE.done.includes(id)).map((id) => { const g = new Geo(); g.set('#ffd45e', 97, PAT.glow).star(0.62); return k.add(g, { x: PLACES[id][0], z: PLACES[id][1], y: 4.6 }); }); k.spot('door', 0, 6, 2);
    for (const [q, seed] of [[0, 20], [1, 21]]) k.many(W.tree(q), scatter(36, seed, { x: 0, z: -22, r: 60 }, (x, z) => far(x, z) > 7.5 && road(x, z) > 3.2 && !(z > -6 && Math.abs(x) < 9)).map(([x, z, a, b, c]) => { const s = 0.85 + b * 0.85; k.solid({ x, z, r: 0.5 * s + 0.2, soft: true }); return { x, z, s, r: c * 6, col: W.TREE_COLOURS[Math.floor(a * 5)] }; }), { ducks: true });
    k.many(W.tuft(), scatter(900, 5, { x: 0, z: -20, r: 54 }, (x, z, r) => road(x, z) > 1.1 && far(x, z) > 2.6 && r() < 0.8).map(([x, z, a, b, c]) => ({ x, z, s: 0.8 + b * 0.9, r: c * 6, col: W.TUFT_COLOURS[a < 0.6 ? 0 : 1] })), { far: 44 }); k.many(W.flower(), scatter(380, 8, { x: 0, z: -18, r: 50 }, (x, z) => road(x, z) > 1.2 && far(x, z) > 2.6).map(([x, z, a, b, c]) => ({ x, z, s: 0.9 + b * 0.7, r: (c - 0.5) * 0.8, col: W.FLOWER_COLOURS[Math.floor(a * 4)] })), { far: 44 });
    for (const [x, z] of [[-5, -6], [6, -6], [-13, -24], [12, -28], [26, -14], [-24, -36], [4, -44]]) { const g = new Geo(); W.lamp(g, 100); k.add(g, { x, z, solid: 0.35 }); k.lamp(x, z); }
    const sky = new Geo(), r = rng(11); [[-19, 15, -58, 2.6], [9, 19, -72, 3], [39, 20, -66, 3.2], [-40, 20, -60, 3], [-6, 11, -50, 1.5]].forEach(([x, y, z, s], i) => W.put(sky, x, y, z, (g) => W.cloud(g, 216 + i), s)); [[-37, 13, -40], [-29, 17, -36], [-3.4, 13.6, -34], [4.4, 10.6, -30], [31, 17, -40], [36, 11.5, -38], [-52, 15, -30], [52, 16, -30], [-12, 21, -48], [24, 25, -44]].forEach(([x, y, z], i) => W.put(sky, x, y, z, (g) => W.hangingStar(g, 0.6 + r() * 0.45, ['#ffe58a', '#ffd0e4', '#fff6d0', '#b8f2ff'][i % 4], 225 + (i % 6)), 1, (r() - 0.5) * 0.7)); W.put(sky, -11, 9, -36, (g) => W.island(g, 234), 2.4); W.put(sky, 36, 14, -54, (g) => W.island(g, 238, '#8ff0d6'), 3.2); k.add(sky, { y: -H(0, 0) });
    // where the threads come from: a sewing basket, three spools, a needle and a pincushion
    const sew = new Geo(); W.put(sew, -5.2, 0, 5.6, (g) => W.spool(g, '#ef3f60', 120), 0.95, 0.2); W.put(sew, -7.3, 0, 4.1, (g) => W.spool(g, '#6fd3ff', 124), 0.72); sew.push().mv(-6.9, 0.62, 6.9).rot(0, 0.5, 1.571).sc(0.62); sew.mv(0, -1.3, 0); W.spool(sew, '#ffc93c', 128); sew.pop(); sew.set('#ff86b8', 132, PAT.dots).push().mv(6.2, 0.75, 6.2).ball(1.35, 0.95, 1.35, 22).pop(); sew.set('#8ff0c0', 133).push().mv(6.2, 1.62, 6.2).ball(0.5, 0.16, 0.5, 12).pop(); ([[5.6, 6.5, '#ffc93c'], [6.8, 6.7, '#6fd3ff'], [6.5, 5.6, '#ffffff']] as const).forEach(([x, z, c], i) => { sew.set('#e8e4ff', 134 + i).limb([x, 1.3, z], [x + (x - 6.2) * 0.8, 2.6, z + (z - 6.2) * 0.8], 0.035, 0.035, 5); sew.set(c, 138 + i).push().mv(x + (x - 6.2) * 0.82, 2.66, z + (z - 6.2) * 0.82).ball(0.17, 0.17, 0.17, 10).pop(); });
    sew.set('#e8e4ff', 142).limb([3.6, 0.1, 7.4], [6.9, 4.4, 9.2], 0.1, 0.05, 8); sew.set('#ef3f60', 143).tube([[6.8, 4.25, 9.1], [5.4, 2.4, 9.4], [3.2, 0.3, 9], [0.8, 0.12, 7.4], [-2.4, 0.12, 7.2], [-4.4, 0.5, 6]], 0.075, 6, 5); k.add(sew, { y: H(-6, 5) * 0.5 + H(6, 6) * 0.5 }); k.solid({ x: -5.2, z: 5.6, r: 1.1, h: 2.4 }); k.solid({ x: -7.1, z: 4.4, r: 1, h: 1.8 }); k.solid({ x: 6.2, z: 6.2, r: 1.5, h: 1.7 });
    // sheep that count themselves: once round, over the fence, once round again
    const FX = 5.4, FZ = -10.4, fence = new Geo(); for (const x of [-0.95, 0.95]) fence.set('#fff0dc', 146, PAT.wood).limb([x, -0.1, 0], [x, 1.02, 0], 0.09, 0.08, 7); for (const y of [0.42, 0.8]) fence.set('#fff0dc', 147, PAT.wood).push().mv(0, y, 0).rot(0, 0, 0.03).box(2.2, 0.15, 0.09, 0.04, 1).pop(); k.add(fence, { x: FX - 2.7, z: FZ }); k.solid({ x: FX, z: FZ, r: 2.2, h: 0.6 });
    const flock = ['#fffaf6', '#fffaf6', '#ffe3f0', '#fffaf6'].map((c, i) => { const g = new Geo(); P.sheep(g, 150 + i * 7, c); return k.add(g, { x: FX, z: FZ }); });
    // small finds: five projects without a dream of their own
    const find = (key: string, x: number, z: number, f: (g: Geo) => void, yaw = 0, r = 1) => { const g = new Geo(); f(g); k.add(g, { x, z, yaw }); k.solid({ x, z, r: r * 0.55, h: 1 }); k.notice('spot:' + key, x, z, 1.1, r, 3.3); };
    find('vec', -4, -24, (g) => { g.set('#fff0dc', 180, PAT.wood).limb([0, 0, 0], [0, 3.3, 0], 0.12, 0.08, 8); g.push().mv(0, 1.35, 0.16); k.signs.board(g, 'NEXT: FIX\nTHIS ONE', 1.9, 182); g.pop(); g.push().mv(0, 3.3, 0).rot(0, 0.6, 0); g.set('#ffc93c', 186).limb([-0.95, 0.05, 0], [0.95, 0.05, 0], 0.04, 0.04, 5); g.push().mv(1.05, 0.05, 0).rot(0, 0, -1.571).lathe([[0.2, -0.1], [1e-4, 0.24]], 4).pop(); g.set('#ef3f60', 188).push().mv(-0.05, 0.52, 0).ball(0.42, 0.32, 0.12, 14).pop(); g.push().mv(0.33, 0.86, 0).ball(0.19, 0.2, 0.1, 10).pop(); g.set('#ffc93c', 189).push().mv(0.56, 0.84, 0).ball(0.1, 0.05, 0.05, 6).pop(); for (const a of [0, 1, 2]) g.set(['#6fd3ff', '#8ff0c0', '#ff86b8'][a], 190 + a).limb([-0.35, 0.56, 0], [-0.8 - 0.05 * a, 1.05 - a * 0.26, 0], 0.09, 0.07, 6); g.pop(); }, 0.35);
    find('medals', 9.6, -14, (g) => { g.set('#fff0dc', 180, PAT.wood); for (const s of [-1, 1]) g.limb([s * 1.15, 0, 0], [s * 1.15, 1.95, 0], 0.09, 0.07, 7); g.set('#ef3f60', 181).tube([[-1.15, 1.85, 0], [0, 1.62, 0], [1.15, 1.85, 0]], 0.035, 5, 5); ([[-0.48, '#ffc93c', '#6fd3ff'], [0.48, '#d98a52', '#ff86b8']] as const).forEach(([x, c, b], i) => { for (const s of [-1, 1]) g.set(b, 183 + i * 4).push().mv(x + s * 0.08, 1.38, 0).rot(0, 0, s * 0.2).box(0.13, 0.55, 0.03, 0.01, 1).pop(); g.set(c, 184 + i * 4).push().mv(x, 0.9, 0.02).rot(1.571, 0, 0).lathe([[1e-4, -0.06], [0.33, -0.06], [0.35, 0], [0.33, 0.06], [1e-4, 0.06]], 22).pop(); g.set('#fff2b0', 185 + i * 4, PAT.glow).push().mv(x, 0.9, 0.1).star(0.17, 0.2).pop(); }); }, -0.4);
    find('qlora', -25, -30, (g) => { W.put(g, 0, 0, 0, (q) => W.schoolDesk(q, 180), 0.92); W.put(g, 0, 0.62, 0.92, (q) => P.parrot(q, 190), 1.05, Math.PI); W.put(g, 0.46, 1.03, -0.16, (q) => W.lamp(q, 198), 0.42); }, 2.6); find('mlscratch', 25, -11, (g) => { g.set('#ffd9a8', 180, PAT.wood).push().mv(0, 0.1, 0).box(2.7, 0.2, 1.1, 0.06, 1).pop(); g.set('#ef3f60', 181).limb([-1.15, 0.3, 0], [-0.55, 1.35, 0], 0.09, 0.09, 8); g.set('#6fd3ff', 182).tube([[-0.3, 0.3, 0], [0.02, 0.34, 0], [0.12, 0.85, 0], [0.24, 1.3, 0], [0.55, 1.34, 0]], 0.09, 8, 5); g.set('#8ff0c0', 183).push().mv(1, 1.32, 0).ball(0.17, 0.17, 0.17, 10).pop(); for (const s of [-1, 1]) { g.limb([1, 1.3, 0], [1 + s * 0.27, 0.85, 0], 0.04, 0.04, 5); g.push().mv(1 + s * 0.27, 0.8, 0).ball(0.14, 0.14, 0.14, 10).pop(); g.limb([1 + s * 0.27, 0.8, 0], [1 + s * 0.27, 0.3, 0], 0.04, 0.04, 5); } }, -0.8);
    find('mlscratch', 25, -11, g => {
      // Three painted wooden toys. A line, a sigmoid and a little decision tree.
      g.set('#fff1ca',182,PAT.wood).push().mv(0,.16,0).box(3.16,.32,.88,.09,2).pop();
      for(const x of [-1,0,1])g.set('#7658b8',183).push().mv(x,.87,0).box(.93,1.13,.23,.075,2).pop();
      g.set('#ffcc42',184).limb([-1.29,.56,.16],[-.73,1.18,.16],.065,.065,7);
      g.set('#ffadc6',185).tube([[-.34,.56,.16],[-.13,.61,.16],[.12,1.13,.16],[.34,1.18,.16]],.065,7,5);
      for(const s of [-1,1]){
        g.set('#a8efe2',186).limb([1,1.14,.16],[1+.25*s,.65,.16],.041,.041,6);
        g.push().mv(1+.25*s,.65,.16).ball(.115,.115,.08,10).pop();
      }
      g.set('#ffcc42',187).push().mv(1,1.14,.16).ball(.12,.12,.08,10).pop();
    },-.74,1.65);
    find('apcs', 31, -32, (g) => { g.set('#5fb4ff', 180).push().mv(0, 0.04, 0).ball(2, 0.08, 1.5, 24).pop(); ([[-0.7, 0.3, '#ef3f60'], [0, 0.3, '#ffc93c'], [-0.35, 0.72, '#6fd3ff'], [0.72, 0.3, '#8ff0c0']] as const).forEach(([x, y, c], i) => g.set(c, 182 + i, PAT.stripes).push().mv(x, y, -0.35).box(0.62, 0.4, 0.95, 0.04, 1).pop()); g.set('#7a5cc4', 188).limb([1.3, 0, -0.4], [1.3, 2.1, -0.4], 0.09, 0.08, 6); g.limb([1.55, 2.05, -0.4], [-0.6, 2.3, -0.4], 0.07, 0.05, 6); g.set('#fff0dc', 189).limb([-0.4, 2.25, -0.4], [-0.4, 1.5, -0.4], 0.02, 0.02, 4); g.set('#fffaf2', 190).push().mv(-0.2, 0.25, 0.75).box(1.1, 0.26, 0.46, 0.1, 2).pop(); g.set('#ff86b8', 191).push().mv(0.08, 0.5, 0.75).box(0.36, 0.3, 0.3, 0.05, 1).pop(); }, -0.7, 1.5);
    // sleepy alarm clocks
    let noise = 0; const clocks = ([[5.7, 2.6, '#7be0cf'], [-7, -8, '#ffb35c'], [12, -20, '#ff9dc6']] as const).map(([x, z, c], i) => { const g = new Geo(); W.clock(g, c, 200 + i * 4); const c0 = Object.assign(k.push('clock', g, { x, z, r: 0.62, m: 2.5, yaw: -x * 0.05 }), { ring: 0, tap: k.tap('Shh, not yet', x, z, 2.6, () => { c0.ring = 0; noise = Math.max(0, noise - 1); k.story.aside('clock:patted', true); void k.hop(c0.o, 0.3); }) }); c0.tap.off = true; return c0; });
    w.onBump = (b, v) => { const c = clocks.find((q) => q === b); if (!c || c.ring > 0 || v < 1.4) return; c.ring = 7; noise++; k.fx('bell'); k.story.aside('clock:bumped'); k.story.aside('noise:' + Math.min(3, noise)); if (noise >= 3) { noise = 0; k.bed.bump(2.4); k.fx('thud'); } };
    let mumble = 30, at = '', said = -1, moon = 0; const seen = finished(), look = V(); const pos = PLACES[k.from]; const start: [number, number, number] = pos && k.from !== 'opening' ? [pos[0] * 0.93, pos[1] + 3.4, Math.atan2(-pos[0], 2 - pos[1])] : [0, 2, Math.PI];
    return {
      start,
      beat() { if (seen && k.from && k.from !== 'hub' && k.from !== 'opening') k.story.aside('back:' + (seen >= 11 ? 11 : seen >= 6 ? 6 : seen >= 3 ? 3 : 1)); },
      update(dt, t) {
        const b = k.bed; at = Object.entries(PLACES).find(([id, [x, z]]) => Math.hypot(b.x - x, b.z - z) < 2.3 && (id !== 'morning' || seen >= 3))?.[0] ?? '';
        for (const [id, o] of Object.entries(btns)) { const s = id === at ? 0.93 : 1 + (SAVE.done.includes(id) ? 0 : 0.03 * Math.sin(t * 2 + o.position.x)); o.scale.set(1, s, 1); o.position.y = H(o.position.x, o.position.z) + (id === at ? -0.08 : 0.02); }
        gold.forEach((s, i) => { s.rotation.y = t * 0.9 + i; });
        flock.forEach((s, i) => { const a = t * 0.42 + i * 1.571, x = FX + Math.cos(a) * 2.7, z = FZ + Math.sin(a) * 2.7, f = Math.atan2(Math.sin(a), -Math.cos(a)), j = Math.abs(f) < 0.42 ? 1 - (f / 0.42) ** 2 : 0; s.position.set(x, H(x, z) + j * 1.15 + Math.abs(Math.sin(t * 5 + i)) * 0.09, z); s.rotation.set(-0.7 * (Math.abs(f) < 0.42 ? -f / 0.42 : 0) * 0.6, Math.atan2(-Math.sin(a), Math.cos(a)), 0, 'YXZ'); });
        if (Math.hypot(b.x, b.z + 20) > 44.6) k.story.aside('edge'); k.gfx.cam.getWorldDirection(look); moon = look.dot(U.uMoon.value) > 0.965 ? moon + dt : 0; if (moon > 5) k.story.aside('moon');
        for (const c of clocks) { c.tap.x = c.x; c.tap.z = c.z; c.tap.off = c.ring <= 0; } for (const c of clocks) if (c.ring > 0) { c.ring -= dt; c.o.rotation.z = k.calm ? 0 : 0.12 * Math.sin(t * 50) * Math.min(1, c.ring); }
        if (Math.abs(b.v) > 1) { mumble -= dt; if (mumble < 0) { mumble = 40; said = (said + 1 + Math.floor(Math.random() * 9)) % 10; k.story.aside('mumble:' + said, true); } }
      },
      action() { const d = DREAMS.find((q) => q.id === at); return d ? { label: d.title, sub: d.clean.result, act: () => k.visit(d.id) } : null; },
      async bot() { const n = ORDER.find((i) => !SAVE.done.includes(i)) ?? 'morning'; k.visit(n); },
    };
  },
});
