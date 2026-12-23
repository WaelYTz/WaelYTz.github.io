// The Slide That Learned to Talk: a quilt slide in the shape of a training curve, high above the clouds.
// Letters go into a crumb, words come out. The bed lies down and glides; this file moves it along the track:
// d is how far along it is (0 at the edge of the cloud), u how far sideways.
import * as T from 'three';
import { Geo, PAT, V, clamp, ease, lerp, rng, ss, wrap, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import * as W from '../../gfx/things';
import * as B from '../../gfx/props-b';
import { sound } from '../../core/audio';
import { stage } from '../kit';

const Z0 = -4, LEN = 206, CUT = 122, TOP = 30, WIDE = 4.7, HALT = CUT - 0.7, LAND = LEN + 6.5;
const bump = (d: number, at: number, h: number, w: number) => h * Math.exp(-(((d - at) / w) ** 2));
/** the loss curve: steep first, then boring, never quite smooth */
const fall = (d: number) => {
  if (d <= 0) return TOP; const e = Math.min(d, LEN + 2), q = e - 3.4 * (1 - Math.exp(-e / 3.4));
  return TOP * (0.64 * Math.exp(-q / 17) + 0.36 * Math.exp(-q / 72)) + 0.13 * Math.sin(e * 0.8) * ss(18, 34, e) * ss(LEN, LEN - 20, e) + bump(e, 72, 0.75, 1.8) + bump(e, 166, 0.75, 1.8);
};
const bend = (d: number) => (d <= 0 ? 0 : 6.5 * Math.sin(d / 31) * ss(4, 48, d));
const turn = (d: number) => bend(d + 0.5) - bend(d - 0.5), steep = (d: number) => Math.atan(fall(d - 0.5) - fall(d + 0.5));
const wall = (d: number, u: number) => 1.15 * ss(2.5, 5, Math.abs(u)) * ss(-2, 6, d) * ss(LEN + 1, LEN - 8, d);
const END = { x: bend(LEN), y: fall(LEN + 2), z: Z0 - LEN - 9 };
const COL = ['#ff9dc6', '#8fe6da', '#ffd45e', '#b9a2ff', '#ffb98a', '#9fd8ff'], NOTES = ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5'], SEAT: P3 = [0.32, 0.7, -0.98], EYE = Math.PI - 0.55;
type Phase = 'walk' | 'ride' | 'hang' | 'grow' | 'done';
interface Block { d: number; u: number; part: number; revealAt: number; m: T.Mesh; /** 0 waits, 2 flies to the crumb, 3 was missed, 4 eaten */ on: number; t: number; from: T.Vector3 }

export default stage({
  id: 'slide', tune: 'odd',
  palette: { sky: ['#ffdcbc', '#f8a6ca', '#7d65de', '#2b1d7e'], fog: ['#ffd0c6', '#bd9cee'], mist: [55, 0.0062, 0.82], shade: '#9184e4', ink: '#1b0e45', ground: ['#8d86f6', '#ff9ecb', '#7ed6dc', '#fff3fb', '#6a4fc4'], key: [-0.5, 0.66, 0.56], moon: [-0.58, 0.095, -0.8, 0.125] },
  build(k) {
    const me = { d: -12, u: 0, v: 0, uv: 0, y: TOP, gy: TOP, vy: 0, air: 0, rock: 0, lean: 0, skew: 0, on: false };
    let phase: Phase = 'walk', part = 1, auto = false, planted = false, grown = 0, first = true, total = 0, size = 0.46, watch = 0, chew = 0, creak = 0, near = true; const tall = innerWidth / innerHeight < 0.8;
    const H = (x: number, z: number) => {
      const d = Z0 - z, u = x - bend(d), own = me.on && Math.abs(d - me.d) < 3.4 && Math.abs(u - me.u) < 3 ? me.air + me.rock * (d - me.d) + me.lean * (u - me.u) : 0;
      if (d > -3 && d < LEN + 3 && Math.abs(u) < WIDE + 0.6) return fall(d) + wall(d, u) + own;
      if (d <= 0 && Math.hypot(x, z - 3) < 14) return TOP;
      return d > LEN - 4 && Math.hypot(x - END.x, z - END.z) < 14 ? END.y + own : -14;
    };
    const w = k.ground({ H, size: 264, cz: -102, edge: { x: 0, z: 3, r: 9.6 }, paths: [[[-2.5, 4], [2.5, 4]], [[END.x - 2.5, END.z], [END.x + 2.5, END.z]]], width: 9.5, floor: 'quilt', unit: 3.1 }); w.ground.visible = false; k.spot('edge', 0, Z0, 2.2);
    const put = (g: Geo, mat: T.Material = INK.solid) => { const m = g.mesh(mat); k.root.add(m); return m; };

    // ---- the slide itself: a strip of quilt, soft bolsters on both sides, a hem that hangs down, pencils that hold it up
    const zag = (u: number) => (Math.round(u * 18) % 2 ? 0.5 : -0.5);
    const strip = (a: number, b: number, n: number) => put(new Geo().set('#ffffff', 2, PAT.ground).grid(18, n, (u, v) => { let d = lerp(a, b, v); const q = (u - 0.5) * 2 * WIDE; if (Math.abs(d - CUT) < 1e-3) d += zag(u); return [bend(d) + q, fall(d) + wall(d, q), Z0 - d]; }), INK.ground);
    const SOFT = ['#ff9cc8', '#fff3fb', '#c3adff'];
    const sides = (g: Geo, a: number, b: number) => {
      const n = Math.max(1, Math.round((b - a) / 3.3));
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), j = (Math.round(p / 3.3) + 6) % 3, id = 10 + j + (s > 0 ? 4 : 0), at = (d: number): P3 => [bend(d) + s * (WIDE + 0.22), fall(d) + wall(d, WIDE) + 0.2, Z0 - d];
        g.set(SOFT[j], id).limb(at(p + 0.18), at(q - 0.18), 0.46, 0.46, 9);
        g.set(SOFT[(j + 1) % 3], id + 10).grid(5, 2, (u, v) => { const o = at(lerp(p, q, u)); return [o[0] + s * 0.1 * v, o[1] - 0.25 - v * (0.5 + 0.55 * Math.sin(u * 3.1416)), o[2]]; });
      }
    };
    const leg = (g: Geo, d: number, i: number) => { g.push().mv(bend(d), fall(d) - 0.4, Z0 - d); B.pole(g, fall(d) + 17, 0.6, COL[i % 6], 30 + (i % 3) * 3); g.pop(); g.set('#fff0dc', 40, PAT.wood).limb([bend(d) - WIDE, fall(d) - 0.6, Z0 - d], [bend(d) + WIDE, fall(d) - 0.6, Z0 - d], 0.17, 0.17, 7); };
    strip(-2, CUT, 128); const a = new Geo(); sides(a, -2, CUT - 0.3); [13, 30, 48, 68, 88, 108].forEach((d, i) => leg(a, d, i));
    const N = 13, dropTime = 0.5, parts = Array.from({ length: N }, (_, i) => { const p = lerp(CUT, LEN + 2.5, i / N), q = lerp(CUT, LEN + 2.5, (i + 1) / N), g = new Geo(); sides(g, i ? p : CUT + 0.3, q); const post = new Geo(); if (i % 3 === 1) leg(post, p, i + 2); return { end: q, m: [strip(p, q, 8), put(g)], post: i % 3 === 1 ? put(post) : null, t: i * 0.14, rung: false }; }); for (const s of parts) { for (const m of s.m) m.visible = false; if (s.post) s.post.visible = false; }
    // loose threads where it ends
    const th = new Geo();
    for (let i = 0; i < 9; i++) { const x = bend(CUT) + (i - 4) * 1.03, y = fall(CUT) + wall(CUT, (i - 4) * 1.03), z = Z0 - CUT - 0.1, l = 0.8 + ((i * 7) % 5) * 0.32; th.set(COL[i % 6], 60 + (i % 5)).tube([[x, y - 0.06, z + 0.6], [x + 0.06, y - 0.12, z - 0.45], [x - 0.12, y - l * 0.5, z - 0.6], [x + 0.16, y - l, z - 0.45], [x - 0.06, y - l * 1.35, z - 0.62]], 0.045, 5, 3); }

    const fringe = put(th);

    // ---- the clouds you start and land on
    const isle = (x0: number, y0: number, z0: number, s: number) => put(new Geo().set('#ffffff', 2, PAT.ground).grid(56, 12, (u, v) => { const q = u * 6.28318, r = 11.4 * (1 + 0.04 * Math.sin(q * 5 + s) + 0.03 * Math.sin(q * 8 + 2 * s)) * v; return [x0 + Math.cos(q) * r, y0 - 0.03 - 1.5 * ss(0.84, 1, v) ** 2, z0 + Math.sin(q) * r]; }), INK.ground);
    const fluff = (g: Geo, x0: number, y0: number, z0: number, seed: number, open: number) => {
      const r = rng(seed); for (let i = 0; i < 26; i++) { const q = (i / 26) * 6.28318 + r() * 0.15, b = 1.5 + r() * 1.1, low = Math.abs(wrap(q - open)) < 0.62; g.set(r() < 0.28 ? '#ffd9ec' : '#fff3fb', 52 + (i % 3)).push().mv(x0 + Math.cos(q) * 11.2, y0 - (low ? 2.7 : 0.75) - r() * 0.5, z0 + Math.sin(q) * 11.2).ball(b * 1.15, b * 0.85, b, 12).pop(); }
      for (let i = 0; i < 12; i++) { const q = i * 0.5236; g.set(i % 2 ? '#ead6ff' : '#ffe6f4', 56 + (i % 3)).push().mv(x0 + Math.cos(q) * 7, y0 - 3.4 - r() * 1.4, z0 + Math.sin(q) * 7).ball(3.7, 2.6, 3.5, 14).pop(); }
      for (let i = 0; i < 11; i++) { const q = r() * 6.28, d = 3 + r() * 5.4, x = x0 + Math.cos(q) * d, z = z0 + Math.sin(q) * d, P: P3[] = []; for (let j = 0; j <= 9; j++) { const f = j * 0.62, c = 0.09 + j * 0.045; P.push([x + Math.cos(f) * c * 1.5, y0 + 0.02, z + Math.sin(f) * c]); } if (Math.abs(x - x0) > 1.6) g.set('#dcc3f4', 59, PAT.glow).line(P, 0.035); }
    };
    isle(0, TOP, 3, 1); isle(END.x, END.y, END.z, 4); fluff(a, 0, TOP, 3, 11, -Math.PI / 2); const z = new Geo(); fluff(z, END.x, END.y, END.z, 12, Math.PI / 2);
    // stitches and arrows that lead to the edge
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) a.set('#ff9cc8', 48, PAT.glow).limb([s * (1.7 + i * 0.17), TOP + 0.01, 6.4 - i * 1.05], [s * (1.78 + i * 0.17), TOP + 0.01, 5.85 - i * 1.05], 0.07, 0.07, 5);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) a.set('#ff86b8', 49, PAT.glow).limb([s * 0.8, TOP + 0.01, 2.7 - i * 2], [0, TOP + 0.01, 1.95 - i * 2], 0.1, 0.1, 6);
    // bunting over the first metre
    for (const s of [-1, 1]) a.set('#fff0dc', 62, PAT.wood).limb([s * 5.7, TOP - 0.4, -3.2], [s * 5.7, TOP + 4.4, -3.2], 0.16, 0.12, 8); const rope = (u: number): P3 => [(u - 0.5) * 11.4, TOP + 4.3 - 1.1 * Math.sin(u * 3.1416), -3.2]; a.set('#ffffff', 63).tube(Array.from({ length: 9 }, (_, i) => rope(i / 8)), 0.035, 5, 2);
    for (let i = 0; i < 10; i++) { const p = rope((i + 0.5) / 10); a.set(COL[i % 6], 64 + (i % 6), PAT.sheet, 0.012).grid(3, 3, (u, v) => [p[0] + (u - 0.5) * 0.86 * (1 - v), p[1] - v * 0.95, p[2] + 0.02], true); }

    // ---- it is a graph: a pencil for "loss", a pencil for "hours"
    a.push().mv(-10, 40, 15); B.pole(a, 56, 1, '#8fe6da', 112); a.pop(); a.push().mv(-8.7, 34.6, 15.9).rot(0, 1, 0); k.signs.board(a, 'loss', 7, 150); a.pop();
    a.push().mv(-13, -5.5, -178).rot(-Math.PI / 2, 0, 0); B.pole(a, 196, 0.8, '#ff9cc8', 116); a.pop(); for (let i = 0; i < 11; i++) a.set('#fff0dc', 120).limb([-13, -5, 10 - i * 17], [-13, -2.9, 10 - i * 17], 0.24, 0.2, 7); a.push().mv(-11.4, -1.4, -50).rot(0, 1, 0); k.signs.board(a, 'hours', 8, 152); a.pop();
    ([['3 hours', 30, 1], ['6 hours', 61, -1], ['9 hours', 92, 1]] as [string, number, number][]).forEach(([s, d, q], i) => { a.push().mv(bend(d) + q * (WIDE + 0.5), fall(d) + wall(d, WIDE), Z0 - d).rot(0, q * -0.2, 0); k.signs.post(a, s, 3.1, 1.7, 154 + i * 4); a.pop(); });
    const sg = new Geo(); k.signs.post(sg, '12 HOURS.\nTIME IS UP.', 5, 2.1, 170); const sign = put(sg), signY = fall(CUT - 1.6) + 1; sign.position.set(bend(CUT - 1.6) - WIDE - 0.5, signY, Z0 - CUT + 1.6); sign.rotation.set(0, 0.5, 0, 'YXZ');
    put(a);

    // ---- an alarm clock on its own cloud, next to the place where the time is up
    const clock = new T.Group(), cg = new Geo(), base = new Geo(); W.clock(cg, '#ff9cc8', 200); base.push().mv(0, -0.1, 0).sc(0.36); B.puff(base, '#fff3fb', 210); base.pop(); const bell = cg.mesh(INK.solid); clock.add(bell, base.mesh(INK.solid)); clock.scale.setScalar(6); clock.position.set(bend(CUT) - 11.5, fall(CUT) - 0.6, Z0 - CUT - 12); clock.rotation.y = 0.55; k.root.add(clock);

    // ---- a sea of clouds far below, and a few on the way down
    const r = rng(5), sea = [new Geo(), new Geo(), new Geo()], HUE = ['#fff1fb', '#ffdcea', '#ead6ff', '#ffe9dc'];
    const float = (x: number, y: number, zz: number, s: number, i: number, nap = false) => { const g = sea[clamp(Math.floor((45 - zz) / 98), 0, 2)]; g.push().mv(x, y, zz).rot(0, (i % 7) * 0.12 - 0.36, 0).sc(s); B.puff(g, HUE[i % 4], 216 + (i % 9)); if (nap) W.sleepyFace(g, 0.34, 0.02, 0.93, 240, 2.6); g.pop(); };
    for (let i = 0; i < 58; i++) { const zz = 42 - r() * 292, x = (r() - 0.5) * 190, s = 2.6 + r() * 3.6; float(x, -10.5 + r() * 4 - s * 0.35 - (Math.abs(x - bend(Z0 - zz)) < 17 ? 4 : 0), zz, s, i); }
    [[24, 21, -16, 2.1], [-17, 17, -26, 2.4], [25, 9, -46, 2.2], [-19, 6, -58, 2], [27, 27, 10, 2.2], [-24, 25, -6, 2.6], [22, 5, -96, 2], [-22, 8, -100, 2.3], [24, 6, -168, 2.4], [-21, 6, -180, 2.2]].forEach(([x, y, zz, s], i) => float(x, y, zz, s, i + 3, true)); const seas = sea.map((g) => put(g));

    // ---- where it ends: a reading corner
    const nook = { x: END.x - 5.6, z: END.z + 3.4 }; W.put(z, nook.x, END.y, nook.z, (g) => { W.lamp(g, 180); }, 2.3); ['#ff86b8', '#8fe6da', '#ffd45e', '#b9a2ff'].forEach((c, i) => W.put(z, nook.x + 2.4 + (i % 2) * 0.2, END.y + i * 0.62, nook.z - 1.5, (g) => B.book(g, c, 184 + i * 3), 1.15, 0.3 + i * 0.5)); W.put(z, nook.x + 2.4, END.y + 2.5, nook.z - 1.5, (g) => W.mug(g, '#ff9dc6', 198), 1.1, 0.4);
    [[END.x + 6.4, END.z + 4.4, '#ffd1e6', 1.9, 0.3], [END.x + 7.4, END.z + 2, '#d9ccff', 1.7, 1.2], [END.x + 6.8, END.z + 3.5, '#fff6d0', 1.6, 2.2]].forEach(([x, q, c, s, y], i) => W.put(z, x as number, END.y + (i === 2 ? 1.05 : 0), q as number, (g) => W.pillow(g, c as string, 202 + i), s as number, y as number)); put(z);
    k.lamp(nook.x, nook.z, 3.4, 7.5, [1, 0.78, 0.55]); k.solid({ x: nook.x, z: nook.z, r: 0.8, h: 4 }); k.solid({ x: nook.x + 2.4, z: nook.z - 1.5, r: 1.4, h: 1 }); k.solid({ x: END.x + 7, z: END.z + 3.4, r: 1.9, h: 1 });

    // ---- the small voice: a crumb with two eyes. It grows with every letter
    const cr = new Geo(); cr.set('#ffd08c', 20).push().mv(0, 0.5, 0).ball(0.46, 0.43, 0.43, 18).pop(); for (const [x, y, q, s] of [[0.33, 0.72, 0.02, 0.17], [-0.35, 0.67, -0.05, 0.19], [0.05, 0.9, -0.08, 0.2], [-0.17, 0.87, 0.1, 0.13], [0.33, 0.28, 0.02, 0.16], [-0.31, 0.26, 0.04, 0.15], [0.1, 0.5, -0.36, 0.2]]) cr.push().mv(x, y, q).ball(s, s * 0.9, s, 10).pop();
    for (const [x, y, q, s] of [[0.27, 0.79, 0.28, 0.06], [-0.3, 0.42, 0.33, 0.05], [-0.06, 0.84, 0.36, 0.045], [0.36, 0.42, 0.26, 0.05]]) cr.set('#e39a55', 21).push().mv(x, y, q).ball(s, s * 0.8, 0.03, 8).pop(); for (const s of [-1, 1]) { cr.set('#e8a765', 22).push().mv(s * 0.17, 0.06, 0.08).ball(0.11, 0.07, 0.15, 9).pop(); cr.set('#ffb0b8', 23).push().mv(s * 0.27, 0.47, 0.34).ball(0.06, 0.04, 0.03, 8).pop(); }
    const eyes = new Geo(), shut = new Geo(), lips = new Geo(), smart = new Geo(); for (const s of [-1, 1]) { eyes.set(W.LINE, 24, PAT.glow).push().mv(s * 0.145, 0.59, 0.415).ball(0.056, 0.088, 0.035, 12).pop(); eyes.set('#ffffff', 25, PAT.glow).push().mv(s * 0.145 + 0.018, 0.625, 0.445).ball(0.02, 0.026, 0.012, 7).pop(); }
    shut.push().mv(0, 0, 0.445); W.sleepyFace(shut, 0.15, 0.6, 0, 24, 0.95); shut.pop(); lips.set('#7a2144', 26, PAT.glow).ball(0.075, 0.07, 0.03, 12); smart.push().mv(0, 0.6, 0.47).sc(0.78); B.glasses(smart, '#fffaf2', 27); smart.pop(); smart.push().mv(0, 0.2, 0.44).sc(0.27); B.bow(smart, '#ef3f60', 28); smart.pop();
    const look = new T.Group(), [face, eyesM, shutM, lipsM, smartM] = [cr, eyes, shut, lips, smart].map((g) => g.mesh(INK.solid)); look.add(face, eyesM, shutM, lipsM, smartM); shutM.visible = smartM.visible = false; lipsM.position.set(0, 0.42, 0.43);
    const voice = k.actor('voice', { look, head: 1.15, x: 1.5, z: -1.7, yaw: 0.1, s: size, shade: 0.3, hop: 0.25 }), glow = k.lamp(1.5, -1.7, 0.8, 2.4, [1, 0.86, 0.6]); const mouth = V(), front = k.lamp(END.x + 0.4, END.z - 1.9, 1.5, 6.5, [1, 0.93, 0.84]); front.on = 0;
    // while riding its words stand beside the bed, so that the next letters stay in view
    const lipsAt = voice.mouth.bind(voice); voice.mouth = (to = V()) => { lipsAt(to); if (phase === 'ride' && !tall) { to.addScaledVector(k.cam.right(), -1.9); to.y -= 0.35; } return to; };
    async function board() { glow.on = 0; const from = voice.g.position.clone(), to = V(); voice.held = true; if (voice.shade) voice.shade.rx = 0; k.fx('hop'); await k.tween(0.55, (q) => { to.set(...SEAT); k.bed.body.localToWorld(to); voice.g.position.lerpVectors(from, to, q); voice.g.position.y += 5 * q * (1 - q); voice.g.rotation.y = q * 6.28; }); k.carry(voice, SEAT, Math.PI); chew = 1; k.fx('pop', 0.6); }
    const seat = () => { glow.on = 0; k.carry(voice, SEAT, Math.PI); };

    // ---- wooden letters in lines that can be read on the way
    const shapes = new Map<string, T.BufferGeometry>(), blocks: Block[] = [];
    const shape = (c: string) => { let q = shapes.get(c); if (!q) { const i = shapes.size, g = new Geo(); g.set(COL[i % 6], 122 + (i % 6) * 2, PAT.wood).box(1.28, 1.28, 1.28, 0.2, 2); g.set('#fff6e6', 123 + (i % 6) * 2).push().mv(0, 0, 0.61).box(1, 1, 0.1, 0.05, 1).pop(); k.signs.letters(g, c, 3.9, 0.675); shapes.set(c, (q = g.build())); } return q; };
    const write = (text: string, d: number, lanes: number[], part: number, gap: number) => {
      text.split(' ').forEach((word, i) => {
        [...word].forEach((c, j) => {
          const u = clamp(lanes[i % lanes.length] + (j % 2 ? 0.25 : -0.25), -2.9, 2.9);
          const m = new T.Mesh(shape(c), INK.solid);
          m.position.set(bend(d) + u, fall(d) + 1.02, Z0 - d);
          m.rotation.set(-0.18 - steep(d) * 0.9, 0.1 * Math.sin(d * 3), 0.07 * Math.sin(d * 5), 'YXZ');
          // The repair clock stops when the bed starts moving. Reveal each
          // letter as its own piece of track lands, including the far end.
          const tile = part === 2 ? parts.find(s => d <= s.end) : undefined;
          const revealAt = tile ? tile.t + dropTime : 0;
          m.visible = part === 1;
          k.root.add(m);
          blocks.push({ d, u, part, revealAt, m, on: 0, t: 0, from: V() });
          d += 3.1;
        });
        d += gap;
      });
    };
    write('THE BED IS A BED IS A BED', 23, [0, -1.9, 1.7, 2.4, 0.2, -2.1, 0.2, 2], 1, 4.9); write('THE BED IS GOING DOWN', CUT + 11, [0, 1.9, -1.7, 1.1, -1.2], 2, 3.8);
    // three of them lie around on the first cloud
    ([['B', -4.6, 3.6], ['E', -6, 1.4], ['D', -3.9, 0.2]] as [string, number, number][]).forEach(([c, x, q], i) => { const g = new T.Group(), m = new T.Mesh(shape(c), INK.solid); m.position.y = 0.64; g.add(m); k.push(c, g, { x, z: q, r: 0.78, m: 0.6, yaw: 0.5 - i * 0.4 }); }); w.onBump = (b, v) => { b.vy = Math.min(4, v); k.fx('bump', 0.5); };

    // ---- the flag: first rolled up on the bed, later in the ground
    const roll = new Geo(); roll.set('#ffe3c2', 90, PAT.wood).limb([0, 0, -1.2], [0, 0, 1.5], 0.045, 0.045, 6); roll.set('#ff5d8f', 91).limb([0, 0, 0.35], [0, 0, 1.3], 0.13, 0.12, 9); roll.set('#fff2b0', 92).limb([0, 0, 0.8], [0, 0, 0.9], 0.15, 0.15, 9); const rolled = roll.mesh(INK.solid); k.carry(rolled, [0.98, 0.6, 0], 0);
    const pin = new Geo(), sheet = new Geo(); pin.set('#ffe3c2', 90, PAT.wood).limb([0, -0.6, 0], [0, 3.5, 0], 0.09, 0.07, 8); pin.set('#ffc93c', 93).push().mv(0, 3.62, 0).ball(0.17, 0.17, 0.17, 10).pop(); sheet.set('#ff5d8f', 91, PAT.sheet).grid(14, 6, (u, v) => [u * 2.7, -v * 1.7 - 0.12 * Math.sin(u * 3), 0.16 * Math.sin(u * 6 + v) * u], true); for (const s of [-1, 1]) sheet.set('#fff3e0', 94, PAT.glow).push().mv(1.35 + s * 0.3, -0.72, 0.13).ball(0.1, 0.16, 0.05, 10).pop(); sheet.line([[1.02, -1.08, 0.13], [1.2, -1.24, 0.15], [1.5, -1.24, 0.17], [1.68, -1.06, 0.17]], 0.05);
    const flag = new T.Group(), cloth = sheet.mesh(INK.solid); cloth.position.set(0.06, 3.4, 0); flag.add(pin.mesh(INK.solid), cloth); flag.position.set(bend(CUT - 1) - WIDE - 0.25, fall(CUT - 1) + 1.2, Z0 - CUT + 1); flag.visible = false; k.root.add(flag);
    const plant = () => { if (planted) return; planted = true; rolled.visible = false; flag.visible = true; k.fx('whoosh'); void k.drop(flag, 7, 0.42).then(() => { k.puff(flag.position.x, flag.position.z, 7, 1.2, ['#fff2b0', '#ff9dc6', '#8fe6da']); k.fx('bell'); void k.wobble(flag, 0.2, 0.9); void k.tween(0.7, (q) => { sign.rotation.x = -1.7 * q * q; sign.position.y = signY - 14 * q ** 3; }).then(() => { sign.visible = false; }); return k.wait(1.2); }).then(() => { sound.volume(1); k.story.flag('saved'); }); };

    // ---- books that fly along
    const birds = [0, 1, 2, 3, 4, 5].map((i) => { const g = new T.Group(), L = B.wing(-1, COL[(i * 2 + 1) % 6], 86).mesh(INK.solid), R = B.wing(1, COL[(i * 2 + 1) % 6], 88).mesh(INK.solid); g.add(L, R); g.scale.setScalar(0.9 + (i % 3) * 0.16); k.root.add(g); return { g, L, R }; }), home = V(0, TOP, 6);

    // ---- leaning: keys, a stick, a finger or the mouse
    const keys = new Set<string>(); let lane: number | null = null, finger = false, px = 0; const cv = k.gfx.canvas;
    const down = (e: KeyboardEvent) => { keys.add(e.code); }, up = (e: KeyboardEvent) => { keys.delete(e.code); }, blur = () => { keys.clear(); finger = false; };
    const point = (e: PointerEvent) => { if (e.type === 'pointerup' || e.type === 'pointercancel') { if (finger && e.pointerType !== 'mouse') lane = null; finger = false; return; } if (e.type === 'pointerdown') finger = e.target === cv && phase === 'ride'; if (finger) { px = e.clientX; aimAt(); } };
    const aimAt = () => { const c = k.gfx.cam, p = k.bed.body.position, s = p.clone().project(c), m = (2 * Math.tan((c.fov * Math.PI) / 360) * c.position.distanceTo(p)) / innerHeight; lane = clamp(me.u + (px - (s.x * 0.5 + 0.5) * innerWidth) * m * 1.15, -3.1, 3.1); };
    const events: [string, (e: never) => void][] = [['keydown', down], ['keyup', up], ['blur', blur], ['pointerdown', point], ['pointermove', point], ['pointerup', point], ['pointercancel', point]]; for (const [n, f] of events) addEventListener(n, f as EventListener, true);
    const steer = () => { const q = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0), s = navigator.getGamepads?.().find((g) => g?.connected)?.axes[0] ?? 0; return q || (Math.abs(s) > 0.2 ? s : 0); };

    // ---- riding
    const inner = k.bed as unknown as { h: number; hv: number; v0: number };
    /** puts the bed where the ride says it is; its springs keep what they were doing */
    function place(dt: number) {
      const { h, hv } = inner, spin = ss(LEN - 3, LAND - 0.3, me.d) * (Math.PI + 0.34), v = Math.min(5, me.v * 0.6);
      k.bed.put(bend(me.d) + me.u, Z0 - me.d, Math.atan2(turn(me.d) + clamp(me.uv * 0.06, -0.3, 0.3), -1) + me.skew + spin, k.world); if (Number.isFinite(h)) { inner.h = h; inner.hv = hv; } if (spin < 0.1) { k.bed.v = v; inner.v0 = v * Math.exp(-7 * dt); }
    }
    function take(b: Block) {
      b.on = 2; b.t = 0; b.from.copy(b.m.position); k.note(NOTES[total++ % 10], { len: 0.9 }); k.fx('pop', 0.5); k.puff(b.m.position.x, b.m.position.z, 3, 1.1, ['#fff2b0', '#ffffff']); inner.hv -= 0.5;
      const n = k.story.get('letters'); if (n < (part === 1 ? 9 : 19)) { k.story.count('letters'); k.story.aside(`letters:${n + 1}`); }
    }
    /** nobody has to be good at this: what is missing comes flying at the end */
    async function fill(goal: number) {
      const miss = goal - k.story.get('letters'), left = blocks.filter((b) => b.on === 3 && b.part === part).slice(-Math.min(9, Math.max(0, miss - 1))); left.forEach((b, i) => { b.on = 2; b.t = -i * 0.3; b.from.set(k.bed.x + (i % 2 ? 7 : -7), k.bed.y + 5 + (i % 3), k.bed.z + 3 - i); });
      await k.wait(miss > 1 ? 0.5 + left.length * 0.12 : 0.1); k.story.count('letters', Math.max(0, goal - k.story.get('letters')));
    }
    function ride(dt: number) {
      const stop = part === 1 ? HALT : LAND, left = stop - me.d, cruise = k.calm ? 5.5 : 9.3 + 3 * Math.sin(Math.max(0, steep(me.d))), want = Math.min(cruise, Math.sqrt(Math.max(0, left) * (part === 1 ? 26 : 10)) + 0.25); me.v += (want - me.v) * ease(want > me.v ? 1.5 : 12, dt); me.d = Math.min(stop, me.d + me.v * dt); me.skew *= Math.exp(-dt * 4);
      const q = steer(); if (q) lane = null; else if (finger) aimAt(); let aim = lane; if (auto) aim = blocks.find((b) => b.part === part && !b.on && b.d > me.d + 0.4)?.u ?? 0; if (me.d > LEN - 6) aim = 0;
      const uv = me.d > LEN - 6 || !q ? (aim == null ? 0 : clamp((aim - me.u) * 5, -7, 7)) : q * 6.8; me.uv += (uv - me.uv) * ease(9, dt); me.u += me.uv * dt; if (Math.abs(me.u) > 3.1) { me.u = 3.1 * Math.sign(me.u); if (Math.abs(me.uv) > 3) { k.fx('bump', 0.5); inner.hv -= 1.4; k.puff(k.bed.x + Math.sign(me.u) * 1.4, k.bed.z, 3, 0.4); } me.uv = 0; } me.lean += (-me.uv * 0.036 - me.lean) * ease(8, dt);
      const g = fall(me.d); if (k.calm) { me.y = g; me.air = 0; } else { const gv = (g - me.gy) / dt; me.vy -= 26 * dt; me.y += me.vy * dt; if (me.y <= g) { if (me.air > 0.1) { inner.hv -= 3; k.fx('thud', 0.5); k.puff(k.bed.x, k.bed.z, 5, 0.2); } me.y = g; me.vy = gv; } me.air = Math.min(1.2, me.y - g); } me.gy = g; me.rock = 0;
      for (const b of blocks) if (!b.on && b.part === part) { const s = b.d - me.d; if (b.m.visible && s < 1.8 && s > -1.3 && Math.abs(b.u - me.u) < 1.65) take(b); else if (s < -1.7) { b.on = 3; k.story.aside('letter:missed'); } }
      if (left < 0.3) { me.v = me.uv = me.lean = 0; if (part === 1) { phase = 'hang'; stopped(); void fill(10); } else { phase = 'done'; arrive(); void fill(20); } }
    }
    function chase() { const e = me.d + 3.2, q = ss(0, 24, me.d), s = steep(me.d - 1); k.shot({ at: V(bend(e) + me.u * 0.6, fall(e) + 1.55 + me.air * 0.4, Z0 - e), yaw: lerp(0.95, tall ? 0.1 : 0.2, q) - turn(me.d + 3) * 0.8, pitch: 0.235 + s * 0.85, dist: lerp(13, 11, q), speed: k.calm ? 3 : 5 }); }
    /** time is up: the clock rings, the music stops in the middle of a note */
    function stopped() { sound.volume(0); k.fx('bump'); inner.hv -= 2.5; for (let i = 0; i < 3; i++) void k.wait(i * 0.5).then(() => { k.fx('bell', 0.9); if (!k.calm) void k.wobble(bell, 0.2, 0.45); }); }
    function arrive() { me.on = false; k.bed.pose = 'stand'; w.edge = { x: END.x, z: END.z, r: 9.6 }; k.bed.v = 0; k.fx('thud'); k.puff(k.bed.x, k.bed.z, 10, 0.3); void k.walk(k.bed.x, k.bed.z, 9); }
    /** straight to a place on the track, when a dream is opened in the middle */
    function jump(d: number, p: number) { part = p; me.on = true; w.edge = { x: 0, z: -110, r: 1e4 }; me.d = d; me.u = me.v = me.uv = 0; me.y = me.gy = fall(d); k.bed.pose = 'lie'; seat(); place(0.016); for (const b of blocks) if (b.d < d) { b.on = 4; b.m.visible = false; } }
    const enough = (n: number) => k.story.count('letters', Math.max(0, n - k.story.get('letters')));
    const wide = () => k.shot(tall ? { at: V(0, 19, -18), yaw: 1, pitch: 0.1, dist: 105 } : { at: V(0, 17, -22), yaw: 1, pitch: 0.09, dist: 90 });

    return {
      start: [0, 8, Math.PI],
      line(_, i, beat) {
        // The overview looks up at the slide from below the platform.
        // Cut to Wael when he speaks so the next move stays above the cloud.
        if (beat === 'intro' && i === 1) {
          k.shot({ at: V(0, TOP + 1.5, 6.2), yaw: 0.4, pitch: 0.25, dist: 12.5 });
          k.cam.cut();
        }
      },
      beat(id) {
        if (id === 'top') {
          watch = 7;
          k.shot({ at: V(0.4, TOP + 1, 2), yaw: 0.34, pitch: 0.29, dist: 16, speed: 1.7 });
          // Fast clicks can advance both lines before the close-up paints.
          if (k.cam.dist > 30) k.cam.cut();
        }
        if (id === 'letters') { me.d = clamp(Z0 - k.bed.z, -4, 1); me.u = clamp(k.bed.x, -2.6, 2.6); me.v = 1.2; me.skew = wrap(k.bed.yaw - Math.PI); me.y = me.gy = fall(me.d); me.on = true; w.edge = { x: 0, z: -110, r: 1e4 }; k.bed.pose = 'lie'; part = 1; phase = 'ride'; k.fx('whoosh'); if (!voice.held) void board(); }
        if (id === 'cut') { if (phase !== 'hang') { jump(HALT, 1); stopped(); } phase = 'hang'; }
        if (id === 'again') { if (phase !== 'hang') jump(HALT, 1); enough(10); planted = true; rolled.visible = sign.visible = false; flag.visible = true; phase = 'grow'; grown = 0; sound.volume(1); }
        if (id === 'bottom') {
          if (phase !== 'done') { jump(LAND, 2); grown = 9; enough(20); phase = 'done'; arrive(); } const b = k.bed; k.shot({ at: V(b.x - (tall ? 0.82 : 0.35), b.y + 1.3, b.z - (tall ? 0.6 : 0.3)), yaw: EYE, pitch: 0.17, dist: 9.6, speed: 1.7 });
          const to = { x: b.x - 0.95, z: b.z - 2.3 }; size = 0.86; void k.tween(0.6, (q) => { front.on = q; }); void k.wait(0.4).then(() => { k.fx('hop'); k.putDown(voice, to.x, to.z); voice.yaw = EYE; voice.face(b.x + 5, b.z - 8); if (voice.shade) voice.shade.rx = voice.shade.rz = 0.5; voice.leap(3.4); return k.wait(0.8); }).then(() => { smartM.visible = true; k.fx('pop'); chew = 1; return k.grow(smartM, 0.4); });
        }
      },
      async pick(beat, i) { if (beat !== 'bottom') return; if (i === 1) { eyesM.visible = false; shutM.visible = true; k.note('D5', { len: 1.6 }); void k.wobble(voice, 0.16, 1); } else { voice.leap(3); k.fx('hop'); } await k.wait(0.35); },
      action: () => (phase === 'hang' && !planted && k.story.beat === 'cut' ? { label: 'Plant the flag', act: plant } : null),
      update(dt, t) {
        if (first) { first = false; if (!k.story.beat) { wide(); k.cam.cut(); } }
        if (watch > 0) { watch -= dt; if (watch <= 0 || Math.hypot(k.bed.x, k.bed.z - 8) > 0.8) { watch = 0; if (k.story.beat === 'top') k.shot(null); } }
        if (phase === 'ride') { ride(dt); if (me.on) place(dt); chase(); }
        else if (phase === 'hang') { me.rock = k.calm ? 0.05 : 0.1 + 0.11 * Math.sin(t * 1.7); if (!k.calm && Math.floor((t * 1.7) / 3.1416) !== creak) { creak = Math.floor((t * 1.7) / 3.1416); k.fx('creak', 0.5); } place(dt); k.shot({ at: tall ? V(k.bed.x - 1.05, k.bed.y + 1, k.bed.z + 1.35) : V(k.bed.x + 0.2, k.bed.y + 1, k.bed.z - 2.4), yaw: 0.92, pitch: 0.22, dist: tall ? 15.5 : 16, speed: 2 }); }
        else if (phase === 'grow') {
          grown += dt; me.rock *= Math.exp(-dt * 3); place(dt); k.shot({ at: V(k.bed.x - (tall ? 2.6 : 0.5), k.bed.y + 1.6, k.bed.z - 5.5), yaw: tall ? 0.15 : 0.5, pitch: 0.25, dist: 19, speed: 2.4 }); if (grown > N * 0.14 + 0.8) { part = 2; phase = 'ride'; k.fx('whoosh'); }
        }
        for (const s of parts) { const q = clamp((grown - s.t) / dropTime), on = q > 0; if (on && !s.rung) { s.rung = true; if (phase === 'grow') { k.note(NOTES[Math.round(s.t / 0.14) % 10], { len: 0.5, loud: 0.8 }); k.fx('paper', 0.6); } } const y = on ? 8 * (1 - q) ** 2 - 0.5 * Math.sin(q * 3.1416) * q : 0; for (const m of s.m) { m.visible = on; m.position.y = y; } if (s.post) { s.post.visible = on; s.post.position.y = -30 * (1 - q) ** 2; } }
        // letters wait, bob, and fly into the crumb
        voice.g.localToWorld(mouth.set(0, 0.5, 0.3)); near = !near;
        for (const b of blocks) {
          if (b.on === 0 || b.on === 3) { const s = b.d - (phase === 'walk' ? 0 : me.d); b.m.visible = s > -14 && s < 84 && grown >= b.revealAt && !(phase === 'done' && b.d > LEN - 30); b.m.position.y = fall(b.d) + 1.02 + (k.calm ? 0 : 0.1 * Math.sin(t * 2.2 + b.d)); }
          else if (b.on === 2) { b.t += dt * 2.6; const q = clamp(b.t), e = q * q * (3 - 2 * q); b.m.visible = b.t > 0; b.m.position.lerpVectors(b.from, mouth, e); b.m.position.y += 5.5 * q * (1 - q); b.m.rotation.x += dt * 7; b.m.scale.setScalar(Math.max(0.05, 1 - e * 0.85)); if (b.t >= 1) { b.on = 4; b.m.visible = false; chew = 1; } }
        }
        // the crumb: grows, chews, talks
        const n = k.story.get('letters'), wantS = Math.max(size, 0.46 + 0.4 * Math.min(1, n / 20)); voice.g.scale.setScalar(voice.g.scale.x + (wantS - voice.g.scale.x) * ease(5, dt)); chew = Math.max(0, chew - dt * 2.4); const sq = 0.24 * Math.sin(chew * 9) * chew + 0.03 * Math.sin(t * 2.4); voice.body.scale.set(1 - sq * 0.6, 1 + sq, 1 - sq * 0.6);
        lipsM.scale.set(1 - voice.talk * 0.2, 0.28 + voice.talk * 1.1 + chew * 0.9, 1); eyesM.scale.y = Math.sin(t * 0.9) > 0.985 ? 0.12 : 1; eyesM.position.y = eyesM.scale.y < 1 ? 0.52 : 0; if (phase === 'done' && voice.held === false) voice.body.rotation.z = 0.04 * Math.sin(t * 1.6);
        // the world around it
        home.x += (k.bed.x - home.x) * ease(1.1, dt); home.y += (k.bed.y - home.y) * ease(1.4, dt); home.z += (k.bed.z - home.z) * ease(1.6, dt); const back = phase === 'done' ? -1 : 1;
        birds.forEach((b, i) => { const s = i % 2 ? 1 : -1, f = 0.45 * Math.sin(t * 5.5 + i * 1.9) + 0.18; b.L.rotation.z = -f; b.R.rotation.z = f; b.g.position.set(home.x + s * (9.5 + i * 1.7 + 2.5 * Math.sin(t * 0.33 + i)), home.y + 2.6 + (i % 3) * 1.5 + 0.7 * Math.sin(t * 0.8 + i * 2) + f * 0.4, home.z - back * (13 + i * 5 + 3 * Math.sin(t * 0.27 + i * 1.7))); b.g.rotation.set(0.12, 0.25 * Math.cos(t * 0.33 + i) * -s, 0.2 * Math.sin(t * 0.33 + i), 'YXZ'); });
        fringe.visible = grown < 0.15; clock.position.y = fall(CUT) - 0.6 + 0.35 * Math.sin(t * 0.7); cloth.rotation.y = 0.42 + 0.22 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 5.1); if (!k.calm) seas.forEach((m, i) => { m.position.x = 2.5 * Math.sin(t * 0.05 + i); m.position.y = 0.4 * Math.sin(t * 0.22 + i * 2); });
      },
      async bot(beat) {
        if (beat === 'letters' || beat === 'again') { auto = true; while (k.story.beat === beat) await k.wait(0.2); auto = false; }
        if (beat === 'cut') { await k.wait(1.4); plant(); while (k.story.beat === beat) await k.wait(0.2); }
      },
      dispose() { for (const [n, f] of events) removeEventListener(n, f as EventListener, true); sound.volume(1); },
    };
  },
});
