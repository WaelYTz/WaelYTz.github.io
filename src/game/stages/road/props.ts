import { ARCH, Geo, PAT, type P3 } from '../../gfx/geo';
import { brick } from '../../gfx/props-c';
import * as Town from '../../gfx/props-town';
import * as W from '../../gfx/things';

const PI = Math.PI, golden = '#ffcf50', ivory = '#fff3d7', midnight = '#3b3369', glow = '#ffea9d';

// The loaf on the roof can be spotted from the far side of the village.
export function bakery(signs: W.Signs) {
  const g = new Geo().from(82);
  g.ink('#ffce92').push().mv(0, 1.9, 0).box(4.65, 3.8, 4, 0.16, 2).pop();
  g.ink('#b95b68').push().mv(0, 3.95, 0).box(5.26, 1.25, 4.62, 0.61, 3, 0.19).pop();
  g.ink('#fff0bf').push().mv(0, 3.62, 0).box(5.19, 0.24, 4.6, 0.1, 2).pop();
  g.ink('#b95b68').push().mv(1.64, 4.82, -1.38).box(0.64, 1.55, 0.67, 0.09, 1).pop();
  g.ink('#ef9b78').push().mv(1.64, 5.46, -1.38).box(0.84, 0.33, 0.87, 0.09, 1).pop();

  // A pretzel with two loops, flaky crust and a little salt.
  g.push().mv(0, 5.61, 0.27).rot(0.08, 0, -0.08);
  const crust: P3[] = [
    [-1.46, -0.65, 0.27], [0.8, 1.07, 0.19], [1.72, 0.35, 0], [1.24, -0.71, 0],
    [0, -0.99, 0], [-1.24, -0.71, 0], [-1.72, 0.35, 0], [-0.8, 1.07, 0], [1.46, -0.65, -0.22],
  ];
  g.ink('#ef923e').tube(crust, 0.275, 11, 6);
  for (const s of [-1, 1]) {
    g.ink(golden).push().mv(s * 1.46, -0.65, -s * 0.24).ball(0.277, 0.26, 0.26, 9).pop();
    for (const [x, y] of [[0.58, 1.02], [1.06, 1.01], [1.59, 0.68], [0.26, -1], [0.9, -0.82]]) {
      g.ink(ivory).push().mv(s * x, y, x < 1.4 && y > 0 && s === 1 ? 0.46 : 0.26).rot(0.4, y, x);
      brick(g, 0.105, 0.11, 0.1);
      g.pop();
    }
  }
  g.pop();
  g.push().mv(0, 3.98, 2.49);
  signs.board(g, 'BAKERY', 3.29);
  g.pop();
  g.ink('#9c5064', PAT.wood).push().mv(-1.36, 0, 2.05).slab(ARCH(1.33, 2.35), 0.18, 0.05, 24, [0, 1.06]).pop();
  g.ink(glow, PAT.glow).push().mv(-1.36, 1.65, 2.16).ball(0.35, 0.35, 0.06, 14).pop();
  g.ink(golden).push().mv(-0.99, 0.88, 2.19).ball(0.09, 0.09, 0.09, 8).pop();
  g.ink(midnight).push().mv(0.85, 1.73, 2.03).box(2.42, 1.68, 0.12, 0.06, 1).pop();
  g.ink(glow, PAT.glow).push().mv(0.85, 1.73, 2.08).box(2.26, 1.55, 0.08, 0.04, 1).pop();
  g.ink('#a95c54', PAT.wood).push().mv(0.85, 0.88, 2.3).box(2.58, 0.21, 0.91, 0.08, 1).pop();
  for (let i = 0; i < 3; i++) {
    g.push().mv(0.11 + i * 0.725, 1.23, 2.28).rot(-0.18, 0.1, 0);
    g.ink('#f4aa46').ball(0.36, 0.34, 0.35, 10);
    for (const s of [-1, 1]) g.ink(ivory).line([[0.19 * s, 0.28, 0.08], [0.1 * s, 0.25, 0.22], [0, 0.19, 0.3]], 0.022);
    g.pop();
  }
  for (let i = 0; i < 9; i++) {
    g.push().mv((i - 4) * 0.51, 2.88, 2.39);
    g.ink(i % 2 === 0 ? '#ff6683' : ivory).push().rot(0.45).box(0.535, 0.17, 1.19, 0.085, 1).pop();
    g.push().mv(0, -0.29, 0.52).ball(0.263, 0.26, 0.12, 9).pop().pop();
  }
  return g;
}

