// The first minute: Wael's room at night. Four presses, four legs, one door.
import * as T from 'three';
import { Geo, PAT, V, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import * as W from '../../gfx/things';
import { crown } from '../../core/bedparts';
import { stage } from '../kit';
import { note as noteShape } from '../../gfx/props-b';
import { sound } from '../../core/audio';
import { bedtime } from './bedtime';

export default stage({
  id: 'opening', tune: 'calm',
  palette: { sky: ['#7a5fd0', '#5a45b8', '#33268a', '#1a1054'], fog: ['#7a5fd0', '#5a45b8'], mist: [60, 0.01, 0.5], shade: '#7f68d4', ink: '#1b0e45', ground: ['#a07fe0', '#9576dc', '#ab8be6', '#ffc6dd', '#4d37a4'], key: [-0.3, 0.8, 0.55] },
  build(k) {
    const w = 15, d = 11;
    k.ground({ floor: 'planks', unit: 0.95, w, d, size: 17, paths: [[[-1.5, 0.3], [1.5, 0.3]]], width: 2.7, darks: [{ x: 5.9, z: -2, r: 0.9, rz: 1.7 }, { x: 4.3, z: -1.7, r: 0.5 }, { x: 4.6, z: 4.2, r: 0.7 }, { x: -5.6, z: -4.3, r: 1.1, rz: 0.6 }] });
    const room = k.room({ w, d, h: 4.9, col: '#8470e6', pat: PAT.check, trim: '#fff0dc', holes: { back: [{ x: 1.7, y: 1.75, w: 3.3, h: 2.35 }], left: [{ x: 0, y: 0, w: 2.5, h: 3.75 }] } });

    // the window, with a moon that sleeps too
    const win = new Geo(); win.set('#241668', 60, PAT.glow).push().mv(1.7, 2.9, -0.7).box(6, 4.4, 0.05, 0.02, 1).pop(); win.set('#fff0b8', 61, PAT.glow).push().mv(2.25, 3.05, -0.62).ball(0.72, 0.72, 0.06, 24).pop(); win.push().mv(2.25, 3.08, -0.54); W.sleepyFace(win, 0.25, 0.05, 0, 62, 1.7); win.pop();
    for (const [x, y, s] of [[0.55, 3.75, 0.13], [1.15, 2.4, 0.09], [0.4, 2.75, 0.07], [3.1, 3.85, 0.09], [1.45, 3.6, 0.06], [3.05, 2.15, 0.08]]) win.set('#fff6d0', 64, PAT.glow).push().mv(x, y, -0.6).star(s).pop();
    win.set('#fff0dc', 66, PAT.wood); for (const s of [-1, 1]) win.push().mv(1.7 + s * 1.7, 2.92, 0.02).box(0.2, 2.6, 0.26, 0.05, 2).pop(); win.push().mv(1.7, 4.14, 0.02).box(3.6, 0.2, 0.26, 0.05, 2).pop(); win.push().mv(1.7, 1.7, 0.12).box(3.9, 0.18, 0.5, 0.06, 2).pop(); win.set('#fff0dc', 67, PAT.wood).push().mv(1.7, 2.92, 0).box(0.1, 2.4, 0.1, 0.03, 1).pop();
    win.set('#ef3f60', 68).limb([-0.55, 4.45, 0.2], [3.95, 4.45, 0.2], 0.05, 0.05, 6); for (const s of [-1, 1]) { win.push().mv(1.7 + s * 1.95, 4.42, 0.2); W.curtain(win, 0.95, 2.95, '#ff86b8', 70 + (s > 0 ? 3 : 0), { wave: 0.14, n: 10 }); win.pop(); }
    win.set('#6fd3a8', 76).push().mv(0.45, 1.95, 0.2); for (let i = 0; i < 7; i++) { const a = i * 0.9; win.leaf([[0, 0, 0], [Math.cos(a) * 0.12, 0.24, Math.sin(a) * 0.1], [Math.cos(a) * 0.3, 0.36 + 0.1 * Math.sin(i * 3), Math.sin(a) * 0.2]], 0.05, 0.02, 0.8, [0, 0, 0], 6, 6); } win.set('#ff9a5c', 77).mv(0, -0.17, 0).lathe([[1e-4, 0], [0.13, 0], [0.18, 0.24], [1e-4, 0.24]], 12).pop();
    room.back.add(win.mesh(INK.solid));

    // on the walls: what he hopes for, what he likes, what he has
    const pics = new Geo(); pics.push().mv(-3.1, 3.1, 0.1); k.signs.board(pics, 'DO NOT\nWAKE', 2.3, 80); pics.pop(); pics.set('#fff0dc', 84).push().mv(5.6, 3.0, 0.05).rot(0, 0, 0.05).box(1.5, 1.9, 0.06, 0.02, 1).pop(); pics.set('#5438b3', 85).push().mv(5.6, 3.06, 0.1).rot(0, 0, 0.05).box(1.3, 1.5, 0.03, 0.01, 1).pop(); pics.push().mv(5.6, 2.85, 0.14).rot(0.5, 0, 0.05); crown(pics, 1.9); pics.pop(); room.back.add(pics.mesh(INK.solid));
    const shelf = new Geo(); shelf.set('#fff0dc', 88, PAT.wood).push().mv(0.4, 2.75, 0.32).box(3.4, 0.14, 0.62, 0.04, 2).pop(); let bx = -1.1; ['#ef3f60', '#6fd3ff', '#ffc93c', '#8ff0c0', '#c9a0ff', '#ff86b8', '#5fb4ff'].forEach((c, i) => { const h = 0.62 + 0.16 * Math.sin(i * 2.4), t = 0.15 + 0.05 * Math.cos(i * 3); shelf.set(c, 90 + i).push().mv(bx + t / 2, 2.82 + h / 2, 0.32).rot(0, 0, i === 6 ? -0.2 : 0).box(t, h, 0.42, 0.03, 1).pop(); bx += t + 0.02; });
    shelf.set('#ffc93c', 99).push().mv(1.35, 2.82, 0.32).lathe([[1e-4, 0], [0.2, 0], [0.18, 0.08], [0.06, 0.14], [0.06, 0.26], [0.22, 0.4], [0.26, 0.68], [0.22, 0.68], [0.18, 0.44], [1e-4, 0.4]], 16); for (const s of [-1, 1]) shelf.tube([[s * 0.23, 0.6, 0], [s * 0.4, 0.56, 0], [s * 0.36, 0.36, 0], [s * 0.2, 0.42, 0]], 0.035, 6, 3); shelf.pop(); room.right.add(shelf.mesh(INK.solid));

    // the desk: three mugs, one leaderboard
    const desk = new Geo(); desk.set('#ffd9a8', 100, PAT.wood).push().mv(0, 1.1, 0).box(3.3, 0.14, 1.35, 0.05, 2).pop(); for (const a of [-1.5, 1.5]) for (const b of [-0.55, 0.55]) desk.set('#7a5cc4', 101).limb([a, 1.05, b], [a, 0, b], 0.07, 0.06, 6);
    desk.set('#3b3357', 102).push().mv(0, 1.2, -0.3).box(0.7, 0.07, 0.4, 0.03, 1).pop(); desk.limb([0, 1.2, -0.32], [0, 1.5, -0.32], 0.06, 0.06, 6); desk.set('#3b3357', 103).push().mv(0, 1.98, -0.3).rot(-0.06, 0, 0).box(1.95, 1.22, 0.12, 0.06, 2).pop(); desk.push().mv(0, 1.98, -0.225).rot(-0.06, 0, 0); desk.set('#bfe9ff', 104, PAT.glow).box(1.76, 1.02, 0.02, 0.01, 1); k.signs.letters(desk, 'LEADERBOARD\n1. BlackWater\n2. everybody else', 1.7, 0.03, 106); desk.pop();
    desk.set('#fff0dc', 107).push().mv(-0.05, 1.21, 0.3).box(1.1, 0.06, 0.36, 0.03, 2).pop(); desk.set('#fff0dc', 108).push().mv(0.82, 1.22, 0.3).ball(0.1, 0.06, 0.15, 10).pop();
    ([[-1.25, 0.25, '#ff9dc6'], [-1.35, -0.3, '#8ff0c0'], [1.32, -0.2, '#ffc93c']] as const).forEach(([x, z, c], i) => W.put(desk, x, 1.17, z, (g) => W.mug(g, c, 110 + i * 3, i > 0), 0.72, 0.6 + i));
    k.add(desk, { x: 6.45, z: -2, yaw: -Math.PI / 2, solid: 0.6, h: 1 }); for (const z of [-3.2, -0.8]) k.solid({ x: 6.5, z, r: 0.7, h: 1 }); const glow = k.lamp(5.7, -2, 1.9, 4.2, [0.62, 0.86, 1]);
    // Headphones hanging off the chair, with notes that follow actual playback.
    const phones=new Geo();
    phones.set('#412874',164).tube([[-.25,-.12,0],[-.26,.12,0],[0,.32,0],[.26,.12,0],[.25,-.12,0]],.05,8,6);
    for(const side of [-1,1]){
      phones.set('#b9a6ff',165).push().mv(.247*side,-.123,0).ball(.113,.16,.147,14).pop();
      phones.set('#ffdc5b',166).push().mv(.315*side,-.134,.073).rot(0,.92*side,0).star(.076).pop();
    }
    k.add(phones,{x:4.48,z:-1.97,y:1.74,yaw:-.62});
    const notes=['#ffdc74','#ffe7f0','#abe9ff'].map((col,i)=>
      k.add(noteShape(new Geo(),col,167+i,i===1),{x:4.47,z:-1.88,y:2,yaw:-.66,s:.3}));
    const chair = new Geo(); chair.set('#ef3f60', 120).push().mv(0, 0.78, 0).box(0.95, 0.2, 0.9, 0.09, 2, 0.03).pop(); chair.set('#ef3f60', 121).push().mv(0, 1.45, 0.42).rot(0.12, 0, 0).box(0.9, 0.95, 0.16, 0.08, 2, 0.04).pop(); chair.set('#3b3357', 122).limb([0, 0.7, 0], [0, 0.22, 0], 0.07, 0.07, 8); for (let i = 0; i < 5; i++) { const a = i * 1.257; chair.limb([0, 0.2, 0], [Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5], 0.05, 0.05, 6); } k.add(chair, { x: 4.4, z: -1.7, yaw: 1.9, solid: 0.55, h: 0.9 });
    // on the floor: a cable, a tower of books, a bag, a sock
    const mess = new Geo(); mess.set('#3b3357', 130).tube([[5.6, 0.04, -3.4], [4.4, 0.04, -4.1], [2.7, 0.04, -3.6], [1.9, 0.04, -4.6], [0.6, 0.04, -5.2]], 0.045, 6, 5); mess.push().mv(4.6, 0, 4.2); ['#8ff0c0', '#ffc93c', '#c9a0ff', '#ef3f60'].forEach((c, i) => mess.set(c, 132 + i).push().mv(0.05 * Math.sin(i * 9), 0.12 + i * 0.22, 0).rot(0, i * 0.7, 0).box(1.05 - i * 0.08, 0.2, 0.76, 0.03, 1).pop()); mess.pop(); mess.push().mv(4.6, 0.88, 4.2); W.mug(mess, '#6fd3ff', 138, false); mess.pop();
    mess.set('#5b6cf0', 142).push().mv(-5.6, 0.55, -4.4).rot(0.1, 0.3, 0).box(1.25, 1.15, 0.7, 0.3, 3, 0.1).pop(); mess.set('#ffc93c', 143).push().mv(-5.5, 0.42, -4).rot(0.1, 0.3, 0).box(0.8, 0.5, 0.2, 0.12, 2).pop(); mess.set('#6fd3ff', 145, PAT.stripes).tube([[-3.6, 0.1, 3.6], [-3.2, 0.12, 3.3], [-2.9, 0.1, 3.4], [-2.75, 0.1, 3.75]] as P3[], 0.14, 8, 4); k.add(mess); k.solid({ x: 4.6, z: 4.2, r: 0.65, h: 1.2 }); k.solid({ x: -5.6, z: -4.4, r: 0.7, h: 1 });

    // the door and the light behind it
    const fr = new Geo(); fr.set('#fff0dc', 150, PAT.wood); for (const s of [-1, 1]) fr.push().mv(s * 1.38, 1.95, 0.02).box(0.28, 3.9, 0.42, 0.06, 2).pop(); fr.push().mv(0, 3.92, 0.02).box(3.15, 0.32, 0.5, 0.07, 2).pop(); fr.set('#fff6d8', 151, PAT.glow).push().mv(0, 1.9, -0.55).box(2.7, 3.9, 0.04, 0.01, 1).pop(); fr.set('#fff0b8', 152, PAT.glow).push().mv(0, 0.03, 0.5).box(2.3, 0.03, 0.75, 0.01, 1).pop(); room.left.add(fr.mesh(INK.solid));
    const hinge = new T.Group(); hinge.position.set(1.24, 0, 0); const leaf = new Geo(); leaf.set('#ef3f60', 154, PAT.wood).push().mv(-1.22, 1.97, 0).box(2.42, 3.58, 0.16, 0.05, 2).pop(); for (const y of [1.05, 2.75]) leaf.set('#d62f52', 155, PAT.wood).push().mv(-1.22, y, 0.07).box(1.7, 1.25, 0.08, 0.05, 2).pop(); leaf.set('#ffc93c', 156).push().mv(-2.2, 1.85, 0.16).ball(0.12, 0.12, 0.1, 12).pop(); hinge.add(leaf.mesh(INK.solid)); room.left.add(hinge);
    k.spot('door', -5.6, 0, 1.5); const under = k.lamp(-7, 0, 0.3, 3.2, [1, 0.86, 0.6]);

    let n = 0, beat = '', still = 0, creaked = false; const b = k.bed, C: [number, number, number, number] = [0, 0, 0, 0], order = [2, 1, 3, 0]; b.pose = 'lie'; b.corners = C;
    const leg = () => { if (n > 3) return; const i = order[n++]; k.fx('creak'); k.fx('pop', 0.6); void k.tween(0.42, (q) => { C[i] = 1 - (1 - q) ** 3; }); k.story.count('legs'); k.note(['D4', 'F#4', 'A4', 'D5'][n - 1]); if (n === 4) { b.pose = 'stand'; void k.wait(0.6).then(() => { b.corners = null; b.bump(-1.4); }); } };
    return {
      start: [0.2, 0.2, Math.PI],
      bedtime: () => bedtime(k),
      beat(id) { beat = id; if (id === 'stand') k.shot({ at: V(0.3, 1.4, -0.6), yaw: 0.42, pitch: 0.34, dist: 10.6 }); else if (id === 'door') { b.pose = 'stand'; b.corners = null; k.shot(null); } },
      async before(id) { if (id !== 'outside') return; k.hold(true); k.fx('open'); k.shot({ at: V(-4.8, 1.6, 0), yaw: 1.05, pitch: 0.3, dist: 8.6, speed: 2.4 }); void k.walk(-6.4, 0, 0.3); await k.tween(1.1, (q) => { hinge.rotation.y = -1.9 * q * q * (3 - 2 * q); under.r = 3.2 + 6 * q; }); await k.become('hub', '#fff3da'); },
      update(dt, t) {
        const music=sound.musicTime;
        notes.forEach((n,i)=>{
          n.visible=sound.audible && !k.calm;
          if (!n.visible) return;
          const p=(music/3+i/3)%1;
          n.position.set(4.43-.56*p+.152*Math.sin(9*p),1.96+1.53*p,-1.85);
          n.rotation.z=.27*Math.sin(p*6.28);
          n.scale.setScalar(.31*Math.sin(p*Math.PI));
        });
        glow.on = 0.95 + 0.04 * Math.sin(t * 5.3); if (beat !== 'door') return; if (!creaked && Math.hypot(b.x - 3.2, b.z + 2.2) < 1.7) { creaked = true; k.fx('creak'); k.story.aside('creak'); } still = Math.abs(b.v) < 0.1 ? still + dt : 0; if (still > 15) k.story.aside('idle'); },
      action: () => (beat === 'stand' && n < 4 ? { label: ['First leg', 'Second leg', 'Third leg', 'Last leg'][n], act: leg } : null),
      async bot(id) { if (id === 'stand') while (n < 4) { leg(); await k.wait(0.6); } },
    };
  },
});
