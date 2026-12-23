// The Exam You Forgot: a classroom with the lights off. Six small desks for six little beds, a professor who is a clock,
// and a seventh desk that only shows when you close your own lantern.
import * as T from 'three';
import { Geo, HEART, PAT, V, clamp, ease, lerp, wrap, type P3 } from '../../gfx/geo';
import { applyPalette, type Palette } from '../../gfx/ink';
import * as W from '../../gfx/things';
import * as A from '../../gfx/props-a';
import { zed } from '../../core/bedparts';
import { sound } from '../../core/audio';
import { scatter } from '../../core/world';
import { stage, type Actor, type Kit, type Shot } from '../kit';

// lights off, lantern closed, and the light of the tree
const OFF: Palette = { sky: ['#9a86ee', '#6a56c8', '#33278c', '#160c48'], fog: ['#6a58c0', '#43359a'], mist: [15, 0.02, 0.76], shade: '#6f60ca', ink: '#0d0630', ground: ['#6353b2', '#5a4eae', '#6d59b6', '#8a74c8', '#2f2370'], key: [-0.66, 0.62, 0.42], moon: [-0.585, 0.075, -0.81, 0.1] };
const BLACK: Palette = { sky: ['#0d0830', '#0a0628', '#080420', '#060318'], fog: ['#0b0628', '#080420'], mist: [1.2, 0.088, 0.96], shade: '#2b2160', ink: '#04020c', ground: ['#221a54', '#1f1850', '#261d5c', '#2a2060', '#0c0828'], key: [-0.66, 0.62, 0.42] };
const TREE: Palette = { sky: ['#4a68b8', '#3340a0', '#1f1e74', '#0f0a40'], fog: ['#3a52a6', '#262a78'], mist: [14, 0.022, 0.78], shade: '#5a70cc', ink: '#070420', ground: ['#4a5cae', '#4557aa', '#5063b0', '#6a7cc0', '#1f2564'], key: [0.1, 0.55, 0.8] };

const X = 10.5, Z0 = -11, Z1 = 13.5, TOP = 8, MZ = (Z0 + Z1) / 2, LEN = Z1 - Z0;
const DESKS: [string, number, number, string][] = [['tarqim', -4.4, -4.4, 'D5'], ['harvest', 4.4, -4.4, 'F5'], ['pulse', -4.4, -0.2, 'A4'], ['miniature', 4.4, -0.2, 'C5'], ['blindsky', -4.4, 4, 'G4'], ['drone', 4.4, 4, 'A4']];
/** x, z, direction, blanket, its pattern, nightcap */
const SLEEPERS: [number, number, number, string, number, string][] = [[-9, -7.3, 1.1, '#6fd3ff', PAT.dots, '#ff7d9c'], [9, -6.9, -1.2, '#ffc93c', PAT.check, '#8f6bea'], [-9, -2.2, 1.8, '#8ff0c0', PAT.stripes, '#ffb03c'], [9, -1.7, -1.9, '#ff9dc6', PAT.dots, '#4fb7c4'], [-8.9, 3.2, 1.4, '#c9a0ff', PAT.dots, '#8ff0c0'], [8.9, 3.6, -1.5, '#ff9a5c', PAT.check, '#6fd3ff']];
const ORDER = ['late', 'papers', 'team', 'dark', 'glow', 'tree'];

/** one of the small desks: it looks towards -z, the bench is on the +z side */
function desk(g: Geo, id: number, glow = false) {
  const w = glow ? PAT.glow : PAT.wood, p = glow ? PAT.glow : 0, top = glow ? '#c8ffe4' : '#ffcf9a', leg = glow ? '#58cfae' : '#8a70dc';
  g.set(top, id, w).push().mv(0, 0.98, -0.42).box(1.7, 0.13, 0.95, 0.05, 2).pop(); g.set(leg, id + 1, p).push().mv(0, 0.79, -0.42).box(1.45, 0.25, 0.72, 0.05, 1).pop(); g.set('#ffc93c', id + 2, p).push().mv(0, 0.79, -0.04).ball(0.075, 0.06, 0.05, 8).pop();
  for (const a of [-1, 1]) { for (const b of [-0.76, -0.08]) g.set(leg, id + 1, p).limb([a * 0.68, 0.95, b], [a * 0.76, 0.02, b], 0.06, 0.05, 6); for (const b of [0.5, 1.42]) g.set(leg, id + 4, p).limb([a * 0.5, 0.48, b], [a * 0.56, 0.02, b], 0.055, 0.05, 6); }
  g.set(top, id + 3, w).push().mv(0, 0.5, 0.96).box(1.25, 0.12, 1.2, 0.05, 2).pop(); g.set(glow ? '#fff2b0' : '#ffffff', id + 5, glow ? PAT.glow : PAT.ruled).push().mv(0.12, 1.06, -0.4).rot(0, 0.14, 0).box(0.56, 0.02, 0.7, 0.01, 1).pop();
  if (glow) return; g.set('#ffc93c', id + 6).limb([0.56, 1.08, -0.18], [0.68, 1.08, -0.62], 0.03, 0.03, 6);
  g.set('#5a3fb0', id + 7).push().mv(-0.6, 1.04, -0.62).lathe([[1e-4, 0], [0.17, 0], [0.16, 0.06], [1e-4, 0.08]], 12).pop(); g.tube([[-0.6, 1.06, -0.62], [-0.78, 1.42, -0.72], [-0.6, 1.8, -0.62]], 0.034, 6, 4); shade(g, '#7a62dc', id + 8, 0, 1);
}
const shade = (g: Geo, col: string, id: number, pat: number, s: number) => { g.set(col, id, pat).push().mv(-0.5, 1.78, -0.54).rot(0.32, 0, -0.42).lathe([[0.33 * s, -0.22], [0.3 * s, -0.2], [0.13 * s, 0.1], [1e-4, 0.13]], 14).pop(); };

