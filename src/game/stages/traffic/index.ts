// Beds Stuck in Traffic: a motorway at night, a cat that sleeps on it, and a red curtain with everything that has not happened yet behind it.
import * as T from 'three';
import { Geo, PAT, V, clamp, ease, lerp, rng, type P3, type RGB } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import * as W from '../../gfx/things';
import * as C from '../../gfx/props-c';
import { zed } from '../../core/bedparts';
import { scatter } from '../../core/world';
import { stage } from '../kit';

// the road runs along x. Two lanes of beds, a rope with cones, then the lane of the player. New beds come from the curtain (right) and roll to the left
const NEAR = -1, FAR = -4, ROPE = 1.15, END = 26, STEP = 4, CAT = { x: -24.6, z: -2.4 }, DARK = '#1d1560', LZ = -6.9, LAMPS = [-22, -10, 2, 14], WHITE: RGB = [1, 0.98, 0.94], G = PAT.glow;
const slot = (x: number) => Math.round((x + 20) / STEP), num = (x: number) => Math.round((x + 16) / STEP);
const LOOKS: [string, string, [string, number], string | undefined, string][] = [
  ['#6fd3ff', '#3f9fe6', ['#ef3f60', PAT.stars], '#ff5d7e', '#ff86b8'], ['#ffc93c', '#f09a2c', ['#7fd8f0', PAT.check], undefined, '#ef3f60'], ['#8ff0c0', '#45c79a', ['#ff86b8', PAT.dots], '#8f7bf0', '#ffc93c'], ['#ff9dd0', '#ef5c9c', ['#7a62e6', PAT.stars], undefined, '#8ff0c0'],
  ['#c9a0ff', '#8f63e6', ['#ffd45e', PAT.stripes], '#4fc7b4', '#ff9a4a'], ['#ff8a6a', '#e0503f', ['#6fd3ff', PAT.dots], undefined, '#fff0dc'], ['#fff0dc', '#e8bf94', ['#5f78e0', PAT.check], '#ffc93c', '#7fb0ff'], ['#7fb0ff', '#4a72e0', ['#ff9a4a', PAT.stripes], undefined, '#ffd1e6'],
];
interface Car { g: T.Group; body: T.Mesh; x: number; z: number; v: number; n: number; y: number; j: number; jv: number; sq: number; age: number; rest: number; tilt: number; rolls: boolean }
interface Pil { g: T.Group; m: T.Mesh; x: number }

