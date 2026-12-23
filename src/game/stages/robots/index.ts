// The first loop needs a courier. In the second, the three toys pass the duck
// along themselves, one handoff per line, including a trip back for a retest.
import { Mesh } from 'three';
import { Geo, V, clamp, ease, ss, wrap } from '../../gfx/geo';
import { PALETTES } from '../../gfx/ink';
import { zed } from '../../core/bedparts';
import { sound } from '../../core/audio';
import { stage } from '../kit';
import * as Toys from './toys';

const gold = '#ffd247', paper = '#fff5cf';
const sixteenth = 60 / 122 / 4;
const reach = 3.48;
const dock = [[-3.52, -5.19], [3.52, -5.19], [0, -9.35]];
const track = [[-4.54, -5.57], [4.54, -5.57], [1.44, -11.27]];
const taps = ['Wake Ears', 'Wake Tape', 'Wake Hm'];

export default stage({
  id: 'robots',
  tune: 'grand',
  palette: {
    ...PALETTES.odd,
    mist: [25, .009, .52],
    moon: [-.068, .034, -.96, .059],
    ground: ['#a090e0', '#aaa2f4', '#d79cd6', '#ca91d9', '#6e56ae'],
  },
  build(k) {
    const { story, bed, gfx } = k;
    const floor = k.ground({
      size: 48, w: 28, d: 45, cz: 5, floor: 'planks', unit: 1.65,
      edge: { x: 0, z: -4, w: 21.5, d: 18.7, r: 13 },
      darks: [
        { x: -8.78, z: -13.5, r: 3.75, rz: 1.58 },
        { x: 7.11, z: -13.5, r: 2.16, rz: 1.33 },
        { x: 9, z: 2, r: 2.1 }, { x: -9, z: 1, r: 2.1 },
        { x: -3.45, z: 8, r: 1.73, rz: .73, a: -.43 },
        { x: 3.44, z: 9.8, r: 1.81, rz: .82, a: .215 },
      ],
    });
    sound.volume(.37);
    Toys.room(k);
    for (const [x, z, r] of [[-8.85, -13.11, 2.45], [7.07, -13.8, 1.93], [-9.55, .98, 1.67], [8.42, 1.93, 1.78]]) {
      k.solid({ x, z, r });
    }
    const bots = Toys.stations.map((s, i) => {
      const look = Toys.robot(i);
      const actor = k.actor(s.id, {
        look: look.root, x: s.x, z: s.z, y: .062, yaw: -.064 * s.x,
        head: 2.11, hop: .035, shade: .77, solid: .84, h: 1.39,
      });
      const light = k.lamp(s.x, s.z, 1.26, 4.74, [[.36, 1, .89], [1, .48, .67], [.65, .59, 1]][i] as [number, number, number]);
      light.on = 0;
      const pad = k.add(Toys.ring(s.hue), { x: s.x, z: s.z, y: .068 });
      const sign = new Geo().from(98);
      k.signs.board(sign, s.label, 1.73, 199, paper);
      const name = k.add(sign, { x: s.x, z: s.z + 1.31, y: .355 });
      const snooze = k.add(zed(i), { x: s.x + .321, z: s.z, y: 2.8 });
      return { ...s, look, actor, light, pad, name, snooze, push: 0 };
    });
    const arrow = k.add(Toys.arrow()), quack = k.add(Toys.quack(k)), sticker = k.add(Toys.sticker());
    arrow.visible = quack.visible = sticker.visible = false;
    const duck = Toys.duck(), toy = k.add(duck.root, { x: 0, z: 0, yaw: -.43 });
    duck.repair(0);
    const toySolid = k.solid({ x: 0, z: 0, r: .57 });
    const shade = k.shade({ x: 0, z: 0, rx: .69, rz: .625, a: 0 });
    const tray = Toys.carried();
    const sparkles = [paper, gold, '#80eace'];
    let beat = '', handed = 0, resting = 0, moving = false, carrying = false;
    let winding = false, pointed = -1, stop = -1, phase = 1, voice = 0;
    let ballSound = 0;
    const first = V(), second = V(), sample = V(), centre = V();
    const distance = (i: number) => Math.hypot(bots[i].x - bed.x, bots[i].z - bed.z);
    const near = () => bots.findIndex((b, i) => distance(i) < reach && (beat !== 'wake' || !b.look.awake));

    // Keep all three stations on screen so a visitor can tap any of them.
    // The same shot follows the bed slightly but leaves manual orbit alone.
    let wide = false, aspect = 0;
    function frame() {
      aspect = innerWidth / innerHeight;
      const scale = aspect < .7 ? 1.45 : aspect < 1.1 ? 1.2 : 1;
      const dist = Math.max(21.6, 25.8 / aspect);
      centre.set(0, innerHeight < 650 && aspect < .9 ? 3.34 : 1.45, -5.66);
      wide = true;
      k.shot({ at: centre, yaw: 0, pitch: aspect < .95 ? .398 : .44, dist: dist / scale, speed: 3.4 });
    }
    function view(x: number, y: number, z: number, dist: number, yaw: number, pitch = .21) {
      wide = false;
      k.shot({ at: V(x, y, z), dist, pitch, yaw, speed: 2.86 });
    }
    floor.onBump = (b, v) => {
      if (b.id !== 'ball' || ballSound > 0) return;
      ballSound = .77; k.fx('hop', .5);
      if (v > 3 && beat === 'wake') story.aside('ball');
    };
    const ping = (i: number) => {
      const b = bots[i]; b.push = 1;
      // Land on a subdivision of Ego without delaying the visible response.
      const at = sound.music ? (sixteenth - sound.musicTime % sixteenth) % sixteenth : 0;
      k.note(b.note, { len: .36, loud: .74, at });
      if (!k.calm) b.actor.leap(2.45);
      void k.ring(b.x, b.z, { r: 2.46, col: b.hue, sec: .59, w: .112 });
    };
    function wake(i: number) {
      const b = bots[i];
      if (beat !== 'wake' || b.look.awake || distance(i) > reach) return;
      b.look.wake();
      if (!k.calm) bed.bump(-3.53);
      ping(i);
      k.puff(b.x, b.z, 5, 1.72, [paper, b.hue, gold]);
      story.aside('awake:' + b.id);
      story.count('awake');
    }
    function give(i: number) {
      if (beat !== 'carry' || handed >= 3 || distance(i) > reach) return;
      if (handed !== i) { story.aside('wrong:order'); return; }
      if (i === 1) { duck.repair(1); k.fx('paper'); }
      if (i === 2) k.fx('no', .41);
      ping(i); story.aside('handed:' + bots[i].id);
      handed++; resting = 0;
      story.count('handed');
    }

    // Both taps and the assist button actually walk the aisle. Aim just in
    // front of a station so the bed never runs into its wheels.
    async function visit(i: number) {
      if (moving || winding) return;
      if (beat === 'carry' && i !== handed) { story.aside('wrong:order'); return; }
      moving = true;
      const [x, z] = dock[i], mode = beat;
      if (distance(i) > reach) await k.walk(x, z, .47, true);
      if (mode === beat && distance(i) <= reach) {
        if (mode === 'wake') wake(i);
        else if (mode === 'carry' && handed === i) { await k.wait(.21); give(i); }
      }
      moving = false;
    }
    function pickUp() {
      toySolid.off = true;
      const from = toy.position.clone(), to = bed.body.localToWorld(tray.clone());
      k.fx('whoosh', .6);
      return k.tween(k.calm ? .22 : .895, u => {
        const q = ss(0, 1, u);
        toy.position.lerpVectors(from, to, q);
        toy.position.y += k.calm ? 0 : 2.4 * Math.sin(u * Math.PI);
        toy.scale.setScalar(1 - .31 * q);
        if (u === 1) {
          carrying = true;
          k.carry(toy, [tray.x, tray.y, tray.z], -bed.yaw);
          k.fx('pop'); k.puff(to.x, to.z, 5, to.y + .21, sparkles);
        }
      });
    }
    async function release() {
      if (winding || beat !== 'let-go') return;
      winding = true;
      toy.getWorldPosition(first);
      const [x,z] = track[2];
      k.putDown(toy, first.x, first.z, first.y);
      carrying = false;
      second.set(x, 0, z);
      toy.rotation.set(0, .15, 0);
      await k.tween(k.calm ? .178 : .662, u => {
        toy.position.lerpVectors(first, second, ss(0, 1, u));
        toy.position.y += k.calm ? 0 : Math.sin(u * Math.PI) * .834;
        toy.scale.setScalar(.69 + .31 * u);
      });
      k.fx('thud', .44);
      // Make room and turn back to face the workshop before falling asleep.
      frame();
      await k.walk(.46, -.85, .62, true);
      await k.walk(0, -3.17, .52);
      await k.lie();
    }
    function startStop(i: number) {
      if (i > 5) return;
      if (stop >= 0 && phase < 1) finishStop();
      const previous = stop < 0 ? 2 : stop % 3;
      stop = i; phase = 0;
      bots[previous].push = 1;
      const [x, z] = track[i % 3];
      first.copy(toy.position); second.set(x, 0, z);
      k.fx('whoosh', .33);
    }
    function finishStop() {
      phase = 1;
      toy.position.copy(second);
      if (stop === 1 || stop === 4) {
        duck.repair(stop === 4 ? 3 : 2); k.fx('paper', .76);
        k.puff(second.x, second.z, 8, .566, sparkles);
      } else if (stop === 2) k.fx('no', .36);
      else if (stop === 5) {
        voice = 1; quack.visible = true;
        quack.position.copy(second).y = 2.424;
        k.fx('quack'); k.puff(second.x, second.z, 12, .83, sparkles);
        void k.grow(quack, .329);
        view(.76, 1.276, -11.57, 7.64, -.058, .227);
      }
      ping(stop % 3);
    }
    function handoff(dt: number) {
      if (phase >= 1) return;
      phase = Math.min(1, phase + dt / (k.calm ? .37 : .95));
      const q = ss(0, 1, phase);
      toy.position.lerpVectors(first, second, q);
      toy.position.y += k.calm ? 0 : .163 * Math.sin(Math.PI * q);
      toy.rotation.y = Math.sin(Math.PI * q) * (second.x > first.x ? 1.26 : -1.26);
      if (phase === 1) finishStop();
    }
    function hit(x: number, y: number) {
      if (moving || (beat !== 'wake' && beat !== 'carry') || winding) return -1;
      let best = -1, delta = Infinity;
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i];
        if (beat === 'wake' && b.look.awake) continue;
        for (const h of [.35, 1.34, 2.11, 3.32]) {
          sample.set(b.x, h, b.z + (h < .4 ? 1.1 : 0));
          const r = Math.max(27, 1.83 * innerHeight / sample.distanceTo(gfx.cam.position));
          sample.project(gfx.cam);
          const d = Math.hypot((sample.x + 1) * innerWidth * .5 - x, (1 - sample.y) * innerHeight * .5 - y);
          if (sample.z < 1 && d < r && d < delta) { best = i; delta = d; }
        }
      }
      return best;
    }
    const pointer = (e: PointerEvent) => {
      pointed = hit(e.clientX, e.clientY);
      gfx.canvas.style.cursor = pointed >= 0 ? 'pointer' : '';
    };
    gfx.canvas.addEventListener('pointermove', pointer);
    return {
      start: [-1.35, 3.234, Math.PI],
      async before(id) {
        if (id === 'wake') return;
        k.hold(true);
        for (const b of bots) b.look.wake();
        toySolid.off = true;
        if (id === 'carry') {
          if (beat === 'wake') await k.wait(.85);
          else bed.put(0, 2.72, Math.PI, floor);
          await pickUp();
        } else if (id === 'let-go' && !carrying) {
          bed.put(...dock[2] as [number,number], Math.PI, floor);
          duck.repair(1); toy.scale.setScalar(.69);
          k.carry(toy, [tray.x, tray.y, tray.z], Math.PI);
          carrying = true;
        } else if (id === 'watch' && !winding) {
          bed.put(0, -3.17, Math.PI, floor); bed.pose = 'lie';
          duck.repair(1); toy.position.set(track[2][0], 0, track[2][1]);
        }
      },
      beat(id) {
        beat = id;
        frame();
        if (id === 'wake' || id === 'carry') k.hold(false);
        if (id === 'let-go') {
          const short = aspect < .9 && innerHeight < 650;
          view(bed.x, short ? 2.82 : 1.62, bed.z, 10.21, -.633, .388);
        }
      },
      line(_, i, id) {
        if (id === 'intro') {
          if (i === 0) { view(0, 1.99, -4.6, 20.19, .091, .296); k.cam.cut(); }
          else view(-.3, 1.48, 1.37, 9.22, -.526);
        } else if (id === 'watch') {
          startStop(i);
          // Show the first repair up close before the next test.
          if (!k.calm && i === 1) view(5.132, 1.332, -5.78, 9.86, -.214, .23);
          else if (i === 2) frame();
        }
        else if (id === 'end') {
          if (phase < 1) finishStop();
          quack.visible = false;
          if (!i) {
            beat = 'end';
            const spots = [[-2.73, .13], [2.97, -.084], [-1.84, -2.53]];
            for (const [j,b] of bots.entries()) {
              b.name.visible = false;
              void b.actor.go(bed.x + spots[j][0],bed.z + spots[j][1],6.22).then(() => b.actor.face(bed.x, bed.z + 2));
            }
            const from = toy.position.clone(), to = V(bed.x + 1.43, 0, bed.z + .73);
            void k.tween(k.calm ? .686 : 1.63, q => {
              toy.position.lerpVectors(from, to, ss(0, 1, q));
              toy.rotation.y = -.456 * q;
            });
            view(bed.x, 1.43, bed.z, Math.max(12.45, 7.54 / aspect), -.232, .397);
          }
          if (i === 1) {
            bots[1].push = 1; k.fx('paper');
            k.carry(sticker, [0, .419, -1.458], Math.PI);
            sticker.visible = true;
            void k.grow(sticker, .386);
          }
          if (i === 3) view(bed.x, 1.21, bed.z + .35, 10.64, -.275, .403);
        }
      },
      action() {
        if (moving || winding) return null;
        if (beat === 'let-go') return { label: 'Lie down', act: () => void release() };
        const i = near();
        if (beat === 'wake' && i >= 0) return { label: taps[i], act: () => wake(i) };
        if (beat === 'carry' && i >= 0 && i === handed) return { label: 'Pass to ' + bots[i].label, act: () => give(i) };
        return null;
      },
      tap(x,y) {
        if (moving || winding) return true;
        const i = hit(x,y);
        if (i >= 0) { void visit(i); return true; }
        if (beat === 'wake') {
          sample.set(0, .773, 0).project(gfx.cam);
          if (Math.hypot((1 + sample.x) * innerWidth / 2 - x, (1 - sample.y) * innerHeight / 2 - y) < 48) {
            story.aside('duck', true); k.fx('creak'); void k.wobble(toy); return true;
          }
        }
        return false;
      },
      update(dt, t) {
        ballSound -= dt;
        const motion = k.calm ? 0 : 1;
        if (wide && innerWidth / innerHeight !== aspect) frame();
        if (wide && beat === 'watch') centre.z = -8.4;
        else if (wide) {
          centre.x = bed.x * .22;
          centre.z = -6.55 + (bed.z + 4.6) * .429;
        }
        if (carrying) toy.rotation.y += wrap(-bed.yaw - toy.rotation.y) * ease(8, dt);
        if (beat === 'carry' && handed < 3 && !moving) {
          const nearby = distance(handed) < reach;
          resting = (nearby && Math.abs(bed.v) < .6) ? resting + dt : 0;
          if (resting > .294) give(handed);
        }
        handoff(dt);
        voice = Math.max(0, voice - dt);
        duck.tick(t, motion * (phase < 1 || carrying ? 1 : 0), voice * Math.abs(Math.sin(t * 13)));
        shade.x = toy.position.x; shade.z = toy.position.z;
        shade.rx = carrying ? 0 : .691 * clamp(1 - toy.position.y / 3);
        const bob = Math.sin(t * 3.14) * motion;
        arrow.visible = beat === 'carry' && handed < 3;
        if (arrow.visible) {
          const b = bots[handed];
          arrow.position.set(b.x, 3.285 + bob * .186, b.z);
          arrow.quaternion.copy(gfx.cam.quaternion);
        }
        for (const [i,b] of bots.entries()) {
          const sleeping = !b.look.awake, next = beat === 'carry' && i === handed;
          // The front two speech bubbles span most of a narrow screen.
          // Lift them above Hm's arrow so it remains an easy tap.
          b.actor.head = wide && i !== 2 && innerWidth < 1120 ? 4.56 : 2.11;
          if (beat === 'watch') {
            const lean = motion * .162 * b.push;
            b.actor.x = b.x + (track[i][0] - b.x) * lean;
            b.actor.z = b.z + (track[i][1] - b.z) * lean;
          }
          b.push = Math.max(0, b.push - dt * 1.527);
          b.look.tick(dt,t,b.actor.talk,b.push,k.calm);
          b.light.on = sleeping ? 0 : .84 + bob * .092;
          b.pad.scale.setScalar(next || pointed === i ? 1.222 + .049 * bob : 1);
          b.name.quaternion.copy(gfx.cam.quaternion);
          b.snooze.visible = sleeping;
          if (sleeping) {
            const q = k.calm ? .64 : (t * .484 + i * .381) % 1;
            b.snooze.position.y = 2.27 + q * 1.13;
            b.snooze.scale.setScalar(1.78 * Math.sin(Math.PI * q));
            b.snooze.quaternion.copy(gfx.cam.quaternion);
          }
        }
      },
      async bot(id) {
        if (beat !== id || moving) return;
        if (id === 'wake') {
          for (const [i,b] of bots.entries()) if (!b.look.awake) await visit(i);
        } else if (id === 'carry') {
          for (let i = handed; i < 3; i++) await visit(i);
        } else if (id === 'let-go') await release();
      },
      dispose() {
        gfx.canvas.removeEventListener('pointermove', pointer);
        gfx.canvas.style.cursor = '';
        // Held objects may have detached from the bed before scene cleanup.
        if (!sticker.parent) sticker.geometry.dispose();
        if (!toy.parent) toy.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); });
      },
    };
  },
});