/** what pops up over a desk: only a picture of the name of the challenge */
const POPS: Record<string, (g: Geo) => void> = {
  tarqim(g) { for (const s of [-1, 1]) { g.set('#ffc93c', 30).push().mv(s * 0.62, 0, 0).box(0.2, 1.3, 0.18, 0.07, 2).pop(); g.push().mv(0, s * 0.55, 0).box(1.4, 0.2, 0.18, 0.07, 2).pop(); for (const t of [-1, 1]) g.set('#fff0b0', 31).push().mv(s * 0.62, t * 0.55, 0.08).ball(0.15, 0.15, 0.1, 9).pop(); } g.set('#e8952c', 32).push().mv(0, 0.78, 0.02).slab(HEART(0.36), 0.12, 0.04, 24).pop(); },
  harvest(g) { g.push().rot(0, 0, -0.28); g.set('#ffd23c', 33, PAT.dots).ball(0.32, 0.72, 0.3, 18); W.sleepyFace(g, 0.12, 0.14, 0.3, 35, 0.9); for (const s of [-1, 1]) g.set('#5fd08a', 34).leaf([[0, -0.75, 0], [s * 0.42, -0.42, 0.08], [s * 0.56, 0.18, 0.02]], 0.2, 0.07); g.pop(); },
  pulse(g) { g.set('#ff4d6d', 36).slab(HEART(1.25), 0.4, 0.16, 36); g.set('#ffc0cf', 37).push().mv(-0.33, 0.24, 0.19).rot(0, 0, 0.6).ball(0.13, 0.08, 0.04, 8).pop(); W.sleepyFace(g, 0.17, 0.02, 0.21, 38, 1); },
  miniature(g) { g.set('#ff9dc6', 47, PAT.check).push().mv(0, -0.5, 0).lathe([[1e-4, 0], [0.62, 0], [0.68, 0.06], [1e-4, 0.08]], 20).pop(); W.put(g, 0, -0.42, -0.08, (q) => desk(q, 50), 0.46); },
  blindsky(g) { g.push().sc(0.36); W.cloud(g, 62, '#34286e'); g.pop(); for (const k of [-1, 1]) { const E: P3[] = []; for (let i = 0; i <= 6; i++) { const q = (i / 6) * 2 - 1; E.push([k * 0.15 + q * 0.09, 0.02 - 0.055 * (1 - q * q), 0.27]); } g.set('#e4dcff', 64, PAT.glow).tube(E, 0.022, 6, 2); } for (const [x, y] of [[-0.42, -0.62], [0.05, -0.78], [0.45, -0.6]]) g.set('#6fd3ff', 65, PAT.glow).push().mv(x, y, 0).ball(0.05, 0.1, 0.05, 7).pop(); },
  drone(g) {
    g.set('#7be0cf', 70).ball(0.42, 0.27, 0.36, 16);
    for (const s of [-1, 1]) { g.set('#ffffff', 71, PAT.glow).push().mv(s * 0.15, 0.04, 0.32).ball(0.11, 0.13, 0.05, 10).pop(); g.set(W.LINE, 72, PAT.glow).push().mv(s * 0.14, 0.03, 0.37).ball(0.05, 0.07, 0.03, 8).pop(); for (const t of [-1, 1]) { g.set('#6a4aa8', 73).limb([s * 0.3, 0.1, t * 0.16], [s * 0.72, 0.26, t * 0.4], 0.05, 0.04, 6); g.push().mv(s * 0.72, 0.36, t * 0.4).ball(0.07, 0.1, 0.07, 8).pop(); g.set('#efe9ff', 74 + (s > 0 ? 1 : 0)).push().mv(s * 0.72, 0.44, t * 0.4).lathe([[1e-4, 0], [0.36, 0], [0.36, 0.03], [1e-4, 0.03]], 18).pop(); } }
    g.set(W.LINE, 72, PAT.glow).tube([[-0.07, -0.08, 0.36], [0, -0.11, 0.365], [0.07, -0.08, 0.36]], 0.015, 5, 2); g.set('#ffd9b0', 77).push().mv(-0.2, 0.24, 0.12).rot(0.5, 0.3, 0.4).box(0.24, 0.05, 0.1, 0.02, 1).pop();
  },
};

/** Professor Tick: his two hands are his moustache, and at the end they show how close it was */
function professor() {
  const R = 2.5, g = new T.Group(), all = new T.Group(), b = new Geo(); all.position.y = 4.25; all.rotation.x = 0.06; g.add(all);
  b.push().rot(Math.PI / 2, 0, 0); b.set('#ffc93c', 160).lathe([[1e-4, -0.55], [R * 0.98, -0.55], [R * 1.08, -0.32], [R * 1.1, 0.05], [R * 1.04, 0.3], [R * 0.95, 0.32]], 44); b.set('#d9783c', 161).lathe([[R * 0.95, 0.32], [R * 0.92, 0.2], [R * 0.9, 0.14]], 44); b.set('#fff1d0', 162).lathe([[R * 0.9, 0.14], [1e-4, 0.12]], 44); b.pop();
  // twelve marks, but the seventh is missing
  for (let i = 0; i < 12; i++) { if (i === 7) continue; const a = (i / 12) * 6.28318, s = i % 3 ? 0.075 : 0.12; b.set(i % 3 ? '#8f78d8' : '#5a3fb0', 163).push().mv(Math.sin(a) * R * 0.8, Math.cos(a) * R * 0.8, 0.16).ball(s, s, 0.05, 9).pop(); }
  b.set('#ff8fb0', 164).push().mv(0, -0.14, 0.5).ball(0.27, 0.25, 0.25, 14).pop(); for (const s of [-1, 1]) b.set('#ffcf9e', 165).push().mv(s * 1.5, -0.55, 0.13).ball(0.34, 0.22, 0.04, 12).pop();
  b.push().mv(0, R * 1.06, -0.05).rot(0.1, 0, -0.08); b.set('#3f2d92', 166).lathe([[1.12, -0.35], [1.05, 0.34], [1e-4, 0.4]], 22); b.set('#4a36a6', 167).push().mv(0, 0.46, 0).rot(0, Math.PI / 4, 0).box(2.3, 0.13, 2.3, 0.05, 1).pop(); b.set('#ffc93c', 168).push().mv(0, 0.56, 0).ball(0.12, 0.08, 0.12, 9).pop(); b.tube([[0, 0.56, 0], [0.9, 0.6, 0.5], [1.5, 0.52, 0.8], [1.56, 0, 0.84], [1.55, -0.5, 0.84]], 0.035, 6, 4); b.push().mv(1.55, -0.86, 0.84).lathe([[0.14, 0], [0.1, 0.3], [0.04, 0.4], [1e-4, 0.42]], 9).pop(); b.pop();
  for (const s of [-1, 1]) b.set('#ff6f9c', 169, PAT.dots).push().mv(s * 0.56, -R * 1.02, 0.62).rot(0, 0, s * 0.12).ball(0.56, 0.4, 0.2, 16).pop(); b.set('#e84a78', 170).push().mv(0, -R * 1.02, 0.72).ball(0.2, 0.22, 0.16, 10).pop(); all.add(A.mesh(b));
  const eyes = [-1, 1].map((s, i) => { const e = new A.Eye(0.64, { lid: '#efcf94', id: 172 + i * 6, iris: '#8f6bea' }); e.g.position.set(s * 0.82, 0.66, -0.04); all.add(e.g); return e; });
  const brows = [-1, 1].map((s) => { const q = new Geo(); q.set('#7a5aa8', 184).tube([[-0.5, -0.06 - s * 0.05, 0], [0, 0.1, 0.06], [0.5, -0.06 + s * 0.05, 0]], (v) => 0.07 + 0.08 * Math.sin(v * 3.14), 8, 4); const m = A.mesh(q); m.position.set(s * 0.84, 1.5, 0.45); all.add(m); return m; });
  const hand = (len: number, s: number, id: number) => {
    const q = new Geo(); q.set('#5a3fb0', id).tube([[0, 0.1, 0], [s * 0.1, len * 0.4, 0], [-s * 0.05, len * 0.75, 0], [0, len, 0]], (v) => 0.13 - 0.05 * v, 8, 4); q.set('#ffc93c', id + 1).push().mv(0, len - 0.04, 0).lathe([[0.1, 0], [0.16, 0.03], [0.16, 0.09], [0.1, 0.12]], 10).pop();
    q.set('#ffffff', id + 2).push().mv(0, len + 0.22, 0).ball(0.2, 0.2, 0.12, 12).pop(); q.limb([-s * 0.06, len + 0.28, 0], [-s * 0.05, len + 0.68, 0], 0.08, 0.07, 8); q.limb([s * 0.12, len + 0.18, 0.02], [s * 0.26, len + 0.32, 0.04], 0.065, 0.055, 7); const m = A.mesh(q); m.position.set(0, -0.14, s > 0 ? 0.3 : 0.36); all.add(m); return m;
  };
  const hour = hand(0.95, -1, 188), minute = hand(1.3, 1, 192), mq = new Geo(); mq.set('#5a1f4a', 196, PAT.glow).ball(0.42, 0.3, 0.07, 14); mq.set('#ff8fa8', 197, PAT.glow).push().mv(0, -0.13, 0.04).ball(0.22, 0.12, 0.05, 10).pop(); const mouth = A.mesh(mq); mouth.position.set(0, -1.32, 0.15); all.add(mouth);
  const sq = new Geo(); sq.set('#ffe58a', 199, PAT.glow).star(0.24); const seven = A.mesh(sq); seven.position.set(Math.sin(3.665) * R * 0.8, Math.cos(3.665) * R * 0.8, 0.2); seven.visible = false; all.add(seven);
  return { g, all, eyes, brows, hour, minute, mouth, seven };
}