export default stage({
  id: 'traffic', tune: 'grand',
  palette: { sky: ['#e07fd0', '#7f4fca', '#30248a', '#0d0938'], fog: ['#a066cf', '#4f3fb2'], mist: [32, 0.012, 0.84], shade: '#7564cc', ink: '#120834', ground: ['#5a50c4', '#4b68cc', '#7451c2', '#413a90', '#e6dcff'], key: [-0.5, 0.62, 0.6], moon: [0.3, 0.2, -0.93, 0.085] },
  build(k) {
    const quiet: { off?: boolean }[] = [], S = k.signs, Q = Math.PI / 2, tall = () => innerWidth / innerHeight < 0.9, r = rng(5);
    const HILLS: [number, number, number, number, string, number][] = [[-30, -23, 11, 0.2, '#7f6cf0', PAT.dots], [-15.5, -21, 9, -0.25, '#5f9ae6', PAT.stripes], [1.5, -24, 11.5, 0.15, '#b983ea', PAT.check], [17.5, -21.5, 8.6, -0.2, '#6f7cf0', PAT.dots]];
    k.ground({ size: 150, cx: -14, cz: -8, edge: { x: -1, z: 4, r: 27.4 }, paths: [Array.from({ length: 14 }, (_, i) => [-80 + i * 8.4, 0.6] as [number, number])], width: 6.1, darks: [...LAMPS.map((x) => ({ x, z: LZ, r: 0.6 })), ...HILLS.map(([x, z, w]) => ({ x: x + 0.6, z: z + 0.6, r: w * 0.55, rz: 3.4 }))] });
    k.spot('curtain', 22, 4, 2.6); k.notice('cat', CAT.x, CAT.z, 0.8, 1.7, 6.4);

    // ---- everything that stands still near the road: lamps, gantry, signs, rail, rope with cones, white stitches
    const g = new Geo(); for (const x of LAMPS) { C.stamp(g, C.roadLamp(), x, 0, LZ); k.lamp(x, LZ + 3.4, 1.4, 6.6, [1, 0.76, 0.5]); }
    for (let x = -78; x < END - 1; x += 2.6) C.chalk(g, [[x, -2.5], [x + 1.3, -2.5]], 0.075, '#cfc6ff', 0.03);
    for (const z of [-7.4, 8.2]) g.set('#8f86c8', 140).limb([-13.5, 0, z], [-13.5, 7.3, z], 0.18, 0.15, 8); for (const y of [5.5, 7.1]) g.set('#8f86c8', 141).limb([-13.35, y, -7.4], [-13.35, y, 8.2], 0.1, 0.1, 7); for (let i = 0; i < 9; i++) g.set('#8f86c8', 142).limb([-13.35, i % 2 ? 5.5 : 7.1, -7.4 + i * 1.733], [-13.35, i % 2 ? 7.1 : 5.5, -7.4 + (i + 1) * 1.733], 0.05, 0.05, 5);
    ([[-2.7, 5.4, 'LATER\nstraight on', '#3f6fe0', 144], [4.3, 4.4, 'A 51\nno hurry', '#2f9f86', 148]] as const).forEach(([z, w, t, c, id]) => { g.push().mv(-13.7, 6.35, z).rot(0, -Q, 0); g.set('#fffaf2', id).box(w, w * 0.43, 0.16, 0.08, 1); g.set(c, id + 1).push().mv(0, 0, 0.05).box(w - 0.24, w * 0.43 - 0.24, 0.14, 0.06, 1).pop(); C.letters(g, S, t, w * 0.88, WHITE, 0.14, id + 1); g.pop(); });
    g.push().mv(-6.4, 0, -7.3).rot(0, -0.45, 0); g.set('#d9d3ff', 152).limb([0, 0, 0], [0, 2.7, 0], 0.07, 0.07, 6); g.push().mv(0, 3.2, 0.06).rot(Q, 0, 0); g.set('#ef3f60', 153).lathe([[1e-4, -0.05], [0.86, -0.05], [0.9, 0], [0.86, 0.05], [0.66, 0.06]], 24); g.set('#fffaf2', 154).lathe([[0.67, 0.05], [1e-4, 0.055]], 24); g.pop(); g.push().mv(0, 3.2, 0); S.letters(g, '0', 2.6, 0.14, 154); g.pop(); g.pop();
    g.push().mv(8, 0, -7.4).rot(0, -0.3, 0); S.post(g, 'NO HONKING\nthey are asleep', 3, 1.5, 156); g.pop();
    for (const y of [0.5, 0.74]) g.set('#cfc8f0', 160).limb([-33, y, 7.75], [25.4, y, 7.75], 0.12, 0.12, 6); for (let x = -32; x < 25; x += 3) g.set('#8f86c8', 161).limb([x, 0, 7.9], [x, 0.78, 7.9], 0.09, 0.08, 6);
    const cn = [C.cone('#ff8a4c'), C.cone('#ff7196')], flags = ['#ffd45e', '#ff86b8', '#7fe0d0', '#c9a0ff']; for (let i = 0; i < 18; i++) { const x = -29 + i * 3.15; C.stamp(g, cn[i % 2], x, 0, ROPE, 1, -0.35 + 0.3 * Math.sin(i * 3)); if (i < 17) { const at = (q: number): P3 => [x + q * 3.15, 0.93 - 1.2 * q * (1 - q), ROPE]; g.set('#fff6e8', 90).tube([at(0), at(0.25), at(0.5), at(0.75), at(1)], 0.028, 5, 3); for (let j = 1; j < 6; j++) { const p = at(j / 6); g.set(flags[(i + j) % 4], 91 + (j % 4)).grid(1, 1, (u, v) => [p[0] + (u - 0.5) * 0.3 * (1 - v), p[1] - v * 0.34, p[2] + 0.01, [0, 0, 1]]); } } }
    k.add(g); for (let x = -30; x < 26; x += 1.45) { k.solid({ x, z: ROPE, r: 0.34 }); k.solid({ x, z: 7.9, r: 0.55 }); } for (let z = 0; z < 10; z += 1.4) k.solid({ x: END + 0.5, z, r: 1.5 });

    // ---- the far side: giant pillows for hills, trees, ten motorways that are stuck as well, a city of headboards, moonlight
    const b = new Geo(); HILLS.forEach(([x, z, w, a, c, p], i) => { b.push().mv(x, 1.75, z).rot(0.05, a, 0.03 * (i - 1.5)); b.set(c, 170 + i * 5, p).box(w, 4.4, 5.6, 1.7, 5, 0.6); for (const s of [-1, 1]) b.set('#ffd9ec', 171 + i * 5).push().mv(s * (w / 2 - 0.15), 1.6, 2.3).ball(0.42, 0.42, 0.42, 9).pop(); if (i % 2 === 0) { b.push().mv(0.4, 0.35, 3.42); W.sleepyFace(b, 1.1, 0, 0, 172 + i * 5, 4.4); b.pop(); } b.pop(); });
    const tr = [W.tree(0), W.tree(1)], tf = W.tuft(); [[-24, -13.5], [-20.5, -17], [-9, -17], [9.5, -17.5], [23, -15.5], [-36, -16], [11.5, -27], [-5, -28]].forEach(([x, z], i) => C.stamp(b, tr[i % 2], x, 0, z, 0.9 + 0.25 * r(), i, ['#5fc0c8', '#a06fe0', '#7f8cf0', '#d07fd0'][i % 4]));
    scatter(230, 4, { x: -4, z: 0, r: 36 }, (x, z) => (z < -7.4 || z > 8.4) && z > -20 && x < 24.5 && !(z < -9 && Math.abs(x + 3) < 10) && !(z < -9 && Math.abs(x - 15) < 7)).forEach(([x, z, a, q, c]) => C.stamp(b, tf, x, 0, z, 0.9 + q, c * 6, W.TUFT_COLOURS[a < 0.5 ? 0 : 1]));
    const bed3 = ['#ff9dd0', '#7fd8f0', '#ffd45e', '#8ff0c0', '#c9a0ff']; for (let i = 0; i < 9; i++) { const y0 = 4.8 + ((i * 4) % 9) * 1.3, z0 = -34 - i * 4.7, at = (x: number): P3 => [x, y0 + 2.7 * Math.sin(x * 0.055 + i * 2.1), z0 + 5 * Math.sin(x * 0.04 + i * 1.3)]; b.set(['#7a63d6', '#6552c6', '#8a62cc'][i % 3], 200 + i * 2).grid(40, 1, (u, v) => { const p = at(-94 + 119.4 * u); return [p[0], p[1] - 0.6 + 1.15 * v, p[2] + 1.5, [0, 0, 1]]; }); b.grid(40, 1, (u, v) => { const p = at(-94 + 119.4 * u); return [p[0], p[1] + 0.5, p[2] + 1.5 - 3 * v, [0, 1, 0]]; }); for (let x = -88 + i; x < 24; x += 19) { const p = at(x); b.push().mv(p[0], p[1] / 2 - 0.3, p[2]); C.brick(b, 1, p[1], 1); b.pop(); } for (let x = -92 + i * 1.3; x < 23; x += 6.4 + (i % 3) * 1.3) { const p = at(x); b.push().mv(p[0], p[1] + 0.95, p[2] + 0.6); b.set(bed3[Math.floor(r() * 5)], 221); C.brick(b, 2.1, 0.55, 1.1); b.push().mv(1.05, 0.3, 0); C.brick(b, 0.2, 1.2, 1.1); b.pop(); b.set('#ffffff', 223).push().mv(0.6, 0.38, 0); C.brick(b, 0.6, 0.26, 0.95); b.pop(); b.set('#fff2b0', 222, G).push().mv(-1.12, 0.02, 0.35); C.brick(b, 0.14, 0.3, 0.3); b.pop().pop(); } }
    for (let i = 0; i < 15; i++) { const x = -92 + i * 8.1 + 2 * r(), w = 5 + 2.4 * r(), h = 9 + 13 * r(); b.set(['#6a55c8', '#5a48b8'][i % 2], 224 + (i % 2)).push().mv(x, h / 2, -84); C.brick(b, w, h, 3); b.push().mv(0, h / 2, 0).ball(w / 2, w * 0.3, 1.5, 12).pop(); b.set('#ffe08a', 226, G); for (let a = 0; a < 2; a++) for (let c = 0; c < h / 2.6 - 1; c++) if (r() < 0.45) { b.push().mv((a - 0.5) * w * 0.5, h / 2 - 1.2 - c * 2.4, 1.6); C.brick(b, 0.9, 1.1, 0.1); b.pop(); } b.pop(); }
    k.add(b).frustumCulled = false;
    const sky = [[-34, 21, -62, 2.6], [12, 25, -70, 3.2], [-66, 24, -58, 3]].map(([x, y, z, s], i) => { const q = new Geo(); W.cloud(q, 230 + i, '#8f78dc'); return k.add(q, { x, y, z, s }); });

    // ---- sheep that walk in circles and jump over a fence, one after the other
    const fence = new Geo(); for (const x of [-3, 15]) { fence.push().mv(x, 0, -10.2).rot(0, 0.95, 0); for (const s of [-1, 1]) fence.set('#ffe3c2', 95, PAT.wood).limb([s * 0.95, 0, 0], [s * 0.95, 1.15, 0], 0.1, 0.09, 7); for (const y of [0.4, 0.8]) fence.set('#ffe3c2', 96, PAT.wood).push().mv(0, y, 0.06).box(2.3, 0.17, 0.09, 0.04, 1).pop(); fence.pop(); } k.add(fence);
    const woolG = C.sheep().build(), woolS = C.blob(0.5, 0.75, '#2c2490').build(), flock = Array.from({ length: 7 }, (_, i) => { const o = new T.Group(), m = new T.Mesh(woolG, INK.solid); o.add(m, new T.Mesh(woolS, INK.solid)); k.root.add(o); return { o, m, cx: i < 4 ? -3 : 15, a: i < 4 ? i * 1.571 : i * 2.094 }; });

    // ---- bells on the lamps
    const bells = LAMPS.map((x) => k.add(C.bell(1.35), { x, z: LZ + 0.8, y: 5.3 })); let ringing = 0;
    const ringAll = () => { ringing = 1.6; k.fx('bell'); for (const x of LAMPS) if (Math.abs(x - eye.x) < 17) void k.ring(x, LZ + 0.8, { r: 4.5, sec: 1.1, col: '#ffe58a' }); };

    // ---- the cat
    const cat = new T.Group(), catA = C.catAsleep().mesh(INK.solid), catB = C.catUp().mesh(INK.solid), catS = C.blob(1.75, 1.45, DARK).mesh(INK.solid); catB.visible = false; cat.add(catA, catB, catS); cat.position.set(CAT.x, 0, CAT.z); cat.rotation.y = -0.8; k.root.add(cat); let purr = 1;

    // ---- the beds of the jam
    const sleepG = LOOKS.map(([a, c, p, cap, wheel]) => C.carBed(a, c, p, { cap, wheel }).build()), wakeG = LOOKS.map(([a, c, p, cap, wheel]) => C.carBed(a, c, p, { cap, wheel, awake: true }).build()), carS = C.blob(1, 1.78, DARK).build();
    const lane = (z: number, a: number, o: number) => Array.from({ length: 11 }, (_, i): Car => { const v = (i * a + o) % 8, q = new T.Group(), body = new T.Mesh(sleepG[v], INK.solid); q.add(body, new T.Mesh(carS, INK.solid)); q.rotation.y = -Q; q.visible = false; k.root.add(q); return { g: q, body, x: -20 + i * STEP, z, v, n: i + a, y: 0, j: 0, jv: 0, sq: 0, age: 9, rest: 0, tilt: 0, rolls: false }; });
    const near = lane(NEAR, 3, 1), far = lane(FAR, 5, 4), cars = [...near, ...far];
    const shock = (x: number, p: number) => { for (const c of cars) if (c.g.visible && !c.rolls && Math.abs(c.x - x) > 1) void k.wait(Math.abs(c.x - x) / 24).then(() => { c.jv = p * (0.55 + 0.45 * Math.exp(-Math.abs(c.x - x) / 16)); }); };
    async function roll(c: Car, to: number, leap: boolean, sec: number) {
      const from = 30, up = k.calm ? 0.5 : 1.8; c.g.visible = c.rolls = true; c.rest = c.tilt = 0;
      await k.tween(sec, (q) => { let y = 0; if (leap) { const a = 0.72; if (q < a) c.x = from + (to + 5.5 - from) * (q / a); else { const s = (q - a) / (1 - a); c.x = to + 5.5 * (1 - s); y = up * 4 * s * (1 - s); } } else c.x = to + (from - to) * (1 - q) ** 1.9; for (const p of pil) if (c.z === NEAR && p.x < 90) y = Math.max(y, 0.75 * Math.exp(-(((c.x - p.x) / 1.6) ** 2)) * (q < 1 ? 1 : 0)); c.y = y; if (c.x < 21 && leap) gateTo = 0; });
      c.x = to; c.y = 0; c.rolls = false; c.sq = leap ? 0.3 : 0.12; c.age = 0; if (leap) k.fx('thud', 0.8); else k.fx('bump', 0.5);
    }
    /** a bell, and two more beds; the last one always stops with a bump */
    async function come(x: number, sec = 2) { const i = slot(x); gateTo = 1; ringAll(); await k.wait(0.45); void roll(far[i], x, false, sec); await k.wait(sec * 0.25); await roll(near[i], x, true, sec); end = Math.max(end, x); }

    // ---- chalk: one line for every bell, and the jump from one to the next
    const marks = new Map<number, T.Mesh>(), smears = new Map<number, T.Mesh>();
    for (let n = 1; n <= 9; n++) {
      const x = -16 + STEP * n, m = new Geo(); C.chalk(m, [[x, -5.4], [x + 0.06, -2.6], [x - 0.05, 0.6], [x + 0.04, 3], [x, 6.2]], 0.115); C.floorText(m, S, String(n), x - 0.75, 2.35, 4.6);
      if (n > 1) { const at = (q: number): [number, number] => [x - 3.75 + 3.5 * q, 6 - 4.4 * q * (1 - q)]; for (let j = 0; j < 7; j++) C.chalk(m, [at(j / 7), at((j + 0.3) / 7), at((j + 0.6) / 7)], 0.065); C.chalk(m, [[x - 0.62, 5.72], [x - 0.2, 6.05]], 0.065); C.chalk(m, [[x - 0.2, 6.05], [x - 0.22, 5.5]], 0.065); }
      const o = k.add<T.Mesh>(m); o.visible = false; marks.set(n, o);
      const w = new Geo(); C.chalk(w, [[x, -5.4], [x + 0.1, -3.4]], 0.09, '#6d66bd'); C.chalk(w, [[x - 0.1, 0.5], [x + 0.25, 1.5], [x - 0.3, 3.4]], 0.32, '#544da6', 0.03); C.chalk(w, [[x + 0.1, 4.4], [x - 0.2, 6.2]], 0.2, '#5a53ac', 0.03); for (const [px, pz, a, c] of [[x - 0.3, 2.5, 1.35, 0.72], [x + 0.75, 4.5, 0.75, 0.4], [x - 1.2, 5.4, 0.5, 0.26]]) { w.set('#86a8ff', 238).push().mv(px, 0.03, pz).grid(22, 1, (u, v) => { const t = u * 6.28318, q = v * (1 + 0.12 * Math.sin(t * 2 + pz)); return [Math.cos(t) * a * q, 0, Math.sin(t) * c * q, [0, 1, 0]]; }).pop(); w.set('#dfe8ff', 238, G).push().mv(px - a * 0.3, 0.04, pz - c * 0.25).grid(8, 1, (u, v) => [Math.cos(u * 6.283) * a * 0.3 * v, 0, Math.sin(u * 6.283) * c * 0.16 * v, [0, 1, 0]]).pop(); }
      const s = k.add<T.Mesh>(w); s.visible = false; smears.set(n, s);
    }
    const draw = (o?: T.Mesh) => { if (!o || o.visible) return; o.visible = true; k.fx('paper'); void k.tween(0.5, (q) => { o.scale.z = Math.max(0.01, q); }); };
    const rain = new T.Group(); { const q = new Geo(); for (let i = 0; i < 300; i++) { const x = (r() - 0.5) * 46, y = r() * 16, z = -16 + r() * 27; q.set('#c4d8ff', 240, G, 0.16).grid(1, 1, (u, v) => [x + (u - 0.5) * 0.045 + v * 0.1, y + v * 0.95, z, [0, 0, 1]]); } const m = q.mesh(INK.solid), n = m.clone(); n.position.y = 16; m.frustumCulled = n.frustumCulled = false; rain.add(m, n); } rain.visible = false; k.root.add(rain);

    // ---- Later, the curtain: folds, gold hem, swags, one closed eye and a smirk. All vertices move, so that it can sway, lift its hem, bulge and fall
    const Z0 = -74, ZL = 108, TOP = 15.2, cloth: { m: T.Mesh; b: number[] }[] = [];
    const fold = (z: number, y: number) => (0.42 + 0.4 * (1 - y / TOP)) * (Math.sin(z * 2.05) + 0.35 * Math.sin(z * 0.83 + 1)), swag = (z: number) => TOP - 1.2 - 1.8 * Math.abs(Math.sin(z * 0.34 + 0.5));
    const sew = (col: string, id: number, ny: number, f: (z: number, v: number) => [number, number]) => { const q = new Geo(); q.set(col, id).grid(300, ny, (u, v) => { const z = Z0 + u * ZL, [x, y] = f(z, v); return [x, y, z]; }); const m = k.add<T.Mesh>(q, { x: END }); m.frustumCulled = false; cloth.push({ m, b: q.p.slice() }); };
    sew('#dc2f52', 120, 9, (z, v) => { const y = 0.5 + (TOP - 0.5) * v; return [fold(z, y), y]; }); sew('#ffc93c', 121, 1, (z, v) => [fold(z, 0.3) - 0.05, 0.04 + 0.56 * v]); sew('#a91d47', 122, 3, (z, v) => { const y = swag(z); return [fold(z, TOP) * 0.6 - 0.75, y + (TOP + 0.35 - y) * v]; }); sew('#ffc93c', 123, 1, (z, v) => { const y = swag(z); return [fold(z, TOP) * 0.6 - 0.85, y - 0.2 + 0.42 * v]; });
    const rail = new Geo(); rail.set('#ffc93c', 124).limb([END, TOP + 0.45, Z0], [END, TOP + 0.45, Z0 + ZL], 0.2, 0.2, 8); for (let z = Z0 + 6; z < Z0 + ZL; z += 16) rail.set('#cdbcff', 125).limb([END, TOP + 0.5, z], [END, 60, z], 0.05, 0.05, 4); for (let z = -30; z < 30; z += 2.4) rail.set('#ffdf7a', 126).push().mv(END, TOP + 0.35, z).rot(0, 0, Q).lathe([[0.3, -0.05], [0.36, 0], [0.3, 0.05]], 10).pop(); k.add(rail).frustumCulled = false;
    let gate = 0, gateTo = 0, lean = 0, leanTo = 0, fall = 0;
    function hang(t: number) {
      const a0 = k.calm ? 0.3 : 1; for (const { m, b: B } of cloth) { const P = m.geometry.attributes.position as T.BufferAttribute, a = P.array as Float32Array; for (let i = 0; i < B.length; i += 3) { const y = B[i + 1], z = B[i + 2], h = Math.max(0, 1 - y / TOP); let x = B[i] + a0 * h * (0.32 * Math.sin(t * 0.9 + z * 0.17) + 0.14 * Math.sin(t * 1.7 + z * 0.43)), Y = y; if (gate > 0.01) Y += gate * 3.3 * h * Math.exp(-(((z + 2.5) / 3.5) ** 6)); if (lean > 0.01) x += lean * 1.6 * Math.exp(-((z - 4) ** 2) / 7 - ((y - 1.6) ** 2) / 9); if (fall > 0) { Y = 0.1 + y * (1 - fall) + 0.5 * fall * Math.abs(Math.sin(z * 1.3 + y)); x += fall * 1.3 * Math.sin(y * 1.3 + z * 0.5); } a[i] = x; a[i + 1] = Y; } P.needsUpdate = true; }
    }
    const face = new T.Group(), eg = new Geo(), lg = new Geo(), tg = new Geo(), sg = new Geo(), mg = new Geo();
    eg.set('#a91d47', 150).push().mv(0, 8.25, -0.05).ball(3.25, 2.15, 0.55, 26).pop(); eg.set('#ffe9a8', 151, G).push().mv(0, 8.15, 0.2).ball(2.5, 1.45, 0.5, 22).pop(); eg.set(W.LINE, 152, G).push().mv(0.55, 7.85, 0.64).ball(0.66, 0.85, 0.12, 16).pop(); eg.set('#ffffff', 153, G).push().mv(0.8, 8.25, 0.76).ball(0.2, 0.24, 0.05, 10).pop(); eg.set('#ffc93c', 154).tube([[-3, 10.6, 0.25], [-1.2, 11.5, 0.45], [1.3, 11.9, 0.45], [3.2, 11.2, 0.25]], (v) => 0.12 + 0.22 * Math.sin(v * 3.14), 9, 4);
    lg.set('#f0557a', 155).push().mv(0, -1.9, 0.22).ball(2.78, 1.88, 0.68, 26).pop(); const lash = (q: number, d = 0.05): P3 => { const x = 2.35 * q, y = -2.25 - 1.0 * (1 - q * q); return [x, y, 0.22 + 0.68 * Math.sqrt(Math.max(0.05, 1 - (x / 2.78) ** 2 - ((y + 1.9) / 1.88) ** 2)) + d]; }; lg.set(W.LINE, 156, G).tube([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((q) => lash(q)), 0.1, 7, 2); for (const q of [-0.92, -0.5, 0, 0.5, 0.92]) { const p = lash(q); lg.limb(p, [p[0] + q * 0.62, p[1] - 0.72 + 0.2 * Math.abs(q), p[2] + 0.12], 0.085, 0.03, 6); } for (const y of [-0.95, -1.35]) lg.set('#c93560', 157).tube([-0.8, -0.4, 0, 0.4, 0.8].map((q): P3 => [q * 1.9, y + 0.28 * (1 - q * q), 0.22 + 0.68 * Math.sqrt(Math.max(0.05, 1 - ((q * 1.9) / 2.78) ** 2 - ((y + 0.28 * (1 - q * q) + 1.9) / 1.88) ** 2)) + 0.01]), 0.045, 5, 2);
    for (const s of [-1, 1]) { tg.set('#ffc93c', 158).limb([s * 9.2, TOP, 0.6], [s * 8.8, 6.6, 0.7], 0.1, 0.1, 6); tg.set('#ffc93c', 159).push().mv(s * 8.8, 6.2, 0.7).ball(0.5, 0.5, 0.5, 12).pop(); tg.set('#ffdf7a', 160, PAT.stripes).push().mv(s * 8.8, 5.9, 0.7).lathe([[1e-4, 0], [0.4, -0.05], [0.5, -0.6], [0.68, -2.0], [1e-4, -1.9]], 14).pop(); }
    sg.set(W.LINE, 161, G).tube([[-1.35, 0.2, 0], [-0.55, -0.18, 0.12], [0.5, -0.14, 0.12], [1.45, 0.5, 0]], 0.105, 7, 4); sg.tube([[1.3, 0.8, 0], [1.58, 0.52, 0.02], [1.68, 0.22, 0]], 0.07, 6, 3); mg.set('#5a1230', 162, G).ball(0.85, 0.6, 0.14, 16); mg.set('#ff7fa0', 163, G).push().mv(0.1, -0.3, 0.09).ball(0.42, 0.2, 0.08, 10).pop();
    const lid = lg.mesh(INK.solid), smirk = sg.mesh(INK.solid), mouth = mg.mesh(INK.solid), tassels = tg.mesh(INK.solid); lid.position.y = 10.1; smirk.position.set(0.1, 4.75, 0.5); mouth.position.set(0.05, 4.4, 0.45); face.add(eg.mesh(INK.solid), lid, smirk, mouth, tassels); const aside = tall() ? 0 : 7, later = k.actor('later', { look: face, head: 6.3, x: END - 1.1, z: 1.5 + aside, yaw: -Q }); k.lamp(END - 4, 1.5, 6.5, 9.5, [1, 0.72, 0.6]); let openEye = 0;
    const heapG = new Geo(); heapG.set('#dc2f52', 120).grid(170, 8, (u, v) => { const z = -44 + u * 78, a = v * Math.PI, q = 0.78 + 0.3 * Math.sin(z * 1.3) + 0.22 * Math.sin(z * 2.9 + 1) + 0.12 * Math.sin(z * 6 + v * 8), w = 1.5 + 0.5 * Math.sin(z * 0.7); return [-Math.cos(a) * q * w, Math.max(0, Math.sin(a) * q), z]; }); heapG.set('#ffc93c', 121).tube(Array.from({ length: 46 }, (_, i): P3 => [-1.25 + 0.75 * Math.sin(i * 1.9), 0.3 + 0.22 * Math.sin(i * 2.7), -34 + i * 1.45]), 0.17, 6, 2); const heap = k.add(heapG, { x: END }); heap.visible = false;
    // what is behind it: nothing. A sheet of paper nobody has drawn on
    const pg = new Geo(); pg.set('#fff6e6', 2, G).grid(6, 18, (u, v) => { const s = v * 46, a = clamp((s - 17) / 6, 0, Q); return [Math.min(17, s) + 6 * Math.sin(a), 6 - 6 * Math.cos(a) + Math.max(0, s - 17 - 6 * Q), -84 + u * 130, [-1, 0, 0]]; }); const paper = k.add(pg, { x: END - 0.1, y: 0.06 }); paper.frustumCulled = false; const pen = new Geo(); C.chalk(pen, Array.from({ length: 40 }, (_, i): [number, number] => [END - 0.1 + 0.06 * Math.sin(i * 2.3), -84 + i * 3.3]), 0.07, '#2a1a5e', 0.09); for (const z of [-5.5, 6.7]) { C.chalk(pen, [[26, z], [28.8, z + 0.08]], 0.05, '#a99bd0', 0.09); C.chalk(pen, [[29.3, z + 0.05], [30.6, z - 0.03]], 0.035, '#c9bde6', 0.09); } C.chalk(pen, [[26.6, -2.5], [27.7, -2.5]], 0.045, '#b9acd8', 0.09); C.chalk(pen, [[29.1, -2.5], [29.7, -2.45]], 0.03, '#d3c9ec', 0.09); const sketch = k.add(pen); paper.visible = sketch.visible = false;

    // ---- pillows
    const pil: Pil[] = ([['#fff8ff', '#7fd8f0'], ['#fff1c4', '#ff9a4a'], ['#ffe0ef', '#ff6f9f']] as const).map(([a, c]) => { const q = new T.Group(), m = C.facePillow(a, c).mesh(INK.solid); q.add(m); q.visible = false; k.root.add(q); return { g: q, m, x: 99 }; });
    const rect = (q: Geo, x: number, col: string, dash: boolean) => { const P: [number, number][] = [[x - 1.02, -1.7], [x - 0.76, -2.05], [x + 0.76, -2.03], [x + 1.03, -1.7], [x + 1.04, 0.24], [x + 0.76, 0.58], [x - 0.76, 0.6], [x - 1.03, 0.24], [x - 1.02, -1.7]]; for (let i = 0; i < 8; i++) { const [a, c] = P[i], [e, f] = P[i + 1], n = dash ? Math.max(1, Math.round(Math.hypot(e - a, f - c) / 0.55)) : 1; for (let j = 0; j < n; j++) C.chalk(q, [[lerp(a, e, j / n), lerp(c, f, j / n)], [lerp(a, e, (j + (dash ? 0.6 : 1)) / n), lerp(c, f, (j + (dash ? 0.6 : 1)) / n)]], dash ? 0.075 : 0.055, col, 0.05); } return q; };
    const ghost = k.add(rect(new Geo(), 0, '#ffd45e', true)), ag = new Geo(); ag.set('#ffc93c', 244).lathe([[1e-4, 0], [0.52, 0.62], [0.24, 0.62], [0.22, 1.3], [1e-4, 1.32]], 14); const arrow = k.add(ag, { z: NEAR }); ghost.visible = arrow.visible = false;
    let hand: Pil | null = null; const give = (p: Pil) => { if (hand === p) return; hand = p; p.x = 99; p.g.visible = true; p.m.rotation.set(0, 0, 0); k.carry(p.g, [0, 0.72, -0.78], Math.PI); p.g.scale.setScalar(0.6); void k.grow(p.m, 0.5); k.fx('pop'); };
    const lay = (p: Pil, x: number) => { p.x = x; k.putDown(p.g, x, -0.75); p.g.visible = true; p.g.rotation.set(0, 0, 0); p.g.scale.setScalar(1); p.m.scale.set(1.1, 0.6, 1.08); k.add(rect(new Geo(), x, '#fffaf0', false)); };

    // ---- the state of the jam
    let beat = '', end = -24, goal = 0, busy = false, washed = -1, mode: 'walk' | 'side' | '' = '', look = 0, over = false, home = false, gone = false; const eye = V(-18, 2.6, 2.8), b0 = k.bed;
    const ensure = (x: number) => { while (end < x) { end += STEP; const i = slot(end); for (const c of [near[i], far[i]]) { c.x = end; c.g.visible = true; } const n = num(end); if (n > 0) (n === washed ? smears : marks).get(n)!.visible = true; } }; ensure(-8);
    const walkView = (cut = false) => { mode = 'walk'; const t = tall(); follow(9); k.shot(t ? { at: eye, yaw: -Q + 0.16, pitch: 0.17, dist: 10, speed: 3.6 } : { at: eye, yaw: -Q + 0.36, pitch: 0.12, dist: 11, speed: 3.6 }); if (cut) k.cam.cut(); };
    const sideView = () => { mode = 'side'; const t = tall(); eye.set(clamp(b0.x, -17, 17.5), t ? 1 : 2.4, t ? 1.2 : 0); k.shot(t ? { at: eye, yaw: -Q + 0.2, pitch: 0.7, dist: 12.5, speed: 3 } : { at: eye, yaw: 0.1, pitch: 0.27, dist: 18.5, speed: 3 }); };
    function follow(dt: number) { const t = tall(); if (mode === 'walk') eye.set(b0.x + (t ? 1.6 : 2.2), 2.6, t ? b0.z - 0.4 : b0.z - 1.2); else if (mode === 'side') eye.x += (clamp(busy ? look : b0.x + (t ? 1.5 : 0), -17, 17.5) - eye.x) * ease(3, dt); }
    const see = (x: number, y: number, z: number, yaw: number, pitch: number, dist: number, speed = 2.4) => { mode = ''; k.shot({ at: V(x, y, z), yaw, pitch, dist, speed }); };
    let opening = 0; const first = (i: number) => { opening = i; if (i === 0) { if (tall()) see(-23, 2.26, -2.1, -1.5, 0.087, 9); else see(-20.9, 2.16, 0.3, -1.326, 0.07, 12); k.cam.cut(); } else see(-18.6, 1.9, 2, -1.15, 0.17, 9.6); };

    async function drop() {
      const p = hand; if (!p || busy) return; const x = clamp(b0.x, -23, 23.2); if (x < end + 1.2) { k.fx('no'); void k.wobble(p.g); k.story.aside('pillow:early', true); return; }
      busy = true; k.hold(true); hand = null; const w = p.g.getWorldPosition(V()); k.putDown(p.g, w.x, w.z, w.y); p.g.rotation.set(0, 0, 0); look = x; k.fx('hop');
      await k.tween(0.55, (q) => { p.g.position.set(lerp(w.x, x, q), lerp(w.y, 0, q) + (k.calm ? 0.8 : 2.4) * 4 * q * (1 - q) * 0.6, lerp(w.z, -0.75, q)); p.g.rotation.x = k.calm ? 0 : -6.283 * q; p.g.scale.setScalar(0.6 + 0.4 * q); });
      p.g.rotation.x = 0; p.x = x; k.fx('thud', 0.35); k.puff(x, 0.2, 5, 0.15); k.add(rect(new Geo(), x, '#fffaf0', false)); void k.tween(0.4, (q) => p.m.scale.set(1 + 0.14 * Math.sin(q * 3.14), 1 - 0.38 * Math.sin(q * 3.14), 1 + 0.1 * Math.sin(q * 3.14)));
      await k.wait(0.55); const X = goal, hit = Math.abs(x - X) <= 1.8; look = Math.min(17, X + 2.5); await come(X); draw(marks.get(num(X)));
      if (hit) {
        const c = near[slot(X)], d = clamp((X - x) / 1.8, -1, 1); c.rest = 0.2; c.tilt = -0.07 + 0.06 * d; p.m.scale.set(1.1, 0.6, 1.08); k.puff(x, 0.5, 12, 0.5, ['#ffffff']); k.note('D4'); k.note('A4', { at: 0.08 }); shock(X, 1.7); const n = k.story.get('pillows') + 1; k.story.aside(n === 2 ? 'pillow:right:2' : 'pillow:right', true);
        await k.wait(n === 1 ? 1.3 : 2.5); goal = X + STEP; k.hold(false); busy = false; if (n === 1) give(pil[1]); k.story.count('pillows');
      } else {
        k.puff(X, 0.4, 9, 0.2, ['#cfc6ff']); shock(X, k.calm ? 1.5 : 4.2); k.story.aside(x < X ? 'pillow:early' : 'pillow:late', true); await k.wait(1.4); p.x = 99; const f = p.g.position.clone(); look = (X + b0.x) / 2; k.fx('hop');
        await k.tween(1.3, (q) => { p.g.position.set(lerp(f.x, b0.x, q), 0.75 * Math.abs(Math.sin(q * 12.566)) + 0.75 * q * q, lerp(f.z, b0.z - 1.1, q)); p.g.scale.setScalar(1 - 0.4 * q); }); give(p);
        const left = 2 - k.story.get('pillows'), room = beat === 'gap' ? X + STEP <= 20 : X + STEP * left <= 8; if (room) goal = X + STEP; else { gateTo = 1; const two = [near[slot(X)], far[slot(X)]]; await k.tween(1.5, (q) => { for (const c of two) c.x = X + (30 - X) * q * q; }); for (const c of two) c.g.visible = false; gateTo = 0; end = X - STEP; } k.hold(false); busy = false;
      }
    }
    /** two bells in the rain: the first of them leaves no mark */
    async function shower() {
      busy = true; const a = end + STEP, c = end + 2 * STEP; washed = num(a); look = a - 1; rain.visible = true; k.fx('whoosh'); await k.wait(1.1); await come(a, 1.5); shock(a, 1.5); draw(smears.get(washed)); await k.wait(0.2); await come(c, 1.5); shock(c, 1.5); await k.wait(0.4); rain.visible = false; draw(marks.get(num(c))); look = a + 1; await k.wait(1.2); goal = c + STEP; busy = false; give(pil[2]);
    }
    async function letGo() {
      if (over) return; over = true; k.hold(true); see(END - 2, 4.6, 2, -Q + 0.3, 0.05, tall() ? 17 : 19, 2.6); leanTo = 1.4; k.fx('creak'); await k.wait(0.7); paper.visible = sketch.visible = true; k.fx('whoosh');
      await k.tween(1.05, (q) => { fall = q * q; }); fall = 1; bare(); k.fx('thud'); for (const z of [-7, -1, 5, 10]) k.puff(END - 1.3, z, 4, 0.4, ['#ffd1e0']); shock(END, k.calm ? 1 : 3); await k.tween(0.4, (q) => heap.scale.set(1, 0.5 + 0.5 * q + 0.35 * Math.sin(q * 3.14), 1)); await k.wait(1); k.hold(false); k.story.flag('curtain-down');
    }
    const bare = () => { over = true; fall = 1; for (const c of cloth) c.m.visible = false; heap.visible = paper.visible = sketch.visible = true; tassels.visible = false; };
    /** the cat gets up, and the jam is over */
    async function goHome() {
      if (home) return; home = true; void (async () => { await k.tween(0.3, (q) => catA.scale.set(1, 1 + 0.18 * Math.sin(q * 3.14), 1)); catA.visible = false; catB.visible = true; k.fx('pop', 0.6); await k.tween(1.5, (q) => { const s = Math.sin(q * 3.14); catB.scale.set(1 + 0.08 * s, 1 - 0.2 * s, 1 + 0.32 * s); catB.rotation.x = 0.14 * s; }); purr = 0; const a = cat.position.clone(), y0 = cat.rotation.y; await k.tween(5, (q) => { cat.position.set(a.x - 11 * q, 0, a.z - 11 * q); cat.rotation.y = lerp(y0, -2.36, clamp(q * 5)); catB.position.y = 0.1 * Math.abs(Math.sin(q * 26)); }); cat.visible = false; })();
      await k.wait(2.2); const list = cars.filter((c) => c.g.visible).sort((a, c) => a.x + (a.z === FAR ? 1 : 0) - c.x - (c.z === FAR ? 1 : 0)); let i = 0; for (const c of list) { c.body.geometry = wakeG[c.v]; c.sq = -0.28; c.age = 0; k.note(['D4', 'F4', 'A4'][i++ % 3], { len: 0.9, loud: 0.7 }); void k.wait(0.45).then(() => { const x = c.x; c.rest = c.tilt = 0; for (const p of pil) if (Math.abs(p.x - x) < 2) void k.grow(p.m, 0.4, 0.75, 1); return k.tween(5.5, (q) => { c.x = x - 76 * q ** 2.1; }); }).then(() => { c.g.visible = false; }); await k.wait(0.24); }
    }
    ([-18, -9.6] as const).forEach((x, i) => { const t = k.tap("Don't honk", x, 3.8, 2, () => { const c = near[slot(x + 1)]; if (c.body.geometry !== sleepG[c.v]) return; c.body.geometry = wakeG[c.v]; c.jv = 2.6; k.fx('hop'); k.note(i ? 'F4' : 'D4', { len: 0.5 }); void k.wait(1.1).then(() => { c.body.geometry = sleepG[c.v]; c.sq = 0.15; c.age = 0; }); }); t.off = false; quiet.push(t); });

    // ---- letters that rise from the sleepers
    const zs = Array.from({ length: 6 }, (_, i) => { const m = zed(i % 3).mesh(INK.solid); m.visible = false; k.root.add(m); return { m, t: 1 + i * 0.17, c: null as Car | null }; });
    return {
      start: [-20, 4, Q],
      beat(id) {
        beat = id; for (const t of quiet) t.off = id !== 'curtain';
        if (id === 'curtain') walkView(); if (id === 'later') see(22.5, 5, 1.8, -Q + 0.3, 0.0, 17.5);
        if (id === 'pillows') { ensure(-4); goal = end + STEP; busy = true; k.hold(true); sideView(); look = -5; give(pil[0]); void k.wait(1.4).then(() => { if (b0.x > 12) b0.put(9, 4.2, -Q, k.world); return k.wait(1.3); }).then(() => { busy = false; k.hold(false); }); }
        if (id === 'gap') { const n = k.story.get('pillows'); if (n < 2) k.story.count('pillows', 2 - n); if (end < 4) { ensure(4); lay(pil[0], 0.3); lay(pil[1], 3.6); b0.put(4, 4.2, Q, k.world); } sideView(); void shower(); }
        if (id === 'pull') { if (end < 16) { washed = 6; ensure(16); lay(pil[0], 0.3); lay(pil[1], 3.6); lay(pil[2], 16.4); b0.put(15, 4.2, Q, k.world); } walkView(); }
        if (id === 'check' && !over) { bare(); washed = 6; ensure(16); lay(pil[0], 0.3); lay(pil[1], 3.6); lay(pil[2], 16.4); b0.put(22, 4.2, Q, k.world); }
      },
      line(_, i, id) {
        const t = tall(); if (id === '' && !gone) first(i);
        if (id === 'later') { if (i === 1 && end < -4) void come(-4, 2.2).then(() => { draw(marks.get(3)); shock(-4, 2); }); if (i === 2) { see(b0.x + 0.2, 1.7, b0.z - 0.4, 0.75, 0.2, t ? 7 : 8.5); give(pil[0]); } }
        if (id === 'check') { const p = pil[2].x < 90 ? pil[2] : pil[1]; if (i === 0) see(t ? 24 : 20, 3.2, 1.4, -Q + (t ? 0.2 : 0.4), 0.09, 17); if (i === 1) see(p.x + (t ? 0 : 0.8), 0.6, -0.2, 0.3, 0.5, t ? 5.5 : 6.8); if (i === 2) { see(-20.5, 1.6, -2, -0.95, 0.17, 12); gone = true; void goHome(); } }
        else if (id === '' && gone) { later.head = 2.6; if (i === 0) see(END - 1.5, 1.9, 2.6, -Q + 0.34, 0.1, t ? 9 : 10); else see(b0.x - 2.5, 2.3, 1, -0.32, 0.07, 13); }
      },
      update(dt, t) {
        if (beat === '' && !gone && !k.cam.shot) first(opening); if (mode && Math.abs(b0.v) > 0.5 && !k.held) b0.z += (4.1 - b0.z) * ease(1.2, dt); follow(dt); hang(t); gate += (gateTo - gate) * ease(8, dt); lean += (leanTo - lean) * ease(6, dt);
        for (const c of cars) { if (!c.g.visible) continue; if (c.j > 0 || c.jv > 0) { c.jv -= 22 * dt; c.j += c.jv * dt; if (c.j <= 0) { c.j = 0; if (c.jv < -1) { c.sq = 0.14; c.age = 0; } c.jv = 0; } } c.age += dt; const s = c.sq * Math.cos(c.age * 16) * Math.exp(-c.age * 4.5) + 0.018 * Math.sin(t * 1.5 + c.n * 1.3); c.g.position.set(c.x, 0, c.z); c.body.position.y = c.y + c.j + c.rest; c.body.scale.set(1 + s * 0.45, 1 - s, 1 + s * 0.25); c.body.rotation.x = c.tilt; c.body.rotation.z = c.rolls && !k.calm ? 0.025 * Math.sin(t * 34) : 0; }
        if (purr) catA.scale.y = 1 + 0.035 * Math.sin(t * 1.7); ringing = Math.max(0, ringing - dt); bells.forEach((o, i) => { o.rotation.z = (k.calm ? 0.15 : 0.55) * Math.sin(t * 11 + i) * Math.min(1, ringing) + 0.03 * Math.sin(t + i); });
        for (const s of flock) { const a = s.a + t * 0.3, x = 6.6 * Math.cos(a), z = -13.4 + 3.2 * Math.sin(a), n = Math.sin(a) > 0 && Math.abs(x) < 1.9; s.o.position.set(s.cx + x, 0, z); s.o.rotation.y = Math.atan2(-6.6 * Math.sin(a), 3.2 * Math.cos(a)); s.m.position.y = n ? 1.35 * (1 - (x / 1.9) ** 2) : 0.09 * Math.abs(Math.sin(t * 5 + s.a * 3)) + Math.max(0, ringing - 1) * 0.6; s.m.rotation.x = n ? 0.3 * (x / 1.9) * -1 : 0; }
        sky.forEach((o, i) => { o.position.x += dt * (0.22 + i * 0.07); if (o.position.x > 40) o.position.x = -95; });
        if (rain.visible) { rain.position.set(eye.x, -((t * 25) % 16), 0); }
        const talks = later.talk; openEye += ((over ? 0.62 : talks > 0.05 ? 0.2 + 0.25 * talks : lean > 0.2 ? 0.42 : 0) - openEye) * ease(9, dt); lid.scale.y = 1 - openEye * 0.72; mouth.scale.set(0.6 + 0.4 * talks, Math.max(0.02, talks), 1); mouth.visible = talks > 0.06; const f = fall; later.body.position.set(-aside, -6.1 * f, (0.3 * Math.sin(t * 0.9 + 0.25)) * -0.5 * (1 - f) - lean * 0.3 * (1 - f)); smirk.position.set(0.1 + 4.1 * f, 4.75 + 2.4 * f, 0.5 + 0.3 * f); mouth.position.set(0.05 + 4.1 * f, 4.4 + 2.4 * f, 0.45 + 0.3 * f);
        const aim = !!hand && !busy && (beat === 'pillows' || beat === 'gap'); ghost.visible = arrow.visible = aim; if (aim) { const x = clamp(b0.x, -23, 23.2), free = x > end + 1.2; ghost.position.x = arrow.position.x = x; arrow.position.y = (free ? 1.6 : 2.7) + 0.22 * Math.sin(t * 5); arrow.rotation.y = t * 2; }
        if (!over && b0.x > 22.3 && b0.fx > 0.4) { if (beat === 'pull') void letGo(); else if (beat === 'pillows' || beat === 'gap') { leanTo = 0.8; k.story.aside('peek'); } } else if (!over) leanTo = 0;
        for (const z of zs) { z.t += dt * 0.42; if (z.t > 1) { const near2 = cars.filter((c) => c.g.visible && !c.rolls && Math.abs(c.x - eye.x) < 13); z.c = near2.length && !home ? near2[Math.floor(Math.random() * near2.length)] : null; z.t = 0; } z.m.visible = !!z.c; if (z.c) { z.m.position.set(z.c.x + 0.9 + 0.3 * Math.sin(z.t * 6), 1.9 + z.t * 2, z.c.z + 0.2); z.m.rotation.set(0, k.cam.yaw, 0.2 * Math.sin(z.t * 5)); z.m.scale.setScalar(Math.max(0.01, (0.6 + z.t * 1.2) * Math.min(1, (1 - z.t) * 5))); } }
      },
      action: () => (hand && !busy && (beat === 'pillows' || beat === 'gap') ? { label: 'Drop the pillow', act: () => void drop() } : null),
      async bot(id) { const over2 = async () => { while (beat === id) await k.wait(0.15); }; if (id === 'curtain') await Promise.race([k.walk(22, 4.1, 0.6), over2()]); else if (id === 'pillows' || id === 'gap') { while (busy || !hand) { await k.wait(0.2); if (beat !== id) return; } await k.walk(goal, 4.2, 0.35); await k.wait(0.3); if (beat === id) await drop(); } else if (id === 'pull') await Promise.race([k.walk(25.8, 4.2, 0.3), over2()]); },
      dispose() { for (const q of [...sleepG, ...wakeG, carS]) q.dispose(); },
    };
  },
});
