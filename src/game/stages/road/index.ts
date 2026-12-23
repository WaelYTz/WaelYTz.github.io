import { Geo, PAT, V, ease, wrap } from '../../gfx/geo';
import { PALETTES, applyPalette, mixPalette, type Palette } from '../../gfx/ink';
import { stage, type Kit } from '../kit';
import { drawMap } from './map';
import * as P from './props';
import { exits, town } from './town';

const DAY: Palette = {
  ...PALETTES.calm,
  sky: ['#ffdaca', '#bf99ed', '#6361c3', '#302967'],
  fog: ['#ffc4cf', '#b1a3fd'], mist: [19, 0.018, 0.87],
  ground: ['#79bbc8', '#76d2bd', '#a095e3', '#ffdaae', '#7860bd'],
};
const SUNSET: Palette = {
  ...DAY, sky: ['#ffb64d', '#ff955b', '#da6084', '#633ea1'],
  fog: ['#ffb267', '#ff8d8b'], mist: [9, 0.034, 0.94], shade: '#a96aad',
  ground: ['#719bd3', '#6fbaba', '#9982cd', '#f7bd86', '#7550ab'],
};

// Pairs of neighbours come out of the houses. Each pair waits for the previous
// pair to move, instead of following the bed back along its earlier survey.
function procession(k: Kit) {
  const { bed } = k;
  const hats = ['#f66381', '#6689ee', '#ae7ce4', '#54ccbc'];
  const neighbours = Array.from({ length: 12 }, (_, i) => {
    const side = i % 2 ? -1 : 1;
    const a = k.actor('neighbour-' + i, {
      look: P.sleeper(hats[i % hats.length]), head: 1, x: 2.17 * side,
      z: -16.26 + Math.floor(i / 2) * 1.46, hop: 0.12,
    });
    a.g.scale.setScalar(0.001);
    void k.wait(i * 0.09).then(() => k.grow(a.g, 0.45));
    return a;
  });
  const pairs = Array.from({ length: 6 }, () => ({ x: bed.x, z: bed.z, yaw: 0, joined: false }));
  const glow = k.lamp(bed.x, bed.z, 1.16, 4, [1, 0.79, 0.4]);
  return (dt: number, ending: boolean) => {
    let lead: { x: number; z: number } = bed;
    for (let j = 0; j < pairs.length; j++) {
      const row = pairs[j];
      const dx = lead.x - row.x, dz = lead.z - row.z, d = Math.hypot(dx, dz);
      const gap = j === 0 ? 2.08 : ending ? 0.97 : 1.31;
      if (d >= gap) {
        row.joined = true;
        const amount = (d - gap) / d;
        row.x += amount * dx;
        row.z += amount * dz;
        row.yaw += wrap(Math.atan2(dx, dz) - row.yaw) * ease(9, dt);
      }
      if (!row.joined) break;
      if (j === 2) glow.at.set(row.x, 1.16, row.z);
      for (let n = 0; n < 2; n++) {
        const a = neighbours[j * 2 + n], across = n === 0 ? 0.56 : -0.56;
        const vx = row.x + Math.cos(row.yaw) * across - a.x;
        const vz = row.z - Math.sin(row.yaw) * across - a.z;
        const distance = Math.hypot(vx, vz);
        if (distance < 0.04) { a.rest(); continue; }
        const step = Math.min(5.75 * dt, distance * ease(8, dt));
        a.x += vx * step / distance; a.z += vz * step / distance;
        a.yaw += wrap(row.yaw - a.yaw) * ease(7, dt);
        a.stride(step);
      }
      lead = row;
    }
  };
}

