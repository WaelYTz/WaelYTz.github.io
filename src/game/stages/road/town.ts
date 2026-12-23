import { Geo, PAT, V, ease } from '../../gfx/geo';
import * as W from '../../gfx/things';
import * as Town from '../../gfx/props-town';
import { brick, stamp } from '../../gfx/props-c';
import { scatter } from '../../core/world';
import type { Kit } from '../kit';
import * as P from './props';

const gold = '#ffd871', rosewood = '#934e6c', cream = '#ffeac2';
export const exits = [
  { name: 'bakery', x: 19.6, z: -4, notes: ['E5', 'A5', 'C#6'] },
  { name: 'lamps', x: -19.1, z: -6, notes: ['A5', 'E5', 'D6'] },
];

// The river meanders across the lower rim of the town. The plank tops are level
// with the grass, so that the bed's feet and its chalk stay on the same plane.
function bridge(k: Kit, g: Geo) {
  const water = (x: number) => 20.8 + 1.3 * Math.sin(x * 0.25);
  g.set('#63bce7', 145).grid(80, 3, (u, v) => {
    const x = 92 * (u - 0.5);
    return [x, 0.014, water(x) + 5.6 * (v - 0.5), [0, 1, 0]];
  });
  for (let n = 0; n < 88; n++) {
    const x = (k.rnd() - 0.5) * 50, z = water(x) + (k.rnd() - 0.5) * 5;
    g.set(n % 2 ? '#b5edff' : '#92d4fe', 145).push().mv(x, 0.027, z).rot(0, k.rnd() * 0.32 - 0.16).ball(0.17 + k.rnd() * 0.64, 0.007, 0.06, 6).pop();
  }
  for (let n = 0; n < 18; n++) {
    g.set(n % 2 ? '#eaa573' : '#eeaf7b', 146 + n % 2, PAT.wood).push().mv(0, -0.065, 15.8 + n * 0.56);
    brick(g, 5.3 + k.rnd() * 0.1, 0.24, 0.548).pop();
  }
  const lamp = P.lantern();
  for (const x of [-2.52, 2.52]) {
    g.ink(rosewood, PAT.wood).limb([x, 0.98, 15.66], [x, 0.98, 25.56], 0.099);
    for (let i = 0; i < 5; i++) {
      const z = 15.79 + i * 2.36, h = i === 0 ? 2.42 : 1.15;
      g.ink(rosewood, PAT.wood).limb([x, 0, z], [x, h, z], 0.15, 0.13, 7);
      g.ink(gold).push().mv(x, h, z).ball(0.19, 0.18, 0.19, 8).pop();
      k.solid({ x, z, r: 0.49 });
    }
    stamp(g, lamp, x, 2.88, 15.79, 0.85);
    k.lamp(x, 15.79, 2.7, 5.8);
  }
  k.spot('bridge', 0, 21.2, 1.66);
}

