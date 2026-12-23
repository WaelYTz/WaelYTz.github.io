// The last joke: a real street, a real morning, and a bed in the middle of it.
import { Geo, PAT, V } from '../../gfx/geo';
import * as W from '../../gfx/things';
import * as P from '../../gfx/props-town';
import { scatter } from '../../core/world';
import { ORDER } from '../../dreams';
import { SAVE } from '../../core/save';
import { stage } from '../kit';

export default stage({
  id: 'morning', tune: 'calm',
  palette: { sky: ['#fff0c9', '#d9ecf7', '#9fd0f0', '#74b4e6'], fog: ['#fdeccf', '#cfe6f3'], mist: [30, 0.012, 0.8], shade: '#8e96cf', ink: '#231645', ground: ['#9bd48c', '#8ac98f', '#b0dc92', '#c3bdd0', '#8f88ab'], key: [-0.5, 0.7, 0.5], stars: 0 },
  build(k) {
    k.ground({ size: 90, cz: -4, edge: { x: 0, z: 0.4, r: 30, w: 60, d: 6.6 }, paths: [[[-44, 0.4], [-15, 0.4], [15, 0.4], [44, 0.4]]], width: 3.3, darks: [{ x: -9.5, z: -10, r: 3.2 }, { x: 0, z: -10.4, r: 3.2 }, { x: 9.5, z: -10, r: 3.2 }, { x: 5.4, z: -4.6, r: 0.6 }, { x: -5.4, z: -4.4, r: 0.4 }] });
    const g = new Geo();
    for (const z of [-3.75, 4.55]) for (let i = -12; i < 12; i++) g.set('#efe7e0', 20 + ((i + 12) % 2) + (z > 0 ? 4 : 0)).push().mv(i * 3 + 1.5, 0.08, z).box(2.95, 0.2, 1.55, 0.06, 1).pop();
    for (let i = -8; i < 8; i++) if (Math.abs(i + 0.5) > 1) g.set('#fffaf2', 30).push().mv(i * 3.4 + 1.7, 0.03, 0.4).box(1.5, 0.03, 0.2, 0.01, 1).pop(); for (let i = 0; i < 7; i++) g.set('#fffaf2', 31).push().mv(11.5, 0.03, -2.3 + i * 0.9).box(2.6, 0.03, 0.46, 0.01, 1).pop();
    W.put(g, -9.5, 0, -10, (q) => P.house(q, '#ffe0bd', '#e2675a', 40, { door: '#3f8f86' }), 1.06, 0.05); W.put(g, 0, 0, -10.6, (q) => P.house(q, '#cfe4ff', '#6d74c8', 52, { h: 5.3, door: '#ef5a6f' }), 1.06, -0.02); W.put(g, 9.5, 0, -10, (q) => P.house(q, '#ffd3dc', '#c9804a', 64, { h: 4.2, w: 5.6, door: '#5b6cc0' }), 1.06, -0.06);
    for (const [x, c] of [[-24, '#fff0c8'], [-17, '#e4d6ff'], [18.5, '#d6f3dc'], [26, '#ffe0bd']] as const) W.put(g, x, 0, -12.5, (q) => P.house(q, c, '#a86a7a', 76, { h: 4.8 }), 1, x * 0.01);
    for (const x of [-4.8, 4.8, 14.6, -14.6]) for (let i = 0; i < 4; i++) g.set('#6fbf7d', 90 + (i % 2)).push().mv(x + (i - 1.5) * 0.9, 0.62, -7.2).ball(0.68, 0.66, 0.6, 12).pop();
    W.put(g, -5.4, 0.18, -4.1, (q) => P.streetLamp(q, 100), 1, 0.2); W.put(g, -19, 0.18, -4.1, (q) => P.streetLamp(q, 100)); W.put(g, 17, 0.18, -4.1, (q) => P.streetLamp(q, 100)); W.put(g, 5.4, 0.18, -4.2, (q) => P.letterbox(q, 106), 1.05, -0.2); W.put(g, -10.5, 0, -2.2, (q) => P.car(q, '#ffc85a', 112), 0.98, Math.PI / 2 + 0.03); k.solid({ x: -10.5, z: -2.2, r: 1.5, h: 1.8 });
    g.set('#fff3b8', 128, PAT.glow).push().mv(-21, 15, -62).ball(4.6, 4.6, 2, 30).pop(); for (const [x, y, z, s] of [[-6, 17, -56, 2.6], [14, 20, -60, 3.2], [33, 15, -55, 2.4], [-38, 20, -58, 3]]) W.put(g, x, y, z, (q) => W.cloud(q, 130, '#ffffff'), s); for (const [x, z, r] of [[-26, -34, 13], [2, -40, 17], [30, -36, 14], [54, -30, 13], [-52, -28, 14]]) g.set('#a4d9a0', 134).push().mv(x, -2, z).ball(r, r * 0.55, r * 0.7, 22).pop(); k.add(g);
    k.many(W.tree(0), [[-14, -8.6], [4.9, -9.4], [14.8, -9], [-21, -8], [-4.6, -13.5], [22.5, -8.6], [-30, -15], [32, -15], [-8, 8.2], [9.5, 8.6], [20, 8], [-20, 8.6]].map(([x, z], i) => ({ x, z, s: 1.05 + 0.25 * Math.sin(i * 2), r: i, col: ['#86d08a', '#a6dc8c', '#ffc2d2', '#86d08a'][i % 4] })), { ducks: true });
    k.many(W.tuft(), scatter(260, 5, { x: 0, z: -4, r: 34 }, (_, z) => z < -5.2 || z > 5.8).map(([x, z, a, b, c]) => ({ x, z, s: 0.8 + b * 0.6, r: c * 6, col: a < 0.5 ? '#6fc27c' : '#8fd48a' })), { far: 40 }); k.many(W.flower(), scatter(120, 8, { x: 0, z: -4, r: 26 }, (_, z) => z < -5.2 || z > 5.8).map(([x, z, a, b]) => ({ x, z, s: 1 + b * 0.6, r: a, col: ['#ffffff', '#ffd1e6', '#fff0a8'][Math.floor(a * 3)] })), { far: 40 });
    const look = new Geo(); P.bird(look, 200); const bird = k.actor('bird', { look, head: 0.6, x: 5.4, z: -4.2, y: 2.5, yaw: -0.8, hop: 0.12 }); k.notice('bird', 5.4, -4.2, 2.8, 0.8, 4.2);
    let beat = '', t0 = 2, went = false; const b = k.bed, face = { at: V(0, 1.75, 0.2), yaw: 0.3, pitch: 0.15, dist: 7.2, speed: 1.8 };
    return {
      start: [0, 0.6, Math.PI],
      beat(id) { beat = id; if (id === 'innocent') { b.who = 'awake'; b.bump(1.6); k.fx('creak'); k.shot(face); } if (id === 'ask') { b.who = 'awake'; b.pose = 'lie'; k.shot({ ...face, at: V(0, 1.35, 0.2), dist: 6.6 }); } },
      async before(id) { const n = ORDER.filter(id => id !== 'morning' && SAVE.done.includes(id)).length; if (id === 'ask' && n >= 3) await k.story.tell(n >= 7 ? 'souvenirs:many' : 'souvenirs:few'); },
      line(_, i, id) { if (id !== 'end') return; if (i === 0) { b.who = 'asleep'; b.bump(1); k.shot({ at: V(-1.5, 1.2, -0.4), yaw: 0.35, pitch: 0.24, dist: 13, speed: 1.2 }); } if (i === 1 && !went) { went = true; b.walk = 1.5; void k.stand().then(() => k.walk(-17, 0.6, 0.6)); } },
      update(dt) { t0 -= dt; if (t0 < 0) { t0 = 1.6 + k.rnd() * 3; if (k.rnd() < 0.5) bird.leap(1.6); bird.face(k.rnd() < 0.6 ? b.x : 9, k.rnd() < 0.6 ? b.z : 3); } },
      action: () => (beat === 'innocent' && b.pose !== 'lie' ? { label: 'Look innocent', act: () => void k.lie() } : null),
      async bot(id) { if (id === 'innocent') await k.lie(); },
    };
  },
});