export default stage({
  id: 'road', palette: DAY, tune: 'calm',
  build(k) {
    const { bed, story } = k;
    const animateTown = town(k);
    const board = k.add(P.easel(), { x: -3.85, z: 2.4, solid: 1.31 });
    const map = drawMap(k, board);
    const heron = k.actor('heron', { look: P.heron(), head: 3.3, x: -6.36, z: 2.99, yaw: 0.72, shade: 0.79, solid: 0.43, h: 1 });
    const letterbox = k.actor('letterbox', { look: P.letterbox(), head: 1.8, x: 3.45, z: 3.62, yaw: -0.77, shade: 0.62, solid: 0.42, h: 1 });
    k.notice('letterbox', letterbox.x, letterbox.z, 1.58, 0.86);
    const lantern = k.add(P.lantern(), { x: 0, z: -17.16, y: 3.27 });
    const light = k.lamp(0, -16.3, 3.06, 6.2);
    light.on = 0;
    lantern.visible = false;

    const focus = V(0, 1.26, 6);
    const follow = () => k.shot({ at: focus, yaw: 0, pitch: 0.6, dist: 15.85, speed: 4.9 });
    const target = V();
    let open = false, firstBeat = true, ending = false;
    let neighbours: ReturnType<typeof procession> | undefined;
    const read = () => {
      open = !open;
      k.hold(open);
      k.fx('paper');
      if (open) k.shot({ at: V(board.position.x, 1.96, board.position.z), yaw: 0, pitch: 0.02, dist: innerWidth < innerHeight ? 8.5 : 7.4, speed: 6 });
      else follow();
      if (k.calm) k.cam.cut();
    };
    const closeMap = { label: 'Keep walking', act: read }, viewMap = { label: 'See the map', act: read };

    // The paper arrow is always at the bed's scale, even if the destination
    // lies off screen. It points along the streets, around the corner houses.
    const chevron = new Geo().set('#ff906f', 216, PAT.glow);
    for (const side of [-1, 1]) chevron.limb([0, 0, 0.31], [0.49 * side, 0, -0.2], 0.116, 0.104, 7);
    const guide = k.add(chevron);
    const found = [false, false], played = [false, false];
    // The new routes continue past the hedge. A scattering of chalk marks
    // stays visible on the grass, just like the two stars on the map.
    const tracks = exits.map(e => {
      const marks = new Geo().set('#fff6c4', 231, PAT.glow);
      for (let j = 0; j < 13; j++) {
        marks.push().mv(j * 0.74, 0.045, (j % 2 ? -0.23 : 0.23) + 0.67 * Math.sin(j * 0.33)).ball(0.24, 0.022, 0.095, 6).pop();
      }
      const m = k.add(marks, { x: Math.sign(e.x) * 17.28, z: e.z, yaw: e.x > 0 ? 0 : Math.PI });
      m.visible = false;
      return m;
    });
    const label = (i: number) => {
      found[i] = true;
      tracks[i].visible = map.stamps[i].visible = true;
      story.count('paths');
    };
    const discover = (i: number) => {
      label(i);
      const e = exits[i];
      story.aside('path:' + e.name);
      k.fx('yes');
      void k.ring(e.x, e.z, { r: 3.85, col: '#fff9c4', sec: 1.1 });
      k.puff(bed.x, bed.z, 8, 1.75, ['#fff4b4', '#fb9d6a', '#ffcd4c']);
      heron.leap(2.91);
    };
    let lastChime = -10;
    const listen = (t: number) => {
      const { x, z } = bed;
      if (Math.abs(x) > 15.5 && Math.abs(z - 8.2) < 2.54) story.aside('gap:closed');
      for (let i = 0; i < exits.length; i++) {
        if (found[i]) continue;
        const e = exits[i], dx = e.x - x, dz = e.z - z, distance = Math.hypot(dx, dz);
        if (Math.abs(x) >= 16.92 && x * e.x > 0 && Math.abs(z - e.z) < 3.32) { discover(i); continue; }
        if (distance > 10.86 || t - lastChime < 3.62) continue;
        lastChime = t;
        e.notes.forEach((note, n) => k.note(note, { len: 0.82, loud: 0.58, at: n * 0.16 }));
        if (!played[i]) {
          const right = k.cam.right(), ahead = k.cam.ahead();
          const across = dx * right.x + dz * right.z, along = dx * ahead.x + dz * ahead.z;
          const where = Math.abs(across) > Math.abs(along) ? (across < 0 ? 'left' : 'right') : (along < 0 ? 'behind' : 'ahead');
          story.aside('chime:' + where);
          played[i] = true;
        }
      }
    };

    const direct = (t: number) => {
      guide.visible = !open && (story.beat === 'find' || story.beat === 'button' || story.beat === 'evening');
      if (!guide.visible) return;
      const { x, z } = bed;
      if (story.beat === 'find') {
        const goal = exits[found[0] || (!found[1] && x < -2.2) ? 1 : 0];
        // Reach the cross street before turning into either lane.
        if (z > -3.42 && Math.abs(x) < 7) target.set(0, 0, -4.77);
        else if (z < -7.68 && Math.abs(x) < 7) target.set(0, 0, -5.21);
        else target.set(goal.x, 0, goal.z);
      } else if (Math.abs(x) > 2.4 && z < -1.4) target.set(0, 0, -5);
      else target.set(0, 0, story.beat === 'button' ? -16.75 : 21.2);
      const dx = target.x - x, dz = target.z - z;
      const distance = Math.max(Math.hypot(dx, dz), 0.01), yaw = k.cam.yaw;
      const behind = Math.max(0, -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / distance);
      const offset = (2.66 + 2.74 * behind + (k.calm ? 0 : 0.12 * Math.sin(t * 4))) / distance;
      guide.position.set(x + dx * offset, 0.27 + 1.61 * behind, z + dz * offset);
      guide.rotation.y = Math.atan2(dx, dz);
    };
    return {
      start: [0, 7, Math.PI],
      line(_, i, id) {
        if (id === 'intro' && i === 1 && innerWidth / innerHeight < 0.84) {
          k.shot({ at: V(0, 1.75, 6.85), yaw: 0.22, pitch: 0.36, dist: 8.86, speed: 4 });
        }
        if (i !== 0) return;
        if (id === 'intro') {
          map.trace();
          if (innerWidth / innerHeight < 0.84) k.shot({ at: V(-5.14, 2.18, 2.7), yaw: 0.15, pitch: 0.28, dist: 11.5 });
          else k.shot({ at: V(-2.86, 2.33, 4.4), yaw: 0.13, pitch: 0.32, dist: 13.75 });
          k.cam.cut();
        }
        if (id === 'end') {
          ending = true;
          k.shot({ at: V(0.35, 1.25, 18.51), yaw: -0.47, pitch: 0.41, dist: 14.08, speed: 2.5 });
          k.fx('bell', 0.72);
        }
      },
      beat(id) {
        if (open) read();
        // A resumed dream can begin on the street or beside the completed map.
        if (firstBeat) {
          if (id !== 'find') { label(0); label(1); }
          if (id === 'mark' || id === 'evening') bed.put(0, -15.4, id === 'evening' ? 0 : Math.PI, k.world);
          firstBeat = false;
        }
        if (id === 'mark') {
          k.shot({ at: V(0, 2.07, -16.22), yaw: 0.12, pitch: 0.29, dist: 9.46, speed: 3 });
        } else if (id === 'evening') {
          story.flag('lantern-hung');
          map.marker.visible = lantern.visible = true;
          light.on = 1;
          neighbours = procession(k);
          bed.walk = bed.run = 3.78;
          void k.tween(3.2, a => applyPalette(mixPalette(DAY, SUNSET, a)));
          k.shot({ at: focus, yaw: 0, pitch: 0.48, dist: 16.6, speed: 3.8 });
        } else follow();
      },
      async pick(id, index) {
        if (id !== 'mark') return;
        if (index === 0) { k.fx('paper'); return; }
        k.fx('bell');
        lantern.visible = map.marker.visible = true;
        light.on = 1;
        void k.ring(0, -16.2, { r: 5, col: '#ffeaa0', sec: 1.22 });
        await k.grow(lantern, 0.64);
      },
      update(dt, t) {
        animateTown(dt, t);
        const evening = story.beat === 'evening';
        focus.set(bed.x * 0.97, evening ? 1.35 : 1.26, bed.z + (evening ? -1.3 : -0.81));
        if (!k.calm) {
          heron.body.rotation.z = Math.sin(2.4 * t) * (0.025 + heron.talk * 0.09);
          letterbox.body.rotation.z = Math.sin(11 * t) * letterbox.talk * 0.12;
          lantern.rotation.z = 0.066 * Math.sin(2.38 * t);
        }
        if (story.beat === 'find' && !open) listen(t);
        if (!open && story.beat && story.beat !== 'mark') map.trace();
        direct(t);
        if (ending) bed.yaw += wrap(2.58 - bed.yaw) * ease(2.56, dt);
        if (evening || ending) neighbours?.(dt, ending);
      },
      action() {
        if (open) return closeMap;
        if ((story.beat === 'find' || story.beat === 'button') && bed.z > 2.1 && Math.hypot(bed.x + 3.85, bed.z - 2.4) < 6.32) return viewMap;
        return null;
      },
      tap(x, y) {
        if (open) { read(); return true; }
        if (story.beat !== 'find' && story.beat !== 'button') return false;
        const p = V(board.position.x, 1.95, board.position.z).project(k.gfx.cam);
        if (p.z >= 1 || Math.hypot(x - (1 + p.x) * innerWidth / 2, y - (1 - p.y) * innerHeight / 2) > 45) return false;
        read();
        return true;
      },
      async bot(id) {
        if (open) read();
        if (id === 'find') {
          for (let i = 0; i < exits.length; i++) {
            if (found[i]) continue;
            const e = exits[i];
            if (Math.abs(bed.z + 5) > 2.55) await k.walk(0, -5, 0.8);
            if (story.beat !== id) return;
            await k.walk(e.x, e.z, 1.69);
          }
        }
        if (id === 'button' && Math.abs(bed.x) > 2.3) await k.walk(0, -5, 1.04);
      },
    };
  },
});
