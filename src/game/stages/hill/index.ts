// The Quiet Hill: a fire, a crown on a cushion, and seven stars for whoever stands still. Also the example to copy a new stage from.
import { sound } from '../../core/audio';
import { Geo, PAT, V } from '../../gfx/geo';
import * as W from '../../gfx/things';
import { crown } from '../../core/bedparts';
import { pig } from '../../core/wael';
import { curve, hill, scatter } from '../../core/world';
import { stage } from '../kit';

const TOP = { x: 0, z: -16 }, H = (x: number, z: number) => hill(x, z, TOP.x, TOP.z, 5, 11) + 0.35 * Math.sin(x * 0.16) * Math.cos(z * 0.13) + Math.max(0, Math.hypot(x, z + 12) - 30) * 0.3;
const WAY: [number, number][] = [[0, 9], [-4.5, 2.5], [-3.6, -4], [1.6, -8], [0, -13]];
const STARS: [number, number][] = [[-7, 0], [-7.6, 5], [-3.6, 2.6], [0, 6.4], [3.6, 2.6], [7.6, 5], [7, 0]], NOTES = ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'D4'];

export default stage({
  id: 'hill', tune: 'calm',
  palette: { sky: ['#f0a0c4', '#8a5fd0', '#33278c', '#120a40'], fog: ['#c88ad6', '#6a4fc4'], mist: [22, 0.017, 0.88], shade: '#7a66cf', ink: '#160a3c', ground: ['#6f5fd6', '#5f78e0', '#8a64d8', '#f2cbec', '#43339c'], key: [-0.42, 0.72, 0.62], moon: [0.3, 0.13, -0.95, 0.09] },
  build(k) {
    sound.volume(0);
    // 1. the ground comes first: height, edge, drawn shadows under things that never move
    const fire = { x: 2.3, z: -17.2 }, cushion = { x: -1.2, z: -18.2 };
    k.ground({ H, size: 96, cz: -10, edge: { x: 0, z: -12, r: 27 }, darks: [{ ...fire, r: 1.1 }, { ...cushion, r: 1 }] });
    k.spot('top', 0, -13.4, 2.6);

    // 2. things that stand there
    const way = curve(WAY).getSpacedPoints(80), toWay = (x: number, z: number) => Math.min(...way.map((p) => Math.hypot(p.x - x, p.z - z)));
    k.many(W.flower(), [...way.filter((_, i) => i % 3 === 0).flatMap((p, i) => [-1.35, 1.35].map((s) => ({ x: p.x + s + 0.3 * Math.sin(i * 5), z: p.z + 0.3 * Math.cos(i * 3), s: 1.5 + 0.4 * Math.sin(i * 2.3), r: i, col: '#ffffff' }))), ...scatter(170, 4, { x: 0, z: -12, r: 24 }, (x, z) => toWay(x, z) > 2 && Math.hypot(x - fire.x, z - fire.z) > 2).map(([x, z, a, , c]) => ({ x, z, s: 0.9 + a * 0.7, r: c * 6, col: '#ffffff' }))]);
    k.many(W.tuft(), scatter(420, 5, { x: 0, z: -12, r: 28 }, (x, z) => toWay(x, z) > 1.2 && Math.hypot(x - fire.x, z - fire.z) > 1.8).map(([x, z, a, b, c]) => ({ x, z, s: 0.8 + b * 0.8, r: c * 6, col: W.TUFT_COLOURS[a < 0.6 ? 0 : 1] })), { far: 40 });
    k.many(W.tree(0), scatter(17, 9, { x: 0, z: -12, r: 34 }, (x, z) => Math.hypot(x, z + 12) > 17 && toWay(x, z) > 6 && !(z < -24 && Math.abs(x) < 16)).map(([x, z, a, b, c]) => { const s = 0.9 + b * 0.8; k.solid({ x, z, r: 0.5 * s, soft: true }); return { x, z, s, r: c * 6, col: W.TREE_COLOURS[Math.floor(a * 5)] }; }), { ducks: true });
    const camp = new Geo(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; camp.set(i % 2 ? '#8f7bf0' : '#a994ff', 10 + i).push().mv(Math.cos(a) * 0.85, 0.08, Math.sin(a) * 0.85).ball(0.24, 0.17, 0.2, 9).pop(); } for (let i = 0; i < 4; i++) { const a = i * 0.8; camp.set('#8a5a4a', 22 + i, PAT.wood).limb([Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62], [-Math.cos(a) * 0.62, 0.26, -Math.sin(a) * 0.62], 0.1, 0.09, 7); }
    k.add(camp, { ...fire, solid: 1.05 });
    const flames = [['#ff8a3c', 0.42, 1.25], ['#ffc93c', 0.3, 0.92], ['#fff2b0', 0.17, 0.58]].map(([c, w, h], i) => { const g = new Geo(); g.set(c as string, 30 + i, PAT.glow).lathe([[1e-4, 0], [(w as number) * 0.8, 0.06], [w as number, (h as number) * 0.3], [(w as number) * 0.55, (h as number) * 0.66], [1e-4, h as number]], 12); return k.add(g, { ...fire, y: 0.22 }); }), light = k.lamp(fire.x, fire.z, 1.1, 7.5, [1, 0.66, 0.4]);
    const seat = new Geo(); seat.set('#8f6bea', 40).push().mv(0, 0.24, 0).box(1.35, 0.42, 1.1, 0.2, 3, 0.08).pop(); for (const a of [-1, 1]) for (const b of [-1, 1]) seat.set('#ffc93c', 41).push().mv(a * 0.66, 0.2, b * 0.52).ball(0.09, 0.09, 0.09, 8).pop(); seat.push().mv(0, 0.47, 0); crown(seat, 1.55); seat.pop(); k.add(seat, { ...cushion, yaw: 0.2, solid: 0.7 });
    k.notice('crown', cushion.x, cushion.z, 0.6, 0.8); k.notice('flowers', -4.2, 1, 0.4, 1, 3.4);

    // 3. the seven stars, still hidden, and the thread between them
    const at = STARS.map(([x, y]) => V(x * 0.95 - 3.4, 15.5 + y * 1.05, -46)), stars = at.map((p, i) => { const g = new Geo(); g.set(i % 2 ? '#fff6d0' : '#ffe58a', 100 + i, PAT.glow).star(1.05); const o = k.add(g); o.position.copy(p); o.visible = false; return o; });
    const line = new Geo(); at.forEach((p, i) => line.set('#fff2c4', 110, PAT.glow).limb(p.toArray(), at[(i + 1) % 7].toArray(), 0.07, 0.07, 5)); const thread = k.add(line); thread.position.set(0, 0, 0); thread.visible = false;

    // 4. the pig, which climbs down later
    const look = new Geo(); look.push().mv(0, 0.44, 0.02); pig(look, false); look.pop(); look.set('#ffb0cb', 45).push().mv(0, 0.19, -0.02).ball(0.2, 0.2, 0.18, 14).pop(); for (const s of [-1, 1]) look.set('#ff9dbf', 46).push().mv(s * 0.12, 0.06, 0.15).ball(0.07, 0.06, 0.1, 9).pop();
    const own = new Geo(); crown(own, 0.95); const its = k.add(own, { x: cushion.x + 1.15, z: cushion.z + 0.5 }); its.visible = false;
    let beat = '', sat = false, quiet = 0, n = 0, seen = false; const view = { at: V(-1, 10.2, -24), yaw: 0.03, pitch: -0.07, dist: 26, speed: 0.9 };
    async function climbDown() {
      if (sat || k.actors.pig) return; const b = k.bed, a = k.actor('pig', { look, head: 0.7, x: b.x + b.fz * 1.2, z: b.z - b.fx * 1.2, yaw: b.yaw, s: 1.15, shade: 0.34, hop: 0.3 }); b.pig.g.visible = false; k.fx('hop'); a.leap(3);
      await k.wait(0.6); await a.go(cushion.x + 1.5, cushion.z + 1.5, 2); its.visible = true; void k.grow(its, 0.4); k.fx('pop', 0.5); await a.go(cushion.x + 0.35, cushion.z + 1.35, 1.6); a.face(fire.x, fire.z); sat = true;
    }
    return {
      start: [0, 8, Math.PI],
      beat(id) { beat = id; if (id === 'still' || id === 'crown') k.shot(view); if (id === 'crown') { sat = true; for (const s of stars) s.visible = true; thread.visible = true; if (!k.actors.pig) void climbDown(); } },
      line(_, i, id) { if (id === 'still' && i === 1) void climbDown(); },
      update(dt, t) {
        flames.forEach((f, i) => { f.scale.set(1 + 0.08 * Math.sin(t * 9 + i), 1 + 0.16 * Math.sin(t * 7.3 + i * 2) + 0.08 * Math.sin(t * 13), 1); f.rotation.y = t * 0.6 * (i + 1); }); light.on = 0.94 + 0.05 * Math.sin(t * 8) + 0.03 * Math.sin(t * 13.7);
        stars.forEach((s, i) => { s.rotation.z = 0.12 * Math.sin(t * 0.8 + i); });
        if (beat !== 'still') return; const still = Math.abs(k.bed.v) < 0.12; quiet = still ? quiet + dt : 0; if (!still && seen) { k.shot(null); seen = false; } if (quiet > 0.8 && !seen) { k.shot(view); seen = true; }
        if (sat && n < 7 && quiet > 2) { quiet = 0; const s = stars[n]; s.visible = true; void k.grow(s, 0.7); k.note(NOTES[n], { len: 2 }); n++; if (n === 7) void k.wait(1.2).then(() => { thread.visible = true; k.note('D4', { len: 3 }); k.note('A4', { len: 3 }); return k.wait(1.6); }).then(() => k.story.count('stars', 7)); }
      },
      // this beat asks for nothing, so there is nothing for the robot to do either
      bot() {},
    };
  },
});