function gardens(k: Kit, g: Geo) {
  const shrubs = new Geo().from(192);
  const bush = (x: number, z: number, a: number, h: number, n: number) => {
    const hue = ['#48ad99', '#3b9e96', '#4bbda3', '#50c799'][n % 4];
    shrubs.push().mv(x, 0, z).rot(0, a);
    shrubs.set(hue, 183 + n % 4).push().mv(0, h * 0.44, 0).ball(1.62, h * 0.58, 1.15, 9).pop();
    for (const s of [-1, 1]) {
      shrubs.set(hue, 183 + n % 4).push().mv(s * 0.69, h * 0.68, -0.21).ball(0.89, h * 0.36, 0.85, 8).pop();
      shrubs.set(n % 3 ? '#fff1be' : '#ff9dc6', 198).push().mv(s * 0.52, h * 0.77, -0.97).ball(0.14, 0.16, 0.14, 6).pop();
    }
    shrubs.pop();
    k.solid({ x, z, r: 1.13, soft: true });
  };
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30, x = 20 * Math.sin(a), z = 20 * Math.cos(a);
    if ((z > 0 && Math.abs(x) < 3.8) || exits.some(e => Math.hypot(e.x - x, e.z - z) < 3.85)) continue;
    const dip = Math.abs(z - 8.2) < 2.8;
    bush(x, z, a, dip ? 0.97 : 2.18 + 0.52 * k.rnd(), i);
    if (dip) bush(x * 1.1, z * 1.1, a, 2.2, i + 3);
  }
  k.add(shrubs);
  const tree = W.tree(1), tuft = W.tuft(), bloom = W.flower();
  // Keep the sightline across the bridge clear, including the portrait camera.
  for (const [x, z, a, r, s] of scatter(26, 7, { x: 0, z: 0, r: 39 }, (x, z) =>
    Math.hypot(x, z) > 25 && Math.abs(z - 21) > 6 && !(z > 15 && Math.abs(x) < 18))) {
    stamp(g, tree, x, 0, z, 1.25 + s * 0.96, r * 6, W.TREE_COLOURS[Math.floor(5 * a)]);
  }
  for (let n = 0; n < 30; n++) {
    const a = n * Math.PI / 15, x = 49 * Math.cos(a), z = 49 * Math.sin(a);
    g.set(['#ac83d6', '#997ddd', '#998cea'][n % 3], 170 + n % 3).push().mv(x, -1, z).ball(9, 7 + 12 * k.rnd(), 9, 12).pop();
  }
  for (const [x, z, a, r, s] of scatter(490, 99, { x: 0, z: 0, r: 22 }, (x, z) => z < 17 && k.world.toPath(x, z) > 1.94)) {
    if (a < 0.16) stamp(g, bloom, x, 0, z, 0.8 + 0.78 * s, r - 0.5, W.FLOWER_COLOURS[Math.floor(4 * s)]);
    else stamp(g, tuft, x, 0, z, 0.6 + 0.6 * s, 6 * r, a < 0.55 ? '#7ce5c4' : '#84a7eb');
  }
}

function buttonStreet(k: Kit, g: Geo) {
  const a = P.buttonHouse('#ffd09d', '#f97285'), b = P.buttonHouse('#ffc5d5', '#9a75d7');
  for (const s of [-1, 1]) {
    k.many(s === 1 ? a : b, [
      { x: s * 4.8, z: -10, r: -s * 1.15, s: 1.04, col: '#ffffff' },
      { x: -s * 4.43, z: -14.84, r: s * 0.76, s: 0.96, col: '#ffffff' },
    ], { ducks: true });
    for (const [x, z] of [[4.8, -10], [4.43, -14.84]]) k.solid({ x: s * x, z, r: 1.86, soft: true });
  }
  // A closed end with an empty lantern hook. No gate, even behind the wall.
  g.ink('#ae687e').push().mv(0, 1.23, -18.78).box(7.1, 2.46, 0.61, 0.14, 1).pop();
  for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) {
    g.ink((i + j) % 2 ? '#dc8c8c' : '#eea187').push().mv(i * 1.4 + (j % 2 ? 0.32 : -0.32), 0.24 + 0.48 * j, -18.52);
    brick(g, 1.366, 0.445, 0.21).pop();
  }
  g.ink(cream).push().mv(0, 2.49, -18.7).box(7.79, 0.22, 1, 0.08, 1).pop();
  g.ink(rosewood, PAT.wood).limb([0, 0, -18.15], [0, 4.67, -18.15], 0.13);
  g.ink(gold).tube([[0, 4.33, -18.15], [0, 4.7, -17.66], [0, 4.54, -17.18], [0, 4.14, -17.16]], 0.087, 8, 5);
  for (const x of [-3, -1.5, 0, 1.5, 3]) k.solid({ x, z: -18.6, r: 0.64 });
  g.push().mv(-2.65, 0, -7.75).rot(0, 0.12);
  k.signs.post(g, 'BUTTON ST', 2.64, 2.36);
  g.pop();
  k.solid({ x: -2.65, z: -7.75, r: 0.15 });
  k.spot('button-end', 0, -16.75, 2.12);
}