// The windows along Button Street are the only round ones.
export function buttonHouse(wall: string, roof: string) {
  const g = new Geo().from(133);
  g.ink(wall).lathe([[0.001, 0], [1.85, 0], [1.85, 3.57], [1.58, 3.9], [0.001, 3.9]], 24);
  g.ink(roof).lathe([[0.001, 3.56], [2.19, 3.56], [2.29, 3.69], [2.16, 3.89], [1.28, 4.88], [0.001, 5.11]], 24);
  g.ink(ivory).lathe([[2.21, 3.69], [2.29, 3.77], [2.15, 3.91]], 24);
  g.push().mv(0, 5.28, 0).rot(1.11, 0, 0.22);
  W.button(g, golden, 165, 0.78);
  g.pop();
  g.ink('#8f5373', PAT.wood).push().mv(0, 0, 1.8).slab(ARCH(1.19, 1.9), 0.2, 0.06, 18, [0, 0.81]).pop();
  g.ink(golden).push().mv(0.35, 0.94, 1.94).ball(0.09, 0.09, 0.09, 8).pop();
  for (const [y, a, scale] of [[2.72, 0, 1.2], [1.64, 1.05, 1], [1.64, -1.05, 1], [1.64, 2.24, 1], [1.64, -2.24, 1]]) {
    g.push().rot(0, a).mv(0, y, 1.81).sc(scale);
    g.ink(ivory).push().rot(PI / 2).lathe([[0.001, -0.1], [0.56, -0.1], [0.58, 0.02], [0.48, 0.1], [0, 0.1]], 14).pop();
    g.ink(glow, PAT.glow).push().mv(0, 0, 0.09).ball(0.42, 0.42, 0.06, 12).pop();
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      g.ink('#ed8f61').push().mv(s * 0.16, t * 0.16, 0.144).ball(0.063, 0.067, 0.021, 6).pop();
    }
    g.pop();
  }
  return g;
}

export function heron() {
  const g = new Geo().from(190);
  Town.heron(g, 176);
  g.ink('#5065a8').push().mv(0, 3.59, 0.68).rot(0, 0, -0.12).ball(0.31, 0.11, 0.25, 10).pop();
  g.ink('#7f94da').push().mv(0, 3.61, 0.9).ball(0.25, 0.035, 0.19, 8).pop();
  for (const s of [-1, 1]) {
    g.ink('#7c88c9').limb([s * 0.38, 1.9, 0], [s * 0.58, 1.55, 0.57], 0.083, 0.055);
    g.ink('#ffffff').push().mv(s * 0.58, 1.55, 0.59).ball(0.13, 0.16, 0.13, 10).pop();
    g.ink('#ffffff').push().mv(s * 0.49, 1.63, 0.58).ball(0.075, 0.085, 0.075, 8).pop();
    g.ink('#f35d83').push().mv(s * 0.12, 2.31, 0.88).rot(0, 0, s * 0.18).ball(0.14, 0.1, 0.05, 9).pop();
  }
  g.push().mv(0.45, 2.6, 0.68).rot(0.12, 0, -2.97).sc(0.155);
  W.pencil(g);
  g.pop();
  return g;
}

export function letterbox() {
  const g = new Geo().from(185);
  Town.letterbox(g, 174);
  W.sleepyFace(g, 0.17, 1.66, 0.389, 179, 1.12);
  g.ink(ivory).push().mv(0, 1.42, 0.51).rot(-0.41, 0, 0.11).box(0.41, 0.21, 0.05, 0.02, 1).pop();
  g.ink('#c4425d').line([[-0.19, 1.49, 0.51], [0, 1.37, 0.567], [0.17, 1.53, 0.51]], 0.012);
  return g;
}