function coat(g: Geo, col: string, id: number) {
  g.set(col, id).push().sc(1, 1, 0.55).lathe([[0.1, -0.02], [0.32, -0.16], [0.42, -0.5], [0.5, -1.2], [0.66, -2.3], [0.62, -2.38], [1e-4, -2.3]], 14).pop(); for (const s of [-1, 1]) { g.set(col, id + 1).tube([[s * 0.3, -0.22, 0], [s * 0.56, -0.7, 0.08], [s * 0.6, -1.5, 0.14]], 0.16, 8, 3); g.set('#fffaf2', id + 2).push().mv(s * 0.6, -1.58, 0.14).ball(0.18, 0.1, 0.16, 9).pop(); }
  for (const y of [-0.6, -1, -1.4]) g.set('#ffc93c', id + 3).push().mv(0, y, 0.22 - 0.055 * y).ball(0.06, 0.06, 0.03, 7).pop(); g.set('#fffaf2', id + 2).push().mv(0, -0.14, 0).sc(1, 1, 0.6).lathe([[0.2, 0.06], [0.36, -0.03], [0.3, -0.1]], 12).pop();
}

/** the sides of the room; a wall disappears while the camera looks at it from outside */
function room(k: Kit) {
  const WALL = '#6455ba', LOW = '#4a3ca2', RAIL = '#ab9bee', front = new Geo(), left = new Geo(), right = new Geo(), back = new Geo(), rest = new Geo();
  const skirt = (g: Geo, w: number) => { g.set(LOW, 2, PAT.wood).push().mv(0, 0.85, 0.04).box(w, 1.7, 0.12, 0.03, 1).pop(); g.set(RAIL, 3).push().mv(0, 1.76, 0.08).box(w, 0.16, 0.26, 0.05, 1).pop(); const P: P3[] = []; for (let i = 0; i <= 26; i++) P.push([(i / 26 - 0.5) * (w + 0.6), TOP + 0.1 * Math.sin(i * 1.7), -0.25]); g.set(RAIL, 3).tube(P, 0.24, 8, 1); };
  // the front, with two blackboards
  front.push().mv(0, 0, Z0); front.set(WALL, 1).push().mv(0, TOP / 2, -0.25).box(2 * X + 1, TOP, 0.5, 0.06, 1).pop(); skirt(front, 2 * X);
  const chalkLine = (P: P3[], id = 20, col = '#f4f1ff') => front.set(col, id, PAT.glow).tube(P, 0.035, 5, 2);
  for (const s of [-1, 1]) {
    front.push().mv(s * 6.7, 4.2, 0); front.set('#c98f66', 10, PAT.wood).push().mv(0, 0, 0.1).box(5.9, 3.7, 0.2, 0.08, 2).pop(); front.set('#1f4a58', 11).push().mv(0, 0, 0.17).box(5.5, 3.3, 0.14, 0.03, 1).pop(); front.set('#c98f66', 12, PAT.wood).push().mv(0, -1.95, 0.34).box(5.2, 0.12, 0.44, 0.04, 1).pop(); ['#ffffff', '#ff9dc6', '#ffe58a'].forEach((c, i) => front.set(c, 13 + i).limb([-1.6 + i * 0.7, -1.83, 0.36], [-1.25 + i * 0.7, -1.83, 0.42], 0.055, 0.055, 6));
    front.push().mv(0, 0.42, 0.26); A.chalk(k.signs, front, s < 0 ? 'EXAM\nTODAY' : 'NO\nSLEEPING', 4.9, 0, '#fdf8e8'); front.pop(); const z = 0.27;
    if (s < 0) { for (let i = 0; i < 6; i++) chalkLine([[-2.2 + i * 0.26, -0.9, z], [-2.24 + i * 0.26, -1.4, z]]); chalkLine([[1.5, -1.35, z], [1.5, -0.95, z], [1.9, -0.7, z], [2.3, -0.95, z], [2.3, -1.35, z], [1.5, -1.35, z]], 21, '#ffe58a'); chalkLine([[1.75, -1.35, z], [1.75, -1.1, z], [2, -1.1, z], [2, -1.35, z]], 21, '#ffe58a'); }
    else { chalkLine([[-2.3, -0.85, z], [-2.3, -1.4, z]]); chalkLine([[-2.3, -1.2, z], [-1.2, -1.2, z], [-1.2, -1.4, z]]); chalkLine([[-2.2, -1.05, z], [-1.9, -1, z], [-1.3, -1.05, z]]); chalkLine([[-2.5, -1.45, z], [-1.05, -0.75, z]], 22, '#ff8fa8'); chalkLine([[-2.5, -0.75, z], [-1.05, -1.45, z]], 22, '#ff8fa8'); } front.pop();
  }
  // his desk
  front.push().mv(0, 0, 2.3); front.set('#d99a6c', 24, PAT.wood).push().mv(0, 1.58, 0).box(6.6, 0.2, 1.7, 0.07, 2).pop(); front.set('#9a6a8c', 25, PAT.wood).push().mv(0, 0.78, 0.1).box(6, 1.5, 1.2, 0.08, 1).pop(); for (const s of [-1, 0, 1]) { front.set('#b57f9c', 26, PAT.wood).push().mv(s * 1.95, 0.8, 0.72).box(1.6, 1.05, 0.1, 0.05, 1).pop(); front.set('#ffc93c', 27).push().mv(s * 1.95, 0.8, 0.8).ball(0.09, 0.09, 0.07, 8).pop(); }
  for (let i = 0; i < 7; i++) front.set(i % 2 ? '#ffffff' : '#efe8ff', 28 + (i % 2)).push().mv(3 - 0.02 * i, 1.72 + i * 0.075, -0.2).rot(0, 0.35 * Math.sin(i * 2.2), 0).box(0.8, 0.07, 1, 0.02, 1).pop();
  front.set('#ff5d6e', 32).push().mv(-3, 1.92, 0.1).ball(0.25, 0.23, 0.25, 14).pop(); front.set('#5fd08a', 33).leaf([[-3, 2.12, 0.1], [-2.9, 2.3, 0.1], [-2.72, 2.3, 0.1]], 0.08, 0.03); front.push().mv(-3, 1.92, 0.1); W.sleepyFace(front, 0.09, 0, 0.235, 34, 0.7); front.pop(); [-2.35, -1.6, 1.5, 2.2].forEach((x, i) => { front.push().mv(x, 1.68, 0.2); A.candle(front, 0.95 + 0.16 * Math.sin(i * 2.4), 120 + i * 5); front.pop(); }); front.pop(); front.pop();
  // the window side: local x runs along the wall, +z looks into the room
  left.push().mv(-X, 0, MZ).rot(0, Math.PI / 2, 0); skirt(left, LEN); const holes = [-6.6, 0.2, 7].map((z) => MZ - z).sort((a, b) => a - b), hw = 1.6, y0 = 1.9, y1 = 6.2; left.set(WALL, 1).push().mv(0, y0 / 2, -0.25).box(LEN + 1, y0, 0.5, 0.02, 1).pop(); left.push().mv(0, (TOP + y1) / 2, -0.25).box(LEN + 1, TOP - y1, 0.5, 0.02, 1).pop();
  let from = -LEN / 2 - 0.5; for (const h of [...holes.map((q) => [q - hw, q + hw]), [LEN / 2 + 0.5, 0]]) { left.set(WALL, 1).push().mv((from + h[0]) / 2, (y0 + y1) / 2, -0.25).box(h[0] - from, y1 - y0, 0.5, 0.02, 1).pop(); from = h[1]; }
  for (const h of holes) {
    left.push().mv(h, (y0 + y1) / 2, 0); const c = '#d8ccff'; for (const s of [-1, 1]) { left.set(c, 40, PAT.wood).push().mv(s * hw, 0, 0).box(0.24, y1 - y0 + 0.3, 0.34, 0.05, 1).pop(); left.push().mv(0, (s * (y1 - y0)) / 2, 0).box(2 * hw + 0.5, 0.24, s < 0 ? 0.8 : 0.34, 0.05, 1).pop(); } left.set(c, 41, PAT.wood).box(0.13, y1 - y0, 0.13, 0.03, 1); for (const y of [-0.72, 0.72]) left.push().mv(0, y, 0).box(2 * hw, 0.13, 0.13, 0.03, 1).pop();
    left.set('#ffc93c', 42).limb([-2.6, 2.55, 0.34], [2.6, 2.55, 0.34], 0.06, 0.06, 7); for (const s of [-1, 1]) { left.push().mv(s * 1.95, 2.5, 0.34); W.curtain(left, 1.35, 4.9, '#ff86b8', 43 + (s > 0 ? 3 : 0), { wave: 0.16, n: 12, hem: '#fffaf2' }); left.pop(); } left.pop();
  } left.pop();
  // the coats
  right.push().mv(X, 0, MZ).rot(0, -Math.PI / 2, 0); right.set(WALL, 1).push().mv(0, TOP / 2, -0.25).box(LEN + 1, TOP, 0.5, 0.06, 1).pop(); skirt(right, LEN); right.set('#c98f66', 10, PAT.wood).push().mv(-2.9, 4.75, 0.1).box(14.6, 0.42, 0.2, 0.06, 1).pop();
  ['#ff8fb8', '#6fd3ff', '#ffc93c', '#8ff0c0', '#c9a0ff'].forEach((c, i) => { const x = -8.6 + i * 2.85; right.set('#ffc93c', 11).limb([x, 4.72, 0.2], [x, 4.8, 0.62], 0.06, 0.09, 7); right.push().mv(x, 4.72, 0.48).rot(0, 0.1 * Math.sin(i * 3), 0.05 * Math.sin(i * 2)); coat(right, c, 50 + i * 5); right.pop(); });
  right.set('#fff6e6', 80).push().mv(7.6, 4.4, 0.05).rot(0, 0, 0.04).box(3.2, 2.4, 0.06, 0.02, 1); A.chalk(k.signs, right, 'SHHH', 2.7, 0.06, '#7a4fc0'); right.pop(); right.pop();
  // books at the back
  back.push().mv(0, 0, Z1).rot(0, Math.PI, 0); back.set(WALL, 1).push().mv(0, TOP / 2, -0.25).box(2 * X + 1, TOP, 0.5, 0.06, 1).pop(); skirt(back, 2 * X);
  for (const s of [-1, 1]) { back.push().mv(s * 6.7, 0, 0.55); back.set('#7a5cc4', 10, PAT.wood); for (const a of [-1, 1]) back.push().mv(a * 2.9, 2.8, 0).box(0.22, 5.6, 1, 0.05, 1).pop(); for (let i = 0; i < 4; i++) back.set('#8a6cd4', 11, PAT.wood).push().mv(0, 0.12 + i * 1.8, 0).box(5.8, 0.18, 1, 0.05, 1).pop(); back.from(20); for (let i = 0; i < 3; i++) { back.push().mv(0, 0.22 + i * 1.8, 0.05); A.books(back, 5.4, 1.4, 5 + i + s * 3); back.pop(); } back.pop(); } back.pop();
  // lamps that are switched off, and the night outside
  for (const [x, z] of [[-4.4, -2.6], [4.4, -2.6], [-4.4, 4.2], [4.4, 4.2]]) { rest.set('#2f2370', 90).limb([x, 7.3, z], [x, 34, z], 0.03, 0.03, 5); rest.set('#8a7ade', 91).push().mv(x, 6.7, z).lathe([[0.95, 0], [0.98, 0.05], [0.3, 0.5], [0.12, 0.72], [1e-4, 0.74]], 18).pop(); rest.set('#4a3ca2', 92).push().mv(x, 6.68, z).ball(0.26, 0.2, 0.26, 10).pop(); }
  [[-24, 3, -16, 1.7], [-30, 1, 5, 2.2], [-19, -3, 12, 1.4], [15, 13, -28, 2], [-12, 15, -34, 2.4], [26, 4, -6, 1.8]].forEach(([x, y, z, s], i) => W.put(rest, x, y, z, (g) => W.cloud(g, 216 + i, '#c9b4ff'), s, i)); [[-16, 6, -12], [-18, 5, -1], [-15.5, 6.5, 6], [-7, 13, -20], [8, 12, -19], [2, 15, -26], [17, 8, -14]].forEach(([x, y, z], i) => W.put(rest, x, y, z, (g) => W.hangingStar(g, 0.75, i % 2 ? '#ffd0e4' : '#ffe58a', 225 + i), 1, x < -12 ? 1.1 : 0.2 * i));
  return { front: k.add(front), left: k.add(left), right: k.add(right), back: k.add(back), rest: k.add(rest) };
}

