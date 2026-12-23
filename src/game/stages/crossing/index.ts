import * as T from 'three';
import { Geo, PAT, V, clamp, ease, ss, wrap } from '../../gfx/geo';
import { INK, PALETTES } from '../../gfx/ink';
import { stamp } from '../../gfx/props-c';
import { sound } from '../../core/audio';
import { scatter } from '../../core/world';
import * as W from '../../gfx/things';
import { stage, type Kit } from '../kit';
import * as P from './props';

const PI = Math.PI, tick = 60 / 122;
const spacing = 1.95, stop = 4.7;
const lanes = [
  { angle: 0, count: 6 },
  { angle: PI / 4, count: 6 }, // ribbon that unrolls after the ambulance
  { angle: PI / 2, count: 4 },
  { angle: PI, count: 0 }, // the bed walks in on this one
  { angle: PI * 1.5, count: 4 },
];
const fifth = 1;

function scenery(k: Kit) {
  const g = new Geo().from(170);
  const trees = [W.tree(1), W.tree(3)], tuft = W.tuft(), flower = W.flower();
  // Four gardens, with the diagonal kept clear for the extra ribbon.
  for (let i = 0; i < 20; i++) {
    const a = i * PI / 10, d = 25 + 5 * k.rnd();
    g.push().rot(0, a, 0).mv(0, 0.6, d);
    g.ink(['#8663d2', '#ac83e8', '#5d93e1'][i % 3], i % 2 ? PAT.dots : PAT.check);
    g.box(10, 6 + 6 * k.rnd(), 8, 2.7, 3, 0.6).pop();
  }
  for (const [x, z, a, s] of scatter(24, 32, { x: 0, z: 0, r: 23 }, (x, z) =>
    Math.hypot(x, z) > 17 && Math.min(Math.abs(x), Math.abs(z)) > 4 && Math.abs(x + z) > 5)) {
    stamp(g, trees[a > 0.5 ? 1 : 0], x, 0, z, 0.85 + s * 0.8, 0, W.TREE_COLOURS[Math.floor(a * 5)]);
  }
  for (const [x, z, a, s, c] of scatter(225, 19, { x: 0, z: 0, r: 19 }, (x, z) =>
    Math.min(Math.abs(x), Math.abs(z)) > 2.45 && Math.abs(x + z) > 3.7)) {
    stamp(g, c > 0.77 ? flower : tuft, x, 0, z, 0.8 + s * 0.8, a * 6, c > 0.77 ? '#fff8d9' : '#7ceed3');
  }
  for (const s of [-1, 1]) {
    W.put(g, 5.6 * s, 0, 5 * s, (geo) => W.spool(geo, s === 1 ? '#ff94bd' : '#6bd7c9'), 0.93, 0);
    W.put(g, 7.4 * s, 0, 4.3 * s, (geo) => W.button(geo, '#ffbb5c'), 0.9, -0.4);
    W.put(g, 6.8 * s, 0, 6.5 * s, (geo) => W.button(geo, '#8fe9ed'), 0.7, -1.2);
    k.solid({ x: s * 5.6, z: s * 5, r: 0.94, h: 2.3 });
  }
  k.add(g);
}

