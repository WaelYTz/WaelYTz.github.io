import { Geo, PAT, type P3 } from '../../gfx/geo';
import { blob, brick } from '../../gfx/props-c';
import { LINE, sleepyFace } from '../../gfx/things';
import * as Town from '../../gfx/props-town';

const PI = Math.PI, gold = '#ffcb4c', cream = '#fff6da', green = '#84ffb5';
export const colours = ['#ff7d9b', '#ffb06b', '#bda0ff', '#8cdedf', '#ffde69', '#fff3cc'];
const trim = ['#bc416e', '#c06a52', '#7655b7', '#4c8aa7', '#d4853b', '#ce7874'];

// Little sleeping cushions in wheeled baskets. One carries an emergency light.
export function cart(n: number, lamp = false) {
  const g = new Geo().from(30);
  for (const s of [-1, 1]) for (const z of [-0.45, 0.45]) {
    g.push().mv(s * 0.56, 0.24, z).rot(0, 0, PI / 2);
    g.ink(LINE).lathe([[0, -0.1], [0.2, -0.1], [0.24, 0], [0.2, 0.1], [0, 0.1]], 9);
    g.ink(gold).push().mv(0, -s * 0.1, 0).ball(0.11, 0.03, 0.11, 7).pop().pop();
  }
  g.ink(trim[n]).push().mv(0, 0.45, 0).box(1.25, 0.3, 1.55, 0.13, 1).pop();
  g.ink(colours[n]).push().mv(0, 0.56, 0).box(1.37, 0.14, 1.59, 0.06, 1).pop();
  g.ink(colours[n]).push().mv(0, 0.81, 0).rot(-0.32, 0.06, 0.05).box(1.23, 0.65, 1.2, 0.28, 2, 0.1).pop();
  for (const s of [-1, 1]) {
    g.ink(cream).push().mv(s * 0.49, 1.16, -0.35).rot(0.15, 0, -s * 0.42).ball(0.13, 0.22, 0.12, 8).pop();
    g.ink('#ff8da8').push().mv(s * 0.36, 0.88, 0.592).ball(0.09, 0.05, 0.035, 7).pop();
  }
  g.push().mv(0, 0.87, 0.591).rot(-0.46);
  sleepyFace(g, 0.22, 0.11, 0, 59, 1.4);
  g.ink(LINE, PAT.glow).push().mv(0, -0.024, 0.05).ball(0.041, 0.055, 0.03, 6).pop().pop();
  if (lamp) {
    g.ink('#4476ee').push().mv(0, 1.17, 0).lathe([[0, 0], [0.47, 0], [0.44, 0.16], [0, 0.16]], 14).pop();
    g.ink('#4edfff', PAT.glow).push().mv(0, 1.38, 0).ball(0.39, 0.53, 0.39).pop();
    g.ink('#ffffff', PAT.glow).push().mv(0.12, 1.61, 0.28).ball(0.11, 0.14, 0.08, 8).pop();
  }
  return g.add(blob(0.74, 0.85, '#382763', 0.016));
}

// Each road is a strip of sewn ribbon. The centre is the axle of a music box.
export function ribbon(n: number) {
  const g = new Geo().from(85);
  g.ink('#514583').push().mv(0, 0.03, -7.3).box(4.3, 0.07, 14.6, 0.035, 1).pop();
  for (const s of [-1, 1]) {
    g.ink(colours[n]).push().mv(s * 2, 0.058, -7.3).box(0.38, 0.07, 14.6, 0.035, 1).pop();
    g.ink(cream);
    for (let i = 0; i < 22; i++) {
      g.push().mv(s * 2, 0.103, -0.35 - i * 0.655).rot(0, s * 0.05, 0);
      brick(g, 0.072, 0.02, 0.34);
      g.pop();
    }
  }
  g.ink('#ccbeff');
  for (let i = 0; i < 11; i++) {
    g.push().mv(0, 0.083, -0.4 - i * 1.28);
    brick(g, 0.095, 0.02, 0.58);
    g.pop();
  }
  for (let i = 0; i < 6; i++) {
    g.push().mv(-1.54 + i * 0.61, 0.086, -1.05);
    brick(g, 0.31, 0.02, 0.88);
    g.pop();
  }
  return g;
}

