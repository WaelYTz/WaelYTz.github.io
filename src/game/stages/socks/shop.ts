// A midnight laundry. Each garment hangs by its cuff, so the very same mesh
// can swing on a peg, glide to a customer, and go back on the line.
import { Group } from 'three';
import { Geo, HEART, PAT, V, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import * as W from '../../gfx/things';
import type { Kit } from '../kit';

const paper = '#fff8df', rose = '#ff6686', sunshine = '#ffcf49', mint = '#52e6c8', ink = W.LINE;
const mesh = (g: Geo) => g.mesh(INK.solid);
const sides = [-1, 1];

export type Item = 'grey' | 'felt' | 'long' | 'pair' | 'help' | 'slippers' | 'stripes';
export const labels = {
  grey: 'Grey', felt: 'Felt ×4', long: 'One', pair: 'Pair', help: 'Ask', slippers: 'Soft', stripes: 'Stripes',
};

function eyes(g: Geo, x: number, y: number, z: number, size = 1) {
  for (const s of sides) {
    g.push().mv(s * x, y, z).sc(size);
    g.ink(ink, PAT.glow).ball(.068, .113, .043, 9);
    g.ink(paper, PAT.glow).push().mv(-.016, .05, .035).ball(.02, .025, .012, 7).pop();
    g.ink('#ff938d').push().mv(s * .12, -.122, -.034).ball(.082, .04, .028, 9).pop();
    g.pop();
  }
}

function smile(g: Geo, x: number, y: number, z: number, w = .1) {
  g.ink(ink, PAT.glow).line([[x - w, y, z], [x, y - w * .42, z], [x + w, y, z]], .022);
}

function stocking(g: Geo, col: string, trim: string, len: number, pattern: number = PAT.plain) {
  const pts: P3[] = [[0, -.09, 0], [0, -.5 * len, 0], [.025, -len + .12, 0], [.13, -len, 0], [.52, -len - .09, 0]];
  g.ink(col, pattern).sc(1, 1, .76).tube(pts, v => .325 - .073 * v, 12, 4);
  g.ink(trim).push().mv(0, -.147, 0).box(.764, .295, .7, .12, 2).pop();
  g.push().mv(.52, -len - .09, 0).rot(0, 0, -.2).ball(.231, .259, .253, 12).pop();
  g.push().mv(-.084, -len, 0).ball(.237, .247, .247, 11).pop();
}

export function garment(id: Item) {
  const g = new Geo().from(88);
  switch (id) {
    case 'grey':
      stocking(g, '#abb1c9', '#797a96', 1.21);
      // This one is convinced it has already won.
      for (const s of sides) {
        g.ink(ink, PAT.glow).line([[s * .06, -.55, .308], [s * .12, -.58, .292], [s * .22, -.534, .216]], .025);
        g.line([[s * .082, -.416, .32], [s * .142, -.382, .29], [s * .209, -.397, .244]], .021);
      }
      smile(g, 0, -.674, .318, .086);
      g.ink(sunshine).push().mv(.22, -.198, .333).rot(0, .09, -.15).star(.172).pop();
      break;
    case 'felt':
      for (const x of sides) for (const y of [0, 1]) {
        g.push().mv(.31 * x, -.79 * y, -.04 * y).rot(0, 0, -.075 * x).sc(.62);
        stocking(g, '#ff9578', paper, .71, PAT.dots); g.pop();
      }
      break;
    case 'pair':
      for (const s of sides) {
        g.push().mv(.3 * s, s * .065 - .06, s * .06).rot(0, 0, .12 * s).sc(.79);
        stocking(g, '#aa80ff', paper, 1.25, PAT.check);
        g.ink('#ffafdb').push().mv(0, -.59, .303).slab(HEART(.38), .052, .022, 25).pop();
        g.pop();
      }
      break;
    case 'long':
      stocking(g, mint, sunshine, 1.81, PAT.stripes);
      break;
    case 'stripes':
      stocking(g, rose, paper, 1.24, PAT.stripes);
      break;
    case 'slippers':
      for (const s of sides) {
        g.push().mv(.313 * s, -.78, 0).rot(.36, .27, .077 * s);
        g.ink(paper).ball(.307, .784, .139, 14);
        g.ink('#6fd3ff').push().mv(0, -.282, .128).ball(.328, .516, .283, 14).pop();
        g.ink(paper).push().mv(0, -.197, .381).ball(.152, .15, .138, 11).pop();
        g.pop();
      }
      break;
    case 'help':
      g.ink('#8755b9').limb([0, 0, 0], [0, -.46, 0], .063);
      g.ink(rose).push().mv(0, -.4, 0).ball(.193, .2, .194, 10).pop();
      g.ink('#e48e2c').push().mv(0, -1.253, 0).ball(.19, .19, .19, 11).pop();
      g.ink(sunshine).lathe([[.001, -.42], [.23, -.46], [.36, -.58], [.413, -.75], [.47, -1.04], [.56, -1.13], [.56, -1.22], [.001, -1.22]], 16);
      g.ink(paper, PAT.glow).push().mv(-.232, -.72, .319).ball(.067, .104, .058, 9).pop();
      break;
  }
  return mesh(g);
}

export function peg(k: Kit, id: Item) {
  const g = new Geo().from(58);
  for (const s of sides) g.ink('#edb280', PAT.wood).push().mv(0, .015, s * .076).rot(.15 * s, 0, -.125).box(.14, .45, .084, .03, 1).pop();
  g.ink('#9b5c73').push().mv(0, .08, .121).ball(.052, .052, .036, 8).pop();
  g.ink(paper).push().mv(0, .422, 0).rot(0, 0, -.047).box(1.52, .62, .065, .044, 2);
  k.signs.letters(g, labels[id], 1.337, .043); g.pop();
  return mesh(g);
}

export function chair() {
  const g = new Geo(), root = new Group();
  const legs: { knee: Group; shoe: ReturnType<typeof mesh>; phase: number }[] = [];
  g.ink('#ec8e45', PAT.wood).push().mv(0, .969, 0).box(1.553, .219, 1.398, .086, 2).pop();
  g.ink(rose, PAT.check).push().mv(0, 1.143, .097).box(1.547, .227, 1.207, .135, 2, .082).pop();
  for (const s of sides) {
    g.ink('#efad69', PAT.wood).limb([s * .638, .97, -.539], [s * .638, 2.376, -.769], .102, .124);
    g.ink(sunshine).push().mv(s * .639, 2.407, -.779).ball(.141, .154, .145, 12).pop();
  }
  g.ink('#ffcf89', PAT.wood).push().mv(0, 1.931, -.628).rot(-.161);
  g.box(1.528, .972, .247, .114, 3);
  eyes(g, .272, .062, .128, 1.18);
  g.ink(ink, PAT.glow);
  for (const s of sides) g.line([[s * .171, .298, .139], [s * .282, .252, .14], [s * .377, .264, .137]], .025);
  smile(g, 0, -.073, .138);
  g.ink(rose).push().mv(0, .456, .135).slab(HEART(.373), .093, .032, 28).pop();
  g.pop();
  root.add(mesh(g));
  for (const x of sides) for (const z of sides) {
    const knee = new Group();
    knee.position.set(.619 * x, .929, .531 * z);
    knee.add(mesh(new Geo().ink('#e49e69', PAT.wood).limb([0, 0, 0], [x * .066, -.833, z * .063], .108, .097)));
    const sock = new Geo().ink('#ff9578', PAT.dots);
    sock.push().mv(x * .066, -.802, z * .063 + .047).ball(.176, .138, .24, 13).pop();
    sock.ink(paper).push().mv(x * .066, -.657, z * .063).ball(.147, .073, .146, 11).pop();
    const shoe = mesh(sock); knee.add(shoe); root.add(knee);
    legs.push({ knee, shoe, phase: x * z });
  }
  return {
    root, fit(on: boolean) { for (const l of legs) l.shoe.visible = on; },
    tick(t: number, walking: boolean) {
      for (const l of legs) l.knee.rotation.x = walking ? l.phase * Math.sin(t * 18) * .45 : 0;
    },
  };
}

export function flamingo() {
  const root = new Group(), g = new Geo(), body = '#ff8caf', leg = '#f88757';
  g.ink(leg).limb([0, .137, 0], [-.102, 1.045, .096], .066, .076).limb([-.102, 1.045, .096], [0, 1.906, 0], .076, .085);
  g.ink(leg).push().mv(.044, .113, .116).ball(.243, .112, .335, 13).pop();
  g.ink(body).push().mv(0, 2.072, -.146).rot(.16).ball(.688, .591, .96, 18).pop();
  for (const s of sides) {
    g.ink('#eb527e').push().mv(.509 * s, 2.092, -.288).rot(.172, -.204 * s, 0).ball(.212, .398, .734, 14).pop();
    for (let i = 0; i < 2; i++) {
      g.ink(body).push().mv(.628 * s, 2.124 - .187 * i, -.461).rot(.368, .065 * s, 0).ball(.102, .109, .37, 10).pop();
    }
  }
  g.ink(body).tube([[-.032, 2.156, .28], [-.305, 2.695, .591], [-.216, 3.022, .591], [.173, 3.513, .453]], v => .209 - v * .047, 15, 4);
  g.push().mv(.178, 3.516, .476).rot(0, -.512, -.126);
  g.ink(body).ball(.54, .532, .52, 18);
  for (const s of sides) {
    g.push().mv(s * .243, .085, .447);
    g.ink(ink, PAT.glow).ball(.071, .111, .048, 11);
    g.line([[0, .035, .018], [s * .102, .105, -.004], [s * .136, .155, -.04]], .023);
    g.ink(paper).push().mv(-.017, .046, .046).ball(.026, .027, .013, 7).pop();
    g.pop();
  }
  g.ink('#fff3cd').limb([0, -.134, .391], [0, -.125, .746], .214, .196);
  g.ink(ink).tube([[0, -.123, .732], [0, -.18, .926], [0, -.464, 1.034]], v => .196 * (1.01 - v * v), 11, 5);
  g.ink('#ff6293').tube([[-.093, .425, 0], [-.283, .646, -.1], [-.31, .748, -.18]], v => .126 * (1.01 - v), 7, 4);
  g.pop();
  const sock = new Geo().ink(mint, PAT.stripes);
  sock.tube([[0, .099, 0], [-.102, 1.045, .096], [-.046, 1.372, .047]], .146, 12, 4);
  sock.ink(sunshine).push().mv(-.044, 1.325, .047).ball(.183, .102, .182, 12).pop();
  sock.ink(mint).push().mv(.042, .133, .098).ball(.276, .159, .368, 14).pop();
  sock.ink(sunshine).push().mv(.047, .131, .381).ball(.23, .147, .133, 13).pop();
  const shoe = mesh(sock); root.add(mesh(g), shoe);
  return { root, fit(on: boolean) { shoe.visible = on; } };
}

export function snake() {
  const root = new Group(), g = new Geo(), green = '#79df8c', cream = '#e2ffb3';
  g.ink(green).tube([[1.383, .236, -.539], [.738, .22, .07], [0, .221, .422], [-.859, .216, .058], [-.72, .216, -.43], [.54, .25, -.46], [.526, .492, .065], [-.079, .573, .083], [-.216, .91, .08], [.077, 1.404, .101]], v => .226 * Math.min(1, .02 + v * 5), 13);
  for (const [x, y, z] of [[.823, .3, .104], [.272, .386, .354], [-.421, .379, .367], [-.821, .367, .177], [.613, .658, .105]]) {
    g.ink('#469f83').push().mv(x, y, z).ball(.097, .085, .112, 9).pop();
  }
  g.push().mv(.089, 1.494, .159).rot(0, .018, -.081);
  g.ink(green).ball(.671, .485, .574, 19);
  g.ink(cream).push().mv(0, -.19, .047).ball(.606, .282, .596, 16).pop();
  for (const s of sides) {
    g.push().mv(s * .336, .115, .472);
    g.ink(ink, PAT.glow).ball(.084, .132, .05, 10);
    g.ink(paper, PAT.glow).push().mv(-.02, .05, .041).ball(.032, .039, .022, 8).pop(); g.pop();
  }
  smile(g, 0, -.09, .623, .126);
  g.pop();
  const tongue = mesh(new Geo().ink(rose).line([[0, 0, 0], [-.047, -.104, .218], [0, -.086, .295]], .036)
    .line([[.053, -.086, .367], [0, -.086, .295], [-.054, -.092, .373]], .022));
  tongue.position.set(.091, 1.362, .783);
  const fabric = new Geo().ink(rose).push().mv(-.148, .944, .114).rot(-.115, 0, -.136).ball(.497, .224, .482, 16).pop();
  fabric.ink('#e73c6b', PAT.check).push().mv(-.58, .727, .446).rot(.11, 0, -.476).box(.295, .842, .162, .063, 2);
  for (let i = -1; i <= 1; i++) fabric.ink(sunshine).limb([.089 * i, -.396, .01], [.099 * i, -.54, .008], .028, .031, 7);
  fabric.pop();
  const scarf = mesh(fabric), self = mesh(g);
  const cap = new Geo().ink(mint, PAT.stripes);
  cap.tube([[0, .34, 0], [-.11, 1.226, 0], [.11, 1.76, 0], [.681, 1.85, 0]], v => .871 - .231 * v, 15);
  cap.ink(sunshine).push().mv(.692, 1.875, 0).ball(.626, .639, .642, 14).pop();
  cap.ink(sunshine).push().mv(0, .268, 0).ball(1.147, .265, 1.045, 14).pop();
  const sock = mesh(cap); root.add(self, tongue, scarf, sock);
  return {
    root, fit(on: boolean) { scarf.visible = on; },
    cover(on: boolean) { sock.visible = on; self.visible = tongue.visible = !on; },
    tick(t: number) { tongue.scale.z = .01 + Math.max(0, Math.sin(t * 3)) ** 9; },
  };
}

export function hand() {
  const g = new Geo().ink('#8f65d7', PAT.check);
  g.limb([.292, 1.191, 0], [2.06, 8, 0], .497, .673);
  g.ink(paper).push().mv(.308, 1.248, 0).rot(0, 0, -.228).box(1.076, .359, 1.034, .156, 2).pop();
  g.ink('#ffce9e').push().mv(.118, .73, 0).ball(.453, .592, .385, 15).pop();
  for (let i = -1; i <= 1; i++) g.ink('#ffce9e').limb([.224 * i + .083, .618, .165], [.252 * i, .216, .188], .143, .123, 11);
  g.ink('#ffce9e').limb([-.168, .837, .125], [-.484, .572, .219], .199, .191);
  return mesh(g);
}

export const lineZ = -5.9;
export const height = (x: number) => 4.07 + .019 * x * x;
const sky = ['#ffacaf', '#81e6d9', '#b3a2ff', '#ffc85e'];

export function shop(k: Kit) {
  const g = new Geo(), posts: P3[] = [];
  for (let i = -18; i <= 18; i++) posts.push([i, height(i), lineZ]);
  g.ink('#ffe8b3').tube(posts, .041, 7, 1);
  for (const s of sides) {
    const x = 12 * s;
    g.ink('#bf7392', PAT.wood).limb([x, -.4, lineZ], [x, 7.02, lineZ], .185, .203);
    g.ink(sunshine).push().mv(x, 7.34, lineZ).star(.582).pop();
    W.put(g, x, 0, lineZ, q => W.spool(q, mint));
    for (let i = 0; i < 4; i++) {
      const X = s * (11.1 - .73 * i);
      g.ink(i % 2 ? '#fff4ad' : '#ffc3d9', PAT.glow).push().mv(X, height(X) - .183, lineZ).ball(.142, .164, .135, 8).pop();
    }
    for (let i = 0; i < 4; i++) {
      const X = s * (6.2 + .621 * i), z = -7.2 - i % 2;
      W.put(g, X, 0, z, q => W.spool(q, sky[(i + (s + 1)) % 4], 96 + i * 2), .384 + .21 * ((i + 1) % 3));
      if (i === 1) g.ink('#fff0be').limb([X, 1.06, z], [X - .625, 2.784, z], .046, .041);
    }
    W.put(g, s * 8.94, 0, -4, q => W.button(q, sky[s + 1]), .54);
    k.lamp(x, lineZ, 4.83, 5.8);
  }
  for (const [x, y, z, scale] of [[-23, 7, -29, 1.9], [13, 7, -30, 1.54], [5, 3.4, -28, 1.35], [-6, 3.8, -29, 1.21]]) {
    W.put(g, x, y, z, q => W.cloud(q, 214, '#e6bcff'), scale);
  }
  // A winding yellow cord leads to an oversized, four-hole push button.
  const path: P3[] = [[-2.72, .021, -2.74], [-2.81, .021, .72], [-1.95, .024, 3.21], [-2.67, .024, 6.1], [-2.36, .024, 11]];
  g.ink('#ffc965').tube(path, .069, 7);
  const mat = new Geo();
  mat.ink('#d464aa').lathe([[0, .021], [1.674, .021], [1.73, .05], [1.702, .081], [0, .081]], 48);
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    mat.ink('#fbdb97').push().rot(0, a).mv(1.513, .089, 0).ball(.032, .015, .112, 7).pop();
  }
  k.add(mat, { z: -4 });
  k.add(g);
  // The washing line continues out into the clouds.
  const farRope = new Geo();
  for (let row = 0; row < 2; row++) {
    const z = -24 - row * 10, rope: P3[] = [];
    for (let n = 0; n < 29; n++) {
      const x = n * 2.22 - 31, y = 3 + row * 1.95 + 1.18 * Math.sin(row + .32 * x) + 2.75 * Math.exp(-.022 * x * x);
      rope.push([x, y, z]);
      farRope.push().mv(x, y, z).rot(0, 0, .34 * Math.sin(n * 2.1)).sc(.58 + .18 * k.rnd());
      farRope.ink(sky[(row + n) % 4]).limb([0, -.217, 0], [0, -1.13, 0], .319, .264, 5).limb([0, -1.123, 0], [.395, -1.212, 0], .268, .257, 5);
      farRope.pop();
    }
    farRope.ink('#bb9de3').tube(rope, .042, 6, 1);
  }
  k.add(farRope);
  const flowers = Array.from({ length: 76 }, (_, i) => ({ x: (i % 2 ? -1 : 1) * (5.45 + k.rnd() * 9), z: k.rnd() * 13 - 8, r: k.rnd() * 6, s: .71 + k.rnd() * 1.33, col: W.FLOWER_COLOURS[i % 4] }));
  k.many(W.flower(), flowers);
  k.many(W.tuft(), flowers.map(f => ({ ...f, x: f.x + .419, col: W.TUFT_COLOURS[Math.floor(k.rnd() * 2)] })));
  k.many(W.tree(), Array.from({ length: 22 }, (_, i) => ({ x: (i % 2 ? -1 : 1) * (7.76 + k.rnd() * 18), z: -13 - k.rnd() * 19, r: k.rnd() * 6, s: .63 + k.rnd() * .913, col: W.TREE_COLOURS[i % 5] })));
  k.lamp(0, -4, 2, 5.51, [1.13, .9, .53]);
  k.lamp(-3.4, -4.1, 3.06, 5, [1, .83, .74]);
}

export function paperStar() { return mesh(new Geo().ink(sunshine, PAT.glow).star(.349)); }

export function bellPad() {
  const g = new Geo(); W.button(g, sunshine, 185, 1.08);
  return mesh(g);
}

export const linePoint = (x: number) => V(x, height(x), lineZ);