/** what grows out of the seventh desk: the trunk, and the pieces of its crown in the order they open */
function theTree() {
  const g = new T.Group(), t = new Geo(), gl = PAT.glow, boughs: [P3, P3][] = [[[0.05, 5, 0], [-2.9, 6.3, 0.1]], [[0.1, 5.3, 0], [2.9, 6.4, 0]], [[-0.1, 4.4, 0], [-1.6, 6.2, -0.3]], [[0, 4.6, 0], [1.7, 6.2, -0.3]]];
  t.set('#ffd98a', 200, gl).tube([[0, 0.9, 0], [0.3, 2.3, 0], [-0.22, 3.8, 0.05], [0.12, 5.2, 0], [0, 6.6, 0]], (v) => 0.66 - 0.32 * v, 12, 5); for (const [a, b] of boughs) t.set('#ffcf74', 201, gl).limb(a, b, 0.24, 0.1, 9);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, c = Math.cos(a), s = Math.sin(a) * 0.8; t.set(i % 2 ? '#ffcf74' : '#ffe2a4', 202 + (i % 2), gl).tube([[c * 0.2, 1.5, s * 0.2], [c * 0.75, 1.08, s * 0.6], [c * 1.15, 0.6, s * 0.95], [c * 1.35, 0.06, s * 1.15], [c * 2, 0.04, s * 1.6]], (v) => 0.17 - 0.13 * v, 7, 3); }
  t.push().mv(0.1, 3.05, 0).rot(0, Math.PI, 0); W.sleepyFace(t, 0.2, 0, 0.57, 206, 2); t.pop(); const trunk = A.mesh(t); g.add(trunk);
  const crown = ([[-1.75, 6.9, 0, 1.45], [1.75, 7, 0, 1.5], [-3.3, 6.2, 0.1, 1.1], [3.3, 6.3, 0, 1.15], [0, 7.7, 0.2, 1.75], [-0.95, 6.1, -0.8, 1], [1.05, 6, -0.8, 1.05], [0, 9.1, 0.1, 1.15]] as const).map(([x, y, z, s], i) => {
    const c = new Geo(), id = 210 + i * 4; c.set('#3fbf98', id, gl).ball(s, s * 0.82, s * 0.8, 16); c.set('#7deec0', id + 1, gl).push().mv(0.14 * s, 0.2 * s, -0.24 * s).ball(s * 0.82, s * 0.66, s * 0.66, 16).pop(); c.set('#ccffe2', id + 2, gl).push().mv(0.36 * s, 0.5 * s, -0.55 * s).ball(s * 0.26, s * 0.18, s * 0.2, 9).pop();
    for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, r = 0.35 + 0.09 * j, d = Math.sqrt(Math.max(0.05, 1 - r * r)); c.set(j % 2 ? '#ffe58a' : '#ffffff', id + 3, gl).push().mv(Math.cos(a) * r * s, Math.sin(a) * r * s * 0.8, -d * 0.86 * s - 0.05).ball(0.1, 0.1, 0.07, 7).pop(); }
    const m = A.mesh(c); m.position.set(x, y, z); g.add(m); return m;
  });
  const sg = new Geo(); sg.set('#ffd23c', 244, gl).star(0.75); const star = A.mesh(sg); star.position.set(0, 10.35, -0.1); g.add(star); return { g, trunk, crown, star };
}