export default stage({
  id: 'crossing',
  tune: 'grand',
  palette: { ...PALETTES.odd, ground: ['#8b77da', '#7084db', '#b181e5', '#f7b7b2', '#7d5ac4'], mist: [60, 0.02, 0.84] },
  build(k) {
    const { story, bed } = k;
    sound.volume(0);
    k.ground({
      size: 68, floor: 'quilt', unit: 4, edge: { x: 0, z: 0, r: 17 },
      H: (x, z) => ss(3.1, 2.1, Math.hypot(x, z)) * 0.95,
      darks: [{ x: 0, z: 0, r: 2.5 }, { x: -4.3, z: -4.5, r: 1.1 }],
    });
    k.spot('stand', 0, 0, 2.15);
    scenery(k);
    const platter = k.add(P.stand());
    const baton = P.pendulum().mesh(INK.solid);
    baton.position.set(0, 1.7, 0.72);
    const tock = k.actor('tock', { x: -4.3, z: -4.5, yaw: 0.52, look: P.tock(), head: 1.23, solid: 0.88, h: 2.8 });
    tock.body.add(baton);
    k.notice('tock', tock.x, tock.z, 1.62, 1.12);
    k.tap('Tap Tock', tock.x, tock.z, 2.95, () => {
      story.aside('tock', true);
      tock.leap();
      k.fx('cup', 0.5);
    });
    const sign = new Geo();
    k.signs.post(sign, 'TAKE TURNS', 2.65);
    k.add(sign, { x: 3.8, z: 3.8, yaw: -0.58, solid: 0.32 });
    const pointer = k.add(P.pointer(), { y: 0.18 });
    const light = k.add(P.signal());
    pointer.visible = light.visible = false;
    light.position.y = 0;
    const guide = k.lamp(0, 0, 0.5, 5, [1, 0.87, 0.48]);
    const cartShapes = P.colours.map((_, i) => P.cart(i).build());

    // Work in local lane coordinates: -Z is the queue, +Z is the exit.
    const roads = lanes.map(({ angle, count }, n) => {
      const root = k.add(new T.Group(), { yaw: -angle });
      // The new ribbon lies over both old crossings, like a second strip of fabric.
      root.position.y = n === fifth ? 0.11 : 0;
      const ribbon = P.ribbon(n).mesh(INK.solid), roller = P.roller(n).mesh(INK.solid);
      root.add(ribbon, roller);
      ribbon.position.z = -2.36;
      roller.position.set(0, 0.88, -16.42);
      if (n === fifth) {
        root.visible = false;
        const exit = ribbon.clone(), tail = roller.clone();
        exit.position.z *= -1;
        exit.rotation.y = PI;
        tail.position.z *= -1;
        root.add(exit, tail);
      }
      const queue = Array.from({ length: count }, (_, j) => {
        const mesh = new T.Mesh(cartShapes[(j + n * 2) % cartShapes.length], INK.solid);
        const d = stop + j * spacing;
        mesh.position.set(0.86, 0.076, -d);
        root.add(mesh);
        const bumper = k.solid({
          x: d * Math.sin(angle) + 0.86 * Math.cos(angle),
          z: -d * Math.cos(angle) + 0.86 * Math.sin(angle),
          r: 0.7, h: 1.35, off: n === fifth,
        });
        return { mesh, d, bumper, index: j, number: 0 };
      });
      return { angle, root, ribbon, roller, queue };
    });
    type Cart = typeof roads[number]['queue'][number];
    const moving: Cart[] = [];
    const ambulance = P.cart(5, true).mesh(INK.solid);
    const halo = P.beacon().mesh(INK.solid);
    halo.position.y = 1.6;
    ambulance.add(halo);
    ambulance.visible = false;
    k.root.add(ambulance);
    const lamp = k.lamp(0, 0, 1.35, 6, [0.25, 0.76, 1]);
    lamp.on = 0;

    let beat = '', selected = 3, pending = 0, clock = 0, nextTick = 0, onStand = false, sent = 0;
    let sirenLane = 0, sirenDistance = 0, yielding = false, lampTime = 0;
    let elapsed = 0, ready = false, framedRatio = 0;
    const available = (n: number) => n !== fifth || beat === 'fifth';
    const longest = () => roads.reduce((best, r, n) =>
      available(n) && r.queue.length > roads[best].queue.length ? n : best, 0);
    const active = () => ready && story.beat === beat && !yielding;
    const turn = (n: number) => {
      if (!active() || selected === n) return;
      selected = n;
      sound.volume(1);
      pending = 0.46;
      k.fx('pop', 0.78);
      if (!roads[n].queue.length && beat !== 'lamp') story.aside('turned:empty');
    };
    const next = () => {
      let n = (selected + 1) % roads.length;
      if (!available(n)) n++;
      turn(n);
    };
    function framing() {
      const ratio = framedRatio = innerWidth / innerHeight;
      // Give the horizontal pair more room on a phone.
      const distance = ratio < 0.7 ? Math.max(29, 20.7 / ratio) : ratio < 1.1 ? 34 : 32;
      const at = V(0, 0.65, -1.3);
      if (beat === 'lamp' && ratio < 1.1) {
        const a = roads[sirenLane].angle;
        at.set(Math.sin(a) * 2, 0.65, -Math.cos(a) * 2);
      }
      k.shot({ at, yaw: ratio < 0.7 ? -0.45 : 0, pitch: 0.91, dist: distance, speed: 3.1 });
    }

    // One stage starts from a direct link as readily as it does after a walk.
    function takeStand() {
      if (onStand) return;
      onStand = true;
      k.hold(true);
      for (const r of roads) for (const c of r.queue) c.bumper.off = true;
      if (Math.hypot(bed.x, bed.z) > 2.5) bed.put(0, 0, 0, k.world);
      else k.fx('open', 0.6);
    }
    function clearFirstTwelve() {
      for (const n of [0, 2, 4]) {
        const carts = roads[n].queue.splice(0, n === 4 ? 2 : roads[n].queue.length);
        for (const c of carts) c.mesh.visible = false;
      }
      sent = 12;
      story.count('through', sent);
    }

    function launch() {
      const c = roads[selected].queue.shift();
      if (!c) return;
      moving.push(c);
      c.number = ++sent;
      k.note(['D4', 'F4', 'A4', 'C5', 'A4', 'G4'][sent % 6], { loud: 0.5, len: 0.3 });
      pending = 0.7;
      if (sent === 12 || sent === 20) ready = false;
    }

    function receiveAmbulance() {
      sirenLane = longest();
      const r = roads[sirenLane];
      if (selected === sirenLane) selected = 3;
      r.root.add(ambulance);
      sirenDistance = stop + r.queue.length * spacing + 0.65;
      ambulance.position.set(0.86, 0.076, -sirenDistance);
      ambulance.scale.setScalar(0.01);
      ambulance.visible = true;
      k.note('A4', { len: 0.56 });
      k.note('D5', { len: 0.75, at: 0.32 });
    }

    function moveAmbulance(dt: number, t: number) {
      const r = roads[sirenLane];
      if (selected === sirenLane && pending <= 0 && elapsed > 0.8) yielding = true;
      if (yielding) {
        lampTime += dt;
        const f = ss(0, 0.55, lampTime);
        for (const c of r.queue) c.mesh.position.x = 0.86 + f * 0.68;
        ambulance.position.x = 0.86 - f * 0.97;
        if (lampTime > 0.58) sirenDistance -= dt * 8.3;
        if (sirenDistance < -4 && !story.get('lamp-through')) {
          k.fx('yes', 0.7);
          story.flag('lamp-through');
        }
      }
      if (sirenDistance < -16) {
        ambulance.visible = false;
        lamp.on = 0;
        yielding = false;
        return;
      }
      const show = ss(1.7, 3.05, Math.abs(sirenDistance)) * ss(16, 14.1, -sirenDistance);
      ambulance.position.z = -sirenDistance;
      const size = beat === 'lamp' ? ss(0, 0.4, elapsed) : 1;
      ambulance.scale.setScalar(Math.max(0.001, 0.88 * show * size));
      const pulse = k.calm ? 0.6 : 0.5 + 0.5 * Math.sin(t * 5.5);
      halo.rotation.y = t * 0.7;
      halo.scale.setScalar(0.9 + 0.24 * pulse);
      ambulance.getWorldPosition(lamp.at);
      lamp.at.y += 1.2;
      lamp.on = show * (0.65 + 0.7 * pulse);
    }

    async function unroll() {
      const r = roads[fifth];
      r.root.visible = true;
      r.ribbon.scale.z = 0.001;
      r.roller.position.z = -2.36;
      for (const c of r.queue) c.mesh.visible = false;
      k.fx('paper');
      await k.tween(1.2, (v) => {
        const f = ss(0, 1, v);
        r.ribbon.scale.z = Math.max(0.001, f);
        r.roller.position.z = -2.36 - 14.06 * f;
        if (!k.calm) r.roller.rotation.x = -f * PI * 5;
        for (const c of r.queue) {
          const u = clamp((f * 16.42 - c.d) / 1.5);
          c.mesh.visible = u > 0;
          c.mesh.scale.setScalar(Math.max(0.001, u + 0.14 * Math.sin(u * PI)));
        }
      });
      k.fx('thud', 0.45);
      ready = true;
    }

    return {
      start: [0, 7.6, PI],
      line(_, i, id) {
        if (id === 'intro') {
          if (i === 0) k.shot({ at: V(0, 1.4, 1.6), pitch: 0.55, yaw: 0.37, dist: 22 });
          if (i === 1) k.shot({ at: V(tock.x, 1.85, tock.z), pitch: 0.24, yaw: 0.58, dist: 8 });
          if (i === 2) k.shot({ at: V(0, 1.6, 6.4), pitch: 0.4, yaw: 0.32, dist: 10 });
        }
        if (id === 'end') {
          beat = 'end';
          pointer.visible = light.visible = false;
          k.shot({ at: V(0.45, 2.15, -0.55), yaw: -0.31, pitch: 0.32, dist: 11.8 });
          if (i === 0) {
            tock.leap(2.4);
            k.fx('win', 0.6);
          }
        }
      },
      beat(id) {
        beat = id;
        elapsed = 0;
        if (id === 'stand') {
          k.cam.behind(bed, 0);
          return;
        }
        takeStand();
        if (id !== 'turn' && !story.get('through')) clearFirstTwelve();
        if (id === 'lamp') receiveAmbulance();
        framing();
        if (id === 'fifth') {
          story.flag('lamp-through');
          selected = 3;
          void unroll();
        } else ready = true;
        pending = 0.54;
      },
      update(dt, t) {
        elapsed += dt;
        clock += dt;
        if (clock > nextTick) {
          nextTick += tick;
          if (!onStand) k.note('D5', { len: 0.085, loud: 0.6 });
        }
        baton.rotation.z = Math.cos(PI * clock / tick) * (k.calm ? 0.13 : 0.45);
        tock.body.scale.y = 1 + tock.talk * 0.09;
        if (!onStand) {
          guide.on = 1 + 0.24 * Math.cos(PI * clock / tick);
          return;
        }
        if (beat !== 'end' && Math.abs(framedRatio - innerWidth / innerHeight) > 0.05) framing();
        const facing = beat === 'end' ? 4.42 : roads[selected].angle;
        bed.x *= Math.exp(-9 * dt);
        bed.z *= Math.exp(-9 * dt);
        bed.yaw += wrap(PI - facing - bed.yaw) * ease(9, dt);
        platter.rotation.y = bed.yaw;
        pending -= dt;
        pointer.visible = light.visible = beat !== 'end' && elapsed > 0.12;
        pointer.rotation.y = bed.yaw - PI;
        pointer.position.y = 1.17 + (k.calm ? 0 : 0.09 * Math.cos(6 * t));
        light.rotation.y = -facing;
        light.position.y = roads[selected].root.position.y;
        guide.on = 0.72;
        if (ambulance.visible) moveAmbulance(dt, t);

        if ((beat === 'turn' || beat === 'fifth') && active() && pending <= 0) launch();
        for (const r of roads) {
          for (let i = 0; i < r.queue.length; i++) {
            const c = r.queue[i], mesh = c.mesh;
            c.d += (stop + spacing * i - c.d) * ease(6.5, dt);
            mesh.position.z = -c.d;
            if (!yielding || r !== roads[sirenLane]) mesh.position.x += (0.86 - mesh.position.x) * ease(5, dt);
            mesh.rotation.z = k.calm ? 0 : 0.035 * Math.sin(2.2 * t + c.index);
          }
        }
        for (let i = moving.length - 1; i >= 0; i--) {
          const c = moving[i], m = c.mesh;
          c.d -= dt * 8.1;
          m.position.z = -c.d;
          const show = ss(1.6, 3.1, Math.abs(c.d)) * ss(16.1, 14.8, -c.d);
          m.scale.setScalar(Math.max(0.001, show));
          m.rotation.x = k.calm ? 0 : 0.17 * Math.sin((stop - c.d) * 2.2) * Math.exp((c.d - stop) * 0.72);
          if (c.number && c.d < (c.number === 20 ? -16 : -3)) {
            story.count('through');
            if (c.number === 1 || c.number === 8) story.aside('through:' + c.number);
            c.number = 0;
          }
          if (c.d < -16.12) {
            m.visible = false;
            moving.splice(i, 1);
          }
        }
      },
      action() {
        if (!active()) return null;
        const count = story.get('through');
        const sub = beat === 'lamp' ? 'Find the blue lamp' : count + ' / ' + (beat === 'fifth' ? 20 : 12) + ' through';
        return { label: 'Turn', sub, act: next };
      },
      groundTap(x, z) {
        if (!onStand) return false;
        if (Math.hypot(x, z) < 2.4) next();
        else {
          const a = Math.atan2(x, -z);
          let best = 0;
          for (const [i, r] of roads.entries()) {
            if (available(i) && Math.abs(wrap(a - r.angle)) < Math.abs(wrap(a - roads[best].angle))) best = i;
          }
          turn(best);
        }
        return true;
      },
      async bot(id) {
        if (id === 'stand') return;
        while (story.beat === id) {
          if (active()) {
            if (id === 'lamp' ? selected !== sirenLane : !roads[selected].queue.length) next();
          }
          await k.wait(0.68);
        }
      },
    };
  },
});