export function easel() {
  const g = new Geo().from(201);
  for (const s of [-1, 1]) g.ink('#9d5b65', PAT.wood).limb([s * 1.05, 0, -0.12], [s * 0.49, 3.33, -0.19], 0.09);
  g.ink('#9d5b65', PAT.wood).limb([0, 0, -1.12], [0, 2.53, -0.13], 0.09);
  g.ink('#f3b977', PAT.wood).push().mv(0, 1.95, 0).box(3.25, 3.32, 0.13, 0.058, 1).pop();
  g.ink('#5d538d').push().mv(0, 1.95, 0.07).box(3.02, 3.09, 0.04, 0.02, 1).pop();
  g.ink('#a8ecbd').push().mv(0, 1.95, 0.118).rot(PI / 2).lathe([[1.23, 0], [1.145, 0.006]], 36).pop();
  g.ink('#c3a0f3').line([[0, 0.61, 0.13], [0, 1.72, 0.13], [0, 2.99, 0.13]], 0.05);
  for (const s of [-1, 1]) {
    g.ink('#ffbc69').push().mv(s * 0.49, 2.6, 0.13).box(0.24, 0.32, 0.035, 0.01, 1).pop();
    g.ink('#ff9ec2').push().mv(s * 0.62, 1.47, 0.13).box(0.36, 0.22, 0.035, 0.01, 1).pop();
  }
  g.ink('#f3b977', PAT.wood).push().mv(0, 0.35, 0.19).box(3.27, 0.14, 0.38, 0.05, 1).pop();
  g.ink(ivory).limb([0.77, 0.48, 0.23], [1.08, 0.48, 0.24], 0.052);
  return g;
}

export function chime() {
  const g = new Geo().from(64);
  g.ink('#fdd069').lathe([[0, -0.02], [0.64, -0.04], [0.48, 0.25], [0, 0.4]], 14);
  for (let j = 0; j < 5; j++) {
    const a = j * 2 * PI / 5, l = 0.57 + j * 0.11;
    g.push().mv(0.42 * Math.cos(a), 0, 0.42 * Math.sin(a));
    g.ink(ivory).limb([0, 0.07, 0], [0, -0.38, 0], 0.017, 0.017, 4);
    g.ink(j % 2 ? '#9bfff3' : '#ffe68e', PAT.glow).lathe([[0, -l - 0.23], [0.066, -l - 0.23], [0.081, -0.34], [0, -0.34]], 7);
    g.pop();
  }
  g.ink(ivory).limb([0, -0.01, 0], [0, -1.42, 0], 0.016);
  g.ink(golden).push().mv(0, -1.44, 0).star(0.24).pop();
  return g;
}

export function lantern() {
  const g = new Geo().from(86);
  g.ink('#ffb642').lathe([[0.001, 0.6], [0.44, 0.52], [0.56, 0.41], [0.66, 0.51], [0.11, 0.85], [0.001, 0.88]], 8);
  g.ink(glow, PAT.glow).lathe([[0, -0.47], [0.34, -0.39], [0.47, 0.41], [0, 0.46]], 8);
  g.ink('#e79c52').lathe([[0.001, -0.54], [0.41, -0.44], [0.41, -0.37], [0, -0.37]], 8);
  for (let i = 0; i < 4; i++) {
    g.push().rot(0, PI * i / 2);
    g.ink('#bf6a63').limb([0, 0.4, 0.47], [0, -0.4, 0.35], 0.045, 0.032, 5).pop();
  }
  return g;
}

export function sleeper(colour: string) {
  const g = new Geo().from(110);
  g.ink('#ffe8a8', PAT.glow).push().mv(0, 0.36, 0).ball(0.35, 0.37, 0.35, 12).pop();
  for (const s of [-1, 1]) {
    g.ink(midnight, PAT.glow).push().mv(s * 0.13, 0.4, 0.319).ball(0.029, 0.058, 0.023, 6).pop();
    g.ink(colour).push().mv(s * 0.13, 0.048, 0.08).ball(0.085, 0.067, 0.12, 7).pop();
  }
  g.ink(colour, PAT.stripes).tube([[0, 0.57, 0], [0, 0.81, -0.04], [0.11, 1, -0.28], [0.2, 0.91, -0.53]], (v) => 0.31 * (1 - v) + 0.035, 9, 3);
  g.ink(ivory).push().mv(0, 0.61, 0).ball(0.38, 0.097, 0.38, 10).pop();
  g.ink(ivory).push().mv(0.2, 0.91, -0.53).ball(0.11, 0.11, 0.11, 8).pop();
  return g;
}