export default stage({
  id: 'exam', palette: OFF, tune: 'grand',
  build(k) {
    const w = k.ground({ size: 60, cz: 1, edge: { x: 0, z: 1, r: 19 }, floor: 'planks', unit: 1.45, H: (x, z) => -Math.min(28, 9 * Math.max(Math.abs(x) - X - 0.7, Z0 - 0.7 - z, z - Z1 - 0.7, 0)), darks: [...DESKS.map(([, x, z]) => ({ x, z: z + 0.25, r: 1.2, rz: 1.7 })), { x: 0, z: -8.4, r: 3.7, rz: 1.5 }, { x: 0, z: Z0, r: 11, rz: 1 }, { x: -X, z: MZ, r: 0.9, rz: 13 }, { x: X, z: MZ, r: 1, rz: 13 }, { x: -6.7, z: Z1 - 0.6, r: 3.3, rz: 1.1 }, { x: 6.7, z: Z1 - 0.6, r: 3.3, rz: 1.1 }] });
    A.walls(k, -X, X, Z0, Z1); for (const x of [-2.6, -1.2, 0, 1.2, 2.6]) k.solid({ x, z: -8.7, r: 1.1 }); k.spot('clock', 0, -5.9, 2.5); k.spot('seventh-desk', 0, 8.3, 1.9);
    const R = room(k), cam = new A.RoomCam(k), tall = innerWidth / innerHeight < 0.8, FRONT: A.View = { yaw: 0.2, pitch: 0.215, dist: 12.4, at: (x, z) => [x * (tall ? 0.95 : 0.75), 2.2, z * 0.85 - 1.4] }, BACK: A.View = { yaw: Math.PI + 0.38, pitch: 0.22, dist: 12.4, at: (x, z) => [x * 0.6, 2.4, z * 0.6 + 4.6] };
    // moonlight on the floor, papers, and things to push
    const ml = new Geo(); for (const z of [-6.6, 0.2, 7]) for (const a of [0, 1]) for (const b of [0, 1, 2]) { const p = (u: number, v: number): P3 => [-8.9 + v * 3.6, 0.025, z - 0.9 + u * 2.6 + v * 1.5]; A.quad(ml.set('#8d7fe4', 2), p(a * 0.5, b / 3), p(a * 0.5 + 0.44, b / 3), p(a * 0.5 + 0.44, b / 3 + 0.28), p(a * 0.5, b / 3 + 0.28)); } const moon = k.add(ml);
    const sheet = new Geo(); sheet.set('#ffffff', 90, PAT.ruled).push().mv(0, 0.03, 0).box(0.5, 0.02, 0.68, 0.01, 1).pop(); k.many(sheet, scatter(26, 12, { x: 0, z: 1, r: 12 }, (x, z) => Math.abs(x) < 9.6 && z > -6.5 && z < 9 && !DESKS.some(([, a, b]) => Math.hypot(a - x, b + 0.3 - z) < 1.9)).map(([x, z, a, , c]) => ({ x, z, s: 0.9 + a * 0.4, r: c * 6, col: '#ffffff' })));
    const globe = new Geo(); globe.set('#5fb4ff', 95).ball(0.72, 0.72, 0.72, 22); for (const [a, b, r] of [[0.4, 0.5, 0.36], [2.2, 0.2, 0.42], [3.9, -0.4, 0.34], [5.3, 0.7, 0.3], [1.3, -0.8, 0.3]]) globe.set('#8ff0a8', 96).push().rot(0, a, 0).rot(-b, 0, 0).mv(0, 0, 0.6).ball(r, r * 0.75, 0.17, 12).pop(); W.sleepyFace(globe, 0.2, 0.1, 0.75, 97, 1.5); k.push('globe', globe, { x: -5.7, z: -7.4, r: 0.72, m: 1.6, rolls: true });
    const ball = new Geo(); ball.set('#fffaf2', 99).grid(14, 10, (u, v) => { const t = u * 6.28318, f = v * 3.14159, r = 0.34 + 0.05 * Math.sin(t * 5 + v * 9) * Math.sin(f) + 0.035 * Math.sin(t * 3 - v * 17) * Math.sin(f); return [Math.sin(f) * Math.cos(t) * r, -Math.cos(f) * r, Math.sin(f) * Math.sin(t) * r]; }); for (const [x, z] of [[-2.1, 3.4], [1.7, 1.3], [-6.9, 6.6], [6.8, 1.6]]) k.push('ball', ball, { x, z, r: 0.34, m: 0.3, rolls: true });
    w.onBump = (b, v) => { k.fx('bump', Math.min(1, v / 4)); k.puff(b.x, b.z, 2, 0.2); if (b.id === 'globe') k.note(['D4', 'F4', 'A4'][Math.floor(k.rnd() * 3)]); };

    // the desks, their lamps, their little pictures
    const all = new Geo(); DESKS.forEach(([, x, z], i) => { W.put(all, x, 0, z, (g) => desk(g, 4 + i * 10)); k.solid({ x, z: z - 0.35, r: 0.95 }); k.solid({ x, z: z + 0.9, r: 0.8 }); }); k.add(all);
    const spots = DESKS.map(([name, x, z, note]) => {
      const lg = new Geo(); shade(lg, '#ffd070', 100, PAT.glow, 1.05); lg.set('#fff8dc', 101, PAT.glow).push().mv(-0.42, 1.62, -0.5).ball(0.14, 0.14, 0.14, 9).pop(); const lit = k.add(lg, { x, z }); lit.visible = false; const lamp = k.lamp(x - 0.2, z - 0.2, 1.3, 3.5, [1.75, 1.3, 0.8]); lamp.on = 0;
      const pg = new Geo(); POPS[name](pg); const inner = A.mesh(pg), pop = new T.Group(); pop.add(inner); k.add(pop, { x: x + 0.1, z: z - 0.42, y: 2.35 }); pop.visible = false; const ring = k.add(A.dashes(2.15), { x, z: z + 0.25, y: 0.045 }); ring.visible = false; return { name, x, z, note, lit, lamp, pop, inner, ring, a: null as Actor | null };
    });
    const wg = new Geo(); wg.set('#6a4aa8', 78).limb([0, 0, 0], [0.34, 0.2, 0.1], 0.045, 0.04, 6); wg.set('#ffffff', 79).push().mv(0.42, 0.27, 0.12).ball(0.12, 0.13, 0.07, 9).pop(); for (const a of [-0.5, 0, 0.5]) wg.limb([0.42, 0.3, 0.12], [0.42 + Math.sin(a) * 0.2 + 0.03, 0.3 + Math.cos(a) * 0.2, 0.12], 0.035, 0.03, 5); const wave = A.mesh(wg); wave.position.set(0.32, -0.02, 0.2); spots[5].inner.add(wave);
    const little = SLEEPERS.map(([x, z, yaw, c, p, cap], i) => { const a = k.actor('little' + i, { look: A.littleBed(c, p, cap, 1 + i * 30), head: 1.2, x, z, yaw, shade: 0.62, hop: 0.26 }), n = k.add(zed(i % 3), { x, z, y: 1.7 }); return { a, n, up: false }; });

    // the professor and his four candles
    const P = professor(), tick = k.actor('tick', { look: P.g, head: 5.6, x: 0, z: Z0 + 0.85 }); k.notice('clock:again', 0, Z0 + 1, 4.3, 2.2);
    const flames = [-2.35, -1.6, 1.5, 2.2].map((x, i) => k.add(A.flame(1.7), { x, z: -8.5, y: 1.68 + 0.98 + 0.16 * Math.sin(i * 2.4) })), light = k.lamp(0, -8.3, 2.9, 7.4, [1.5, 1.1, 0.7]); let burning = 4;
    const planes = [0, 1, 2].map(() => k.add(A.paperPlane()));
    const blowOut = () => { if (!burning) return; const f = flames[--burning]; f.visible = false; light.r = [0, 5.6, 6.4, 7, 7.4][burning]; if (!burning) light.on = 0; k.puff(f.position.x, f.position.z, 4, f.position.y, ['#b8a8e8'], 1.2); k.fx('whoosh', 0.5); };

    // the seventh desk, a way of small plants, the tree and what flies around it
    const seventh = new T.Group(), sg = new Geo(), wall7 = k.solid({ x: 0, z: 11.2, r: 1.2, off: true }); desk(sg, 232, true); sg.set('#4fd6a0', 246, PAT.glow).tube([[0, 1, -0.3], [0.09, 1.5, -0.3], [-0.03, 2, -0.3]], 0.075, 8, 3); for (const s of [-1, 1]) sg.set('#a6ffd0', 247, PAT.glow).leaf([[0, 1.75, -0.3], [s * 0.4, 2.12, -0.34], [s * 0.82, 1.92, -0.36]], 0.26, 0.07); sg.set('#ffe58a', 249, PAT.glow).push().mv(-0.03, 2.24, -0.3).ball(0.21, 0.24, 0.21, 12).pop();
    // light on the floor and on the wall behind it, in three steps
    const hg = new Geo(); [[3.4, '#17574e'], [2.4, '#23806c'], [1.5, '#43b892']].forEach(([q, c], i) => { hg.set(c as string, 248, PAT.glow).push().mv(0, 0.03 + i * 0.005, 0).lathe([[q as number, 0], [1e-4, 0.001]], 34).pop(); hg.push().mv(0, 2.3, 1.95 - i * 0.012).rot(-Math.PI / 2, 0, 0).lathe([[q as number, 0], [1e-4, 0.001]], 34).pop(); }); const halo = k.add(hg, { x: 0, z: 11.2 }); halo.visible = false; seventh.add(A.mesh(sg)); k.add(seventh, { x: 0, z: 11.2 }); seventh.visible = false;
    const tree = theTree(); k.add(tree.g, { x: 0, z: 11.4 }); tree.g.visible = false;
    const flies = [1, -1].map((d) => { const g = new Geo(); for (let i = 0; i < 22; i++) { const a = k.rnd() * 6.283, r = 2.2 + k.rnd() * 5; g.set(i % 3 ? '#fff2b0' : '#b8ffdc', 180 + (i % 3), PAT.glow).push().mv(Math.cos(a) * r, 0.7 + k.rnd() * 7, Math.sin(a) * r).ball(0.075, 0.075, 0.075, 6).pop(); } const o = k.add(g, { x: 0, z: 10.6 }); o.visible = false; return { o, d }; });
    const sprouts = [-2.4, 0, 2.4, 4.8, 7].flatMap((z, i) => [-1, 1].map((s) => { const g = new Geo(), c = i % 2 ? '#a6ffd0' : '#ffe9a0'; g.set('#4fd6a0', 240, PAT.glow).limb([0, 0, 0], [0.03, 0.42, 0], 0.035, 0.025, 6); for (const q of [-1, 1]) g.set(c, 241, PAT.glow).leaf([[0.02, 0.36, 0], [q * 0.16, 0.52, 0], [q * 0.32, 0.46, 0]], 0.1, 0.035, 0.9, [0, 0, 0], 8, 8); const o = k.add(g, { x: s * (1.75 + 0.12 * Math.sin(z)), z, s: 1.9, yaw: s * 0.4 }); o.visible = false; return o; }));

    // the lantern gets a lid; the bed keeps its lamp for the next dream, so everything is put back in dispose()
    const lan = (k.bed as unknown as { lan: T.Group }).lan, cg = new Geo(); cg.set('#4a3398', 65).lathe([[0.215, -0.47], [0.225, -0.44], [0.225, -0.16], [0.2, -0.14]], 14); for (const a of [Math.PI / 2, -Math.PI / 2]) { cg.push().mv(0, -0.3, 0).rot(0, a, 0); for (const s of [-1, 1]) cg.set('#e4dcff', 66, PAT.glow).tube([[s * 0.075 - 0.04, 0.01, 0.218], [s * 0.075, -0.02, 0.224], [s * 0.075 + 0.04, 0.01, 0.218]], 0.01, 5, 2); cg.pop(); } const lid = A.mesh(cg); lid.visible = false; lan.add(lid);
    const lamp = k.bed.lamp, was = { r: lamp.r, col: lamp.col }; lamp.r = 5.6; lamp.col = [1.35, 1.05, 0.62];

    let beat = '', shut = false, closing = false, grown = false, still = 0, busy = false, point = 0, pointTo = 0, away = 0, blink = 3, sec = 0, lx = 0, ly = 0, open = 0, dusk = OFF;
    const tone = (a: Palette, b: Palette, s: number) => { dusk = b; return k.tween(s, (q) => { if (dusk === b) applyPalette(A.between(a, b, q)); }); };
    const arc = async (a: Actor, to: () => [number, number, number, number], h: number, s: number) => { const x = a.x, z = a.z, y = a.y, q0 = a.yaw; a.rest(); k.fx('hop'); await k.tween(s, (q) => { const [x1, z1, y1, w1] = to(), e = q * q * (3 - 2 * q); a.x = lerp(x, x1, e); a.z = lerp(z, z1, e); a.y = lerp(y, y1, e) + 4 * h * q * (1 - q); a.yaw = q0 + wrap(w1 - q0) * e; a.body.rotation.x = 0.55 * Math.sin(q * 6.283); }); a.body.rotation.x = 0; };
    async function wakeUp(s: (typeof little)[number]) {
      if (s.up) return; s.up = true; s.n.visible = false; s.a.body.scale.set(1, 1, 1); const n = k.followers.length; k.note(['D4', 'F4', 'A4', 'C5', 'D5', 'F5'][n % 6]); k.puff(s.a.x, s.a.z, 5, 0.8, ['#ffe58a', '#ff9dd0', '#ffffff']); k.story.aside('bed:follows');
      await arc(s.a, () => { const b = k.bed, back = 2.1 + n * 1.2; return [clamp(b.x - b.fx * back, -X + 1, X - 1), clamp(b.z - b.fz * back, Z0 + 3.4, Z1 - 1), 0, b.yaw]; }, 0.8, 0.62); k.fx('step'); k.follow(s.a, 1.2);
    }
    const lights = (on: boolean) => { for (const d of spots) { d.lit.visible = on && !!d.a; d.lamp.on = on && d.a ? 1 : 0; } };
    async function seat(d: (typeof spots)[number], a: Actor, slow = true) {
      d.a = a; d.ring.visible = false; k.unfollow(a); if (slow) { busy = true; void k.wait(0.3).then(() => (busy = false)); await arc(a, () => [d.x, d.z + 0.95, 0.56, Math.PI], 1.15, 0.72); k.fx('thud', 0.4); void k.hop(a, 0.14, 0.22); await k.wait(0.12); } else { a.rest(); a.x = d.x; a.z = d.z + 0.95; a.y = 0.56; a.yaw = Math.PI; }
      d.lit.visible = d.pop.visible = true; d.lamp.on = 1; if (!slow) return; k.note(d.note, { len: 1.1 }); void k.grow(d.pop, 0.6); k.puff(d.x, d.z - 0.4, 7, 1.7, ['#ffe58a', '#ff9dd0', '#9fe4ff']);
      const n = spots.filter((q) => q.a).length; k.story.aside('desk:' + d.name); if (n % 2 === 0) blowOut(); if (n === 6) await k.wait(3); k.story.count('desks');
    }
    const plants = async () => { for (let i = 0; i < 10; i += 2) { for (const o of [sprouts[i], sprouts[i + 1]]) { o.visible = true; void k.tween(0.45, (q) => o.scale.setScalar(1.9 * (q + 0.35 * Math.sin(q * 3.14)))); } k.note(['D4', 'F4', 'A4', 'D5', 'F5'][i / 2], { len: 1.4, loud: 0.7 }); await k.wait(0.22); } };
    async function close(slow = true) {
      if (closing) return; closing = true; lid.visible = true; if (slow) { k.hold(true); k.fx('creak'); await k.tween(0.35, (q) => lid.scale.set(1, q + 0.01, 1)); k.fx('thud', 0.6); } lamp.on = 0; lights(false); while (burning) blowOut(); sound.play('calm'); seventh.visible = P.seven.visible = halo.visible = true; wall7.off = false; for (const f of flies) f.o.visible = true;
      await tone(OFF, BLACK, slow ? 1.1 : 0.01); moon.visible = false; shut = true; light.at.set(0, 2.4, 10.2); light.col = [1.4, 2.7, 2.1]; light.r = 7; light.on = 1; if (slow) { await k.wait(0.35); k.hold(false); } k.story.flag('lantern-closed');
    }
    async function growTree() {
      if (grown) return; grown = true; tree.g.visible = true; for (const o of [...tree.crown, tree.star]) o.visible = false; void tone(BLACK, TREE, 4.2); void k.ring(0, 11.2, { r: 17, sec: 3.4, col: '#bfffe0', w: 0.2 }); k.note('D4', { len: 5 }); k.note('A4', { len: 4, loud: 0.6, at: 0.6 });
      void k.tween(4, (q) => { light.r = 7 + 9 * q; light.at.y = 2.4 + 2.8 * q; light.col = [lerp(1.4, 0.8, q), lerp(2.7, 1.35, q), lerp(2.1, 1.1, q)]; }); void k.wait(0.9).then(() => (halo.visible = false)); await k.tween(1.7, (q) => { const e = 1 - (1 - q) ** 2.4; tree.trunk.scale.set(0.35 + 0.65 * e, Math.max(0.02, e), 0.35 + 0.65 * e); });
      for (const [i, o] of tree.crown.entries()) { o.visible = true; void k.grow(o, 0.6); k.fx('pop', 0.35); k.note(['D4', 'F4', 'A4', 'C5', 'D5', 'F5', 'A5', 'C6'][i], { len: 1.6, loud: 0.5 }); await k.wait(0.17); } lights(true);
    }
    /** when somebody starts in the middle: everything before it has happened */
    const upTo = (id: string) => { const n = ORDER.indexOf(id); if (n >= 3) { spots.forEach((d, i) => { if (!d.a) { little[i].up = true; little[i].n.visible = false; void seat(d, little[i].a, false); } }); while (burning > 1) blowOut(); } if (n >= 4 && !closing) void close(false); };
    let view: Shot | null = null, endAt = -1; const look = (x: number, y: number, z: number, yaw: number, pitch: number, dist: number, speed = 2.4) => { view = { at: V(x, y, z), yaw, pitch, dist, speed }; k.shot(view); };
    const intro = (i: number) => { if (i === 0) { look(-0.6, 3.1, -4, 0.34, 0.17, 24); k.cam.cut(); void k.wait(0.06).then(() => { if (!beat) look(-0.6, 3.1, -4, 0.3, 0.16, 19.5, 0.5); }); open = -0.35; } else if (i === 1) look(0, 1.75, 5.9, 0.8, 0.18, 6.6); else look(0, 4.5, -10, 0.05, -0.02, 10.4, 3.4); };
    const ending = (i: number) => { if (i <= endAt) return; endAt = i; away = 0; pointTo = 1; const b = k.bed; if (i === 0) { look(0, 4.5, -9.4, 0.16, 0, 11.6, 9); k.cam.cut(); } else if (i === 1) look(0, 5.2, -9.8, 0.02, 0, 6, 2); else { look(b.x + 0.3, 2.5, b.z + 0.6, Math.PI + 0.4, 0.1, 8.4, 9); k.cam.cut(); } };

    return {
      start: [0, 6, Math.PI],
      beat(id) {
        beat = id; upTo(id); if (id === 'late' || id === 'team' || id === 'dark') cam.use(FRONT); if (id === 'glow') { cam.use(BACK); void plants(); } if (id === 'tree') { away = 1; look(0, 4.9, 9.4, Math.PI + 0.02, -0.035, 18.6, 1.3); void growTree(); }
      },
      line(_, i, id) {
        const b = k.bed; if (id === 'papers') { if (i === 0) look(0, 4.3, -9, 0.32, 0.05, 13.8); else if (i === 1) look(0, 0.9, 0.2, Math.PI - 0.36, 0.4, 16.5, 2); else if (i === 2) look(0, 4.6, -10, 0.05, -0.02, 9.6, 5); else look(b.x, 1.75, b.z + 0.2, 0.75, 0.2, 6.6); }
        else if (id === 'dark' && i === 0) void k.wait(0.6).then(blowOut); else if (id === 'tree' && i === 1) { tree.star.visible = true; void k.grow(tree.star, 0.8); k.fx('win', 0.6); }
        else if (!beat) intro(i); else if (grown && id !== 'tree') ending(i);
      },
      action() { return beat === 'dark' && !closing ? { label: 'Close the lantern', act: () => void close() } : null; },
      update(dt, t) {
        if (!beat) { if (!view) intro(0); else if (k.cam.shot !== view) k.shot(view); } else if (grown && beat === 'tree' && k.story.beat === '') ending(0);
        cam.update(); const c = k.gfx.cam.position, b = k.bed; R.front.visible = c.z > Z0 + 0.4; R.left.visible = c.x > -X + 0.4; R.right.visible = c.x < X - 0.4; R.back.visible = c.z < Z1 - 0.4; P.g.visible = c.z > -8; flames.forEach((f, i) => { f.visible = i < burning && R.front.visible; f.scale.set(1 + 0.1 * Math.sin(t * 9 + i * 2), 1 + 0.16 * Math.sin(t * 7.1 + i * 3), 1); });
        // the clock looks at you, except when he should not
        const T1 = tick.talk, dz = b.z + 10.4; lx += (clamp(away ? -1 : Math.atan2(b.x, dz) * 1.5, -1, 1) - lx) * ease(5, dt); ly += ((away ? 0.75 : -clamp(1.15 - dz * 0.055, 0.12, 0.85)) - ly) * ease(5, dt); open += dt * (open < 0 ? 0.35 : 0.9); blink -= dt; if (blink < -0.13) blink = 2.4 + 3 * k.rnd(); const wide = clamp(open) * (blink < 0 ? 0.1 : shut && !grown ? 0.95 : 0.74 + 0.16 * T1 + (pointTo ? 0.12 : 0));
        for (const e of P.eyes) { e.look(lx, ly); e.open(wide); } P.brows.forEach((m, i) => { m.position.y = 1.5 + 0.16 * T1 + (away ? 0.14 : 0); m.rotation.z = (i ? 1 : -1) * (0.12 - 0.2 * T1); }); P.mouth.scale.set(1 - 0.25 * T1, 0.16 + 0.95 * T1, 1);
        if (Math.floor(t) !== sec) { sec = Math.floor(t); if (!closing && !k.story.choosing) k.note(sec % 2 ? 'A5' : 'D5', { len: 0.05, loud: 0.16 }); } point += (pointTo - point) * ease(2.6, dt); const q = (t % 1) * 9, j = (k.calm ? 0 : 0.07) * Math.exp(-q) * Math.cos(q * 3); P.hour.rotation.z = lerp(1.98 + 0.12 * T1 * Math.sin(t * 15), 0.075, point) + j; P.minute.rotation.z = lerp(-1.98 - 0.12 * T1 * Math.sin(t * 15), -0.085, point) - j; P.all.rotation.z = 0.012 * Math.sin(t * 3.1416) + 0.02 * T1 * Math.sin(t * 6);
        for (const s of little) if (!s.up) { s.n.position.set(s.a.x + 0.3 + 0.12 * Math.sin(t * 1.3 + s.a.z), 1.75 + 0.16 * Math.sin(t * 1.7 + s.a.x), s.a.z); s.n.scale.setScalar(1.25 + 0.2 * Math.sin(t * 1.7 + s.a.x)); s.a.body.scale.set(1, 1 + 0.03 * Math.sin(t * 2 + s.a.z), 1); if ((beat === 'late' || beat === 'team') && Math.hypot(s.a.x - b.x, s.a.z - b.z) < 2.9) void wakeUp(s); }
        // stop next to an empty desk and one of them climbs in
        const wait = beat === 'team' && k.followers.length > 0; for (const d of spots) { d.ring.visible = wait && !d.a; if (d.ring.visible) { d.ring.rotation.y = t * 0.25; d.ring.scale.setScalar(1 + 0.03 * Math.sin(t * 4)); } if (d.pop.visible) { d.inner.position.y = 0.09 * Math.sin(t * 1.8 + d.x + d.z); d.inner.rotation.y = 0.35 * Math.sin(t * 0.9 + d.z); } }
        spots[2].inner.scale.setScalar(1 + 0.13 * Math.max(0, Math.sin(t * 6.6)) ** 3); wave.rotation.z = 0.4 * Math.sin(t * 7); spots[5].inner.rotation.z = 0.08 * Math.sin(t * 2.3); still = wait && !busy && Math.abs(b.v) < 0.6 ? still + dt : 0;
        if (still > 0.3) { let best = -1, m = 2.5; spots.forEach((d, i) => { if (!d.a) for (const o of [0.86, 0, -0.86]) { const l = Math.hypot(b.x + b.fx * o - d.x, b.z + b.fz * o - d.z - 0.25); if (l < m) { m = l; best = i; } } }); if (best >= 0) { still = 0; void seat(spots[best], k.followers[0]); } }
        if (beat === 'team' && b.z < -4.6 && Math.abs(b.x) < 2.6 && spots.some((d) => d.a)) k.story.aside('clock:again');
        planes.forEach((o, i) => { const s = i === 1 ? -1 : 1, a = t * 0.34 * s + i * 2.1; o.position.set(7.4 * Math.cos(a), 5.3 + 0.45 * i + 0.35 * Math.sin(t * 0.8 + i * 2), -4.2 + 5 * Math.sin(a)); o.rotation.set(0.1 * Math.cos(t * 0.8 + i), Math.atan2(-Math.sin(a) * s * 7.4, Math.cos(a) * s * 5), s * 0.3, 'YXZ'); o.visible = !shut || grown; });
        if (shut) { for (const f of flies) { f.o.rotation.y = t * 0.13 * f.d; f.o.position.y = 0.25 * Math.sin(t * 0.7 + f.d); } seventh.scale.setScalar(1 + 0.012 * Math.sin(t * 3)); if (!grown) { light.r = 7 + 0.4 * Math.sin(t * 2.4); halo.scale.set(1 + 0.05 * Math.sin(t * 2.4), 1 + 0.05 * Math.sin(t * 2.4), 1); } P.seven.rotation.z = 0.3 * Math.sin(t * 2); tree.star.rotation.z = 0.16 * Math.sin(t * 1.4); }
      },
      async bot(id) {
        if (id === 'dark') { await k.wait(1.2); await close(); return; } if (id !== 'team') return;
        // along the middle aisle, then once up and down each side: straight lines would end at a desk
        const go = (x: number, z: number) => (beat === 'team' ? k.walk(x, z, 0.6) : undefined);
        await go(0, clamp(k.bed.z, -5.9, 7)); await go(0, 7);
        for (const side of [-1, 1]) { await go(side * 6.9, 7); for (const z of [3.4, -2, -6.2]) await go(side * 6.9, z); for (const z of [-4.2, 0, 4.2]) { await go(side * 6.7, z); if (beat === 'team') await k.wait(1.9); } await go(side * 6.9, 7); }
      },
      dispose() { lan.remove(lid); lid.geometry.dispose(); lamp.r = was.r; lamp.col = was.col; },
    };
  },
});