export function roller(n: number) {
  const g = new Geo().from(94);
  g.rot(0, 0, PI / 2).ink(colours[n], PAT.stripes).lathe([[0, -2.18], [0.65, -2.18], [0.65, 2.18], [0, 2.18]]);
  for (const s of [-1, 1]) {
    g.ink(cream).push().mv(0, s * 2.25, 0).lathe([[0, -0.13], [0.84, -0.13], [0.93, 0], [0.84, 0.13], [0, 0.13]]).pop();
    g.ink(gold).push().mv(0, s * 2.48, 0).ball(0.26, 0.24, 0.26, 8).pop();
    g.ink(trim[n]).push().mv(0, s * 1.65, 0).lathe([[0.67, -0.15], [0.68, 0.15]]).pop();
  }
  return g;
}

export function stand() {
  const g = new Geo().from(100);
  g.ink('#472e72').lathe([[0, -0.95], [2.74, -0.95], [2.63, -0.52], [2.47, -0.36], [2.31, -0.02], [0, -0.02]], 52);
  g.ink('#e68344').lathe([[2.69, -0.75], [2.77, -0.68], [2.75, -0.54], [2.5, -0.51]], 52);
  g.ink(gold).lathe([[2.28, -0.35], [2.56, -0.28], [2.58, -0.04], [2.42, 0.08], [2.21, 0.06], [2.12, -0.06]], 52);
  g.ink('#fff1bd').lathe([[2.28, -0.1], [2.21, 0.016], [0, 0.016]], 52);
  for (let i = 0; i < 20; i++) {
    g.push().rot(0, i * PI / 10, 0).mv(0, 0.04, 1.93);
    g.set(i % 5 === 0 ? '#c05b82' : '#e3a85b', 106).ball(0.1, 0.04, i % 5 === 0 ? 0.26 : 0.15, 7).pop();
  }
  g.ink('#ff8979').rot(-PI / 2).star(1.3, 0.048);
  return g;
}

export function pointer() {
  const g = new Geo().from(115);
  for (const s of [-1, 1]) {
    g.ink('#285460').limb([0, 0, -3.33], [s * 0.73, 0, -2.55], 0.22, 0.21, 8);
    g.ink(green, PAT.glow).limb([0, 0.14, -3.33], [s * 0.73, 0.14, -2.55], 0.19, 0.17, 8);
  }
  return g;
}

export function signal() {
  const g = new Geo().from(120);
  for (const s of [-1, 1]) g.ink(green, PAT.glow).push().mv(s * 1.69, 0.12, -8.88).box(0.14, 0.06, 10.6, 0.03, 1).pop();
  g.ink(green, PAT.glow).push().mv(0, 0.126, -3.45).box(3.53, 0.055, 0.21, 0.026, 1).pop();
  return g;
}

export function beacon() {
  const g = new Geo().from(126);
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4;
    g.push().rot(0, a, 0).ink('#81eeff', PAT.glow).limb([0, 0, 0.71], [0, 0, 1.27], 0.11, 0.05, 6).pop();
  }
  return g;
}

export function tock() {
  const g = new Geo().from(130);
  Town.tock(g, 128);
  const bell: P3[] = [[-0.62, 0.48, 0.83], [0, 0.39, 0.89], [0.62, 0.48, 0.83]];
  g.ink(gold).line(bell, 0.034);
  for (const s of [-1, 1]) {
    g.ink('#ff8399').push().mv(s * 0.48, 0.88, 0.73).ball(0.11, 0.056, 0.043, 8).pop();
    g.ink('#522753').push().mv(s * 0.79, 1.14, 0.12).rot(0.3, 0, 0.34 * s).ball(0.12, 0.37, 0.33, 9).pop();
  }
  g.ink('#e75573').push().mv(0, 1.64, 0.57).box(0.87, 0.27, 0.18, 0.09, 2).pop();
  g.ink(cream).push().mv(0, 1.67, 0.68).ball(0.1, 0.1, 0.05, 8).pop();
  return g;
}

export function pendulum() {
  const g = new Geo().from(145);
  g.ink('#482e6e').limb([0, 0, 0], [0, 1.4, -0.17], 0.055);
  g.ink(gold).push().mv(0, 1.37, -0.14).star(0.33).pop();
  return g;
}