export function town(k: Kit) {
  const g = new Geo().from(61);
  const cottages = [[-10.95, 4.22, 0.71], [9.6, 7.96, -0.92], [-7.73, 10.84, 1.78], [6.46, 12.7, -1.85], [-10.23, -10.15, 0.38], [10.8, -9.6, -0.34]];
  k.ground({
    size: 92, edge: { x: 0, z: 0, r: 22.93 }, width: 1.75,
    paths: [
      [[0, -16], [0, -5], [0, 7], [0, 29]],
      [[-14.5, -5.86], [-8, -5.3], [0, -5], [6.1, -4.8], [13.8, -4.18]],
      [[-8.6, 5.24], [-3.3, 5.26], [0, 5.68], [7.85, 7.3]],
    ],
    darks: [
      ...cottages.map(([x, z]) => ({ x, z, r: 2.54 })),
      ...[-1, 1].flatMap(s => [10, 15].map(d => ({ x: 4.6 * s, z: -d, r: 2.26 }))),
      { x: 12.6, z: 1.46, r: 3.1 }, { x: -3.87, z: 2.4, r: 1.6, rz: 0.75 },
    ],
  });
  gardens(k, g);
  bridge(k, g);
  buttonStreet(k, g);
  const house = new Geo();
  Town.house(house, '#ffedc7', '#e99092', 104, { lit: true });
  k.many(house, cottages.map(([x, z, r], i) => ({ x, z, r, s: i % 2 ? 0.79 : 0.87, col: ['#ffffff', '#ffd2eb', '#d9e6ff'][i % 3] })), { ducks: true });
  for (const [x, z] of cottages) k.solid({ x, z, r: 2.14, soft: true });
  for (const x of [-6.18, -10.9, -15.62]) {
    const z = -2.5 - 0.05 * x;
    W.put(g, x, 0, z, q => Town.streetLamp(q, 153, true), 0.89, 2.88);
    k.lamp(x, z - 0.85, 4.45, 5.92);
    k.solid({ x, z, r: 0.25 });
  }
  const oven = k.add(P.bakery(k.signs), { x: 12.6, z: 1.46, yaw: -0.69, solid: 2.78 });
  // The tallest building can stand directly in front of the bed at the east gap.
  // When it does, lower the whole facade and chimney together.
  const steam = Array.from({ length: 5 }, () => {
    const puff = new Geo().set('#fff3eb', 189).ball(0.45, 0.38, 0.43, 8);
    const mesh = k.add(puff);
    oven.add(mesh);
    return mesh;
  });
  const chimes = exits.map(e => {
    const x = e.x * 0.955, z = e.z;
    g.ink(rosewood, PAT.wood).limb([x, 0, z - 2.78], [x, 4.3, z - 2.78], 0.135, 0.104);
    g.ink(gold).limb([x, 4.14, z - 2.94], [x, 4.14, z - 0.52], 0.074);
    g.ink(cream).limb([x, 4.1, z - 1.24], [x, 3.94, z - 1.24], 0.036);
    k.solid({ x, z: z - 2.78, r: 0.16 });
    return k.add(P.chime(), { x, y: 3.62, z: z - 1.24 });
  });
  k.add(g);
  const look = V(), building = V();
  return (dt: number, t: number) => {
    const { bed } = k;
    look.copy(k.gfx.cam.position).sub(bed.g.position);
    building.copy(oven.position).sub(bed.g.position);
    const near = building.dot(look) > 0 && building.cross(look).lengthSq() < 21 * look.lengthSq();
    oven.scale.y += ((near ? 0.17 : 1) - oven.scale.y) * ease(7, dt);
    const motion = k.calm ? 0 : 1;
    for (let i = 0; i < steam.length; i++) {
      const puff = steam[i], p = (i / steam.length + t * 0.32 * motion) % 1;
      puff.position.set(1.64 + p * p * 1.82, 5.58 + p * 3.52, -1.38 + 0.19 * Math.sin(p * Math.PI * 2));
      puff.scale.setScalar(Math.sin(Math.PI * p) * (0.49 + p * 1.08));
    }
    for (const bell of chimes) bell.rotation.z = Math.sin(2.95 * t + bell.position.x) * 0.18 * motion;
  };
}
