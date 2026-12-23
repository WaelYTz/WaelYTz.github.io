import { Group } from 'three';
import { Geo, PAT, HEART, V, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import * as W from '../../gfx/things';
import { top } from '../../core/bedparts';
import type { Kit } from '../kit';

const ink = W.LINE, cream = '#fff7d9', violet = '#6956ba', pink = '#ff7197';
const navy = '#352362', gold = '#ffc837', aqua = '#62e7cf', metal = '#a4bff5';
const sides = [-1, 1];
const mesh = (g: Geo) => g.mesh(INK.solid);

export const stations = [
  { id: 'ears', label: 'Ears', hue: aqua, x: -6, z: -6, note: 'D5' },
  { id: 'tape', label: 'Tape', hue: '#fe82a1', x: 6, z: -6, note: 'F5' },
  { id: 'hm', label: 'Hm', hue: '#b99af9', x: 0, z: -12, note: 'A4' },
];

function wheel(g: Geo, x: number, y: number, z: number, r: number, color = navy) {
  g.push().mv(x, y, z).rot(0, 0, (x < 0 ? 1 : -1) * Math.PI / 2).sc(r);
  g.ink(color).lathe([[.01, -.47], [.927, -.47], [1, -.384], [1, .382], [.884, .47], [.01, .47]], 14);
  g.ink(cream).push().mv(0, .468, 0).ball(.585, .113, .585, 10).pop();
  g.ink(gold).push().mv(0, .561, 0).ball(.258, .081, .258, 9).pop();
  g.pop();
}

function lens(g: Geo, x: number, y: number, z: number) {
  g.push().mv(x, y, z).rot(0, 0, .493);
  g.ink('#81446f', PAT.wood).limb([0, -.372, 0], [0, -1.074, 0], .079, .112);
  g.ink(gold).rot(Math.PI / 2).lathe([[.345, -.074], [.409, -.074], [.429, -.05], [.429, .029], [.411, .069], [.345, .069], [.33, .039], [.33, -.047], [.345, -.074]], 25);
  g.pop();
  g.ink(cream, PAT.glow).line([[x - .239, y + .09, z], [x - .174, y + .2, z], [x - .084, y + .246, z]], .03);
}

/** Toy robots have mechanical hands and a separate hinged head. Only the
 * screen changes expression. Ears listens, Tape mends, Hm inspects. */
export function robot(index: number) {
  const { id, hue } = stations[index];
  const g = new Geo(), base = new Geo().from(59), screen = new Geo().from(31);
  const root = new Group(), head = new Group();
  head.position.set(0, 1.37, 0);
  g.ink(hue).box(1.52, 1.12, 1.01, .273, 3);
  g.ink(navy).push().mv(0, .012, .486).box(1.218, .785, .127, .156, 2).pop();
  const smile = new Geo().from(40);
  const shut = new Geo().from(46);
  for (const s of sides) {
    const x = s * .271;
    shut.ink('#d7c3f3', PAT.glow).line([[x - .112, .022, .565], [x, -.007, .565], [x + .112, .022, .565]], .032);
    screen.push().mv(x, .06, .565);
    screen.ink('#e7ffea', PAT.glow).ball(.077, index === 2 && s > 0 ? .194 : .146, .041, 10);
    screen.ink(hue, PAT.glow).push().mv(.112 * s, -.162, -.006).ball(.071, .029, .022, 8).pop();
    screen.pop();
    if (index === 1) {
      g.ink(cream).push().mv(s * .42, .531, -.199).rot(.18, 0, -.276 * s).box(.25, .22, .333, .052, 2).pop();
    }
  }
  if (index !== 2) smile.ink('#cfffea', PAT.glow).line([[-.094, -.054, 0], [0, -.094, 0], [.094, -.054, 0]], .024);
  else {
    smile.ink(cream, PAT.glow).line([[-.084, -.054, 0], [.093, -.052, 0]], .024);
    screen.ink(cream, PAT.glow).line([[-.403, .218, .558], [-.273, .271, .558], [-.17, .252, .558]], .037);
  }
  const eyes = mesh(screen), asleep = mesh(shut), mouth = mesh(smile);
  mouth.position.set(0, -.047, .568);
  if (id === 'ears') {
    for (const s of sides) {
      g.push().mv(s * .658, .241, 0).rot(0, -.079 * s, -.453 * s);
      g.ink(aqua).push().mv(0, .318, 0).ball(.328, .633, .227, 14).pop();
      g.ink('#8d65bd').push().mv(0, .349, .121).ball(.201, .491, .134, 12).pop();
      g.ink('#ffc692').push().mv(0, .341, .209).ball(.129, .28, .073, 11).pop();
      g.pop();
    }
  } else if (id === 'tape') {
    g.ink('#bc3c68').push().mv(0, -.022, -.07).box(1.614, .592, .734, .135, 2).pop();
    g.ink(gold).push().mv(.077, .519, .115).rot(0, -.105, .21).box(.631, .269, .514, .059, 2).pop();
  } else {
    g.ink(ink).limb([0, .49, -.126], [.186, .823, -.128], .037);
    g.ink(gold).push().mv(.186, .852, -.128).ball(.123, .124, .121, 11).pop();
    lens(g, .264, .047, .666);
  }
  head.add(mesh(g), eyes, asleep, mouth);
  base.ink(navy).push().mv(0, .497, 0).box(1.032, .706, .836, .198, 2).pop();
  base.ink(hue).push().mv(0, .527, 0).box(.923, .437, .972, .117, 2).pop();
  if (index === 1) {
    base.push().mv(0, .551, .467).rot(Math.PI / 2);
    base.ink(gold).lathe([[.133, -.097], [.285, -.094], [.299, .126], [.274, .163], [.148, .164], [.131, .129], [.133, -.097]], 21);
    base.pop();
    base.ink(gold).push().mv(.292, .321, .515).rot(0, -.12, .307).box(.224, .398, .19, .019, 1).pop();
  } else {
    base.ink(cream).push().mv(0, .526, .482).slab(HEART(.386), .071, .026, 21).pop();
  }
  const arms = sides.map(s => {
    wheel(base, .473 * s, .234, 0, .234);
    const a = new Geo().from(81).ink(metal);
    a.limb([0, 0, 0], [.267 * s, -.164, .272], .092, .122);
    a.ink(hue).push().mv(.286 * s, -.184, .337).ball(.18, .184, .182, 11).pop();
    const arm = mesh(a);
    arm.position.set(.48 * s, .611, .062); root.add(arm);
    return arm;
  });
  root.add(mesh(base), head);
  let blink = 2 + index, awake = false;
  return {
    root,
    get awake() { return awake; },
    wake() { awake = true; },
    tick(dt: number, t: number, talking: number, push: number, calm: boolean) {
      const motion = calm ? 0 : 1;
      blink -= dt;
      if (blink < -.114) blink = 2.29 + index * .53;
      eyes.visible = awake && blink > 0; mouth.visible = awake;
      asleep.visible = !eyes.visible;
      const wiggle = Math.sin(t * (awake ? 3.56 : 1.531) + index * 2.11);
      head.rotation.x = !awake ? .226 + motion * .044 * wiggle : .108 * push;
      head.rotation.z = motion * .047 * wiggle - (awake && index === 2 ? .114 : 0);
      head.position.y = 1.37 + motion * .022 * wiggle + talking * .056;
      mouth.scale.y = 1 + 1.186 * talking;
      arms[0].rotation.x = -.986 * push;
      arms[1].rotation.x = index === 2 && awake ? -.848 : -.711 * push;
    },
  };
}

/** A wooden bath toy. Repairing it changes real parts in the scene. */
export function duck() {
  const root = new Group(), body = new Group();
  const g = new Geo().from(122), bill = new Geo().from(144), wheels = new Geo().from(153);
  g.ink('#ffcf43', PAT.wood).push().mv(0, .559, -.125).ball(.486, .426, .663, 17).pop();
  g.ink(gold, PAT.wood).push().mv(0, .986, .321).ball(.468, .458, .475, 17).pop();
  g.ink('#ffe77a').limb([0, .564, -.515], [0, .878, -.832], .232, .09);
  for (const s of sides) {
    g.ink('#f5a92e', PAT.wood).push().mv(.413 * s, .582, -.156).rot(.138).ball(.135, .227, .398, 14).pop();
    g.push().mv(.276 * s, 1.084, .674);
    g.ink(ink, PAT.glow).ball(.061, .085, .04, 10);
    g.ink(cream, PAT.glow).push().mv(-.015, .04, .034).ball(.018, .024, .009, 7).pop();
    g.ink(pink).push().mv(.029 * s, -.138, -.007).ball(.073, .04, .024, 10).pop(); g.pop();
  }
  bill.ink('#ff7939').push().mv(0, .027, .115).ball(.269, .096, .249, 15).pop();
  bill.ink('#fa542a').push().mv(0, -.046, .074).ball(.19, .064, .183, 13).pop();
  for (const s of sides) {
    bill.ink('#8f3d44').push().mv(s * .071, .102, .156).ball(.025, .031, .034, 8).pop();
    for (const z of sides) wheel(wheels, s * .352, 0, z * .305, .173, pink);
  }
  const crack = mesh(new Geo().ink('#733153', PAT.glow).line([[-.057, .641, .516], [.057, .532, .542], [-.012, .425, .494], [.084, .327, .421]], .026));
  const bow = new Geo().from(170).ink('#e94b79', PAT.dots);
  for (const s of sides) bow.push().mv(.142 * s, .743, .64).rot(.145, 0, .161 * s).ball(.169, .136, .092, 13).pop();
  bow.ink('#f77b95').push().mv(0, .741, .696).ball(.113, .087, .095, 10).pop();
  const nose = mesh(bill), axles = mesh(wheels), knot = mesh(bow);
  nose.position.set(0, .956, .729);
  body.add(mesh(g), nose, axles, knot, crack); root.add(body);
  let level = 0;
  return {
    root, body,
    repair(i: number) {
      level = i;
      crack.visible = i === 0;
      axles.visible = i > 0;
      axles.position.y = i === 1 ? 1.418 : .18;
      knot.visible = i > 1;
      nose.rotation.z = i === 3 ? 0 : Math.PI;
      nose.rotation.x = i === 3 ? 0 : -.602;
      body.position.y = i > 1 ? 0 : -.102;
    },
    tick(t: number, r: number, voice: number) {
      body.rotation.z = (level === 0 ? .161 : 0) + .065 * r * Math.sin(17 * t);
      axles.rotation.x = .057 * r * Math.cos(18 * t);
      nose.rotation.x = (level === 3 ? 0 : -.602) - .481 * voice;
    },
  };
}

export function arrow() {
  const g = new Geo().from(108).ink(gold, PAT.glow);
  g.limb([-.286, .214, 0], [0, -.121, 0], .107);
  g.limb([.286, .214, 0], [0, -.121, 0], .107);
  return mesh(g);
}

export function ring(hue: string) {
  const g = new Geo().from(112);
  g.ink(hue, PAT.glow).lathe([[1.23, .014], [1.401, .012]], 40);
  for (const s of sides) for (const t of sides) g.push().mv(.896 * s, .035, .888 * t).ball(.145, .036, .145, 8).pop();
  return mesh(g);
}

export function quack(k: Kit) {
  const g = new Geo().from(92);
  for (const s of sides) {
    g.ink(gold, PAT.glow).push().mv(s * 1.527, .101, .038).rot(0, 0, -.325 * s).star(.305).pop();
  }
  k.signs.board(g, 'QUACK!', 2.433, 113, '#ffee99');
  return mesh(g);
}

/** Tape signs the repair on the bed's footboard. */
export function sticker() {
  const g = new Geo().from(176);
  g.push().rot(0, 0, .129).ink(gold, PAT.dots).box(.791, .293, .041, .032, 2);
  g.ink('#ff6993').push().mv(0, 0, .034).slab(HEART(.24), .044, .016, 24).pop();
  for (const s of sides) for (const j of sides) {
    g.ink(cream).push().mv(s * .258, j * .055, .024).ball(.032, .029, .015, 7).pop();
  }
  return mesh(g.pop());
}

/** A pair of enormous striped socks, left just beyond the play area. */
function striped(g: Geo, color: string) {
  g.ink(cream).push().mv(0, .116, -.378).box(1.274, .216, 2.724, .12, 2).pop();
  for (let j = 0; j < 4; j++) {
    g.ink(color).push().mv(0, .133, -1.294 + .532 * j).box(1.293, .212, .248, .064, 1).pop();
  }
  g.ink(color).push().mv(0, .18, -1.698).box(1.467, .371, .456, .133, 2).pop();
  g.ink(cream).push().mv(.437, .135, .912).rot(0, -.46).ball(1.149, .215, .6, 15).pop();
  g.ink(color).push().mv(1.138, .165, 1.232).rot(0, -.51).ball(.592, .209, .546, 12).pop();
  g.ink(color).push().mv(-.227, .104, .724).ball(.441, .189, .406, 11).pop();
}

function blocks(g: Geo, k: Kit, labels: string[], x: number, z: number) {
  for (let i = 0; i < labels.length; i++) {
    const j = Math.min(i, 2);
    const p = i < 3 ? i * 1.63 : i === 3 ? 2.547 : i === 4 ? 4.145 : 3.372;
    const h = i < 3 ? .777 : i < 5 ? 2.346 : 3.924;
    g.push().mv(x + p - 1, h, z + .013 * j).rot(0, .04 * i);
    g.ink([aqua, '#fd92b2', gold, '#ac8eed'][i % 4], PAT.wood).box(1.56, 1.574, 1.574, .12, 2);
    g.ink(cream).push().mv(0, 0, .783).box(1.234, 1.232, .077, .05, 2).pop();
    k.signs.letters(g, labels[i], 2.443, .843);
    g.pop();
  }
}

function rabbit(g: Geo) {
  // Slumped floor mascot with two floppy ears and one mended eye.
  g.push().rot(.018, 0, -.184);
  g.ink('#eeb0da').push().mv(0, 1.495, -.26).ball(1.482, 1.842, 1.266, 17).pop();
  g.ink(cream).push().mv(0, 1.514, .662).ball(.984, 1.362, .456, 15).pop();
  g.ink('#ffc1d9').push().mv(0, 3.571, 0).ball(1.625, 1.455, 1.472, 17).pop();
  for (const s of sides) {
    g.ink('#fac0df').push().mv(s * 1.212, .64, .631).rot(-.355, 0, -.152 * s).ball(.669, .799, .768, 12).pop();
    g.ink('#fff2d8').push().mv(s * 1.212, .527, 1.202).ball(.376, .423, .212, 12).pop();
    g.ink('#ffafcb').limb([s * 1.012, 2.121, .282], [s * .773, 1.682, 1.021], .416);
    g.push().mv(s * .974, 4.813, -.318).rot(-.186, 0, -.172 * s);
    g.ink('#fcc3d4').push().mv(0, .651, 0).ball(.579, 1.655, .447, 14).pop();
    g.ink('#ee85b0').push().mv(0, .77, .266).ball(.282, 1.093, .22, 12).pop();
    g.pop();
    g.ink('#eb83b1').push().mv(s * 1.061, 3.213, 1.062).ball(.247, .14, .119, 9).pop();
  }
  g.ink(ink, PAT.glow).line([[.363, 3.63, 1.467], [.611, 3.514, 1.394], [.839, 3.614, 1.309]], .043);
  g.ink(navy).push().mv(-.596, 3.611, 1.376).ball(.322, .322, .099, 14).pop();
  for (const s of sides) g.ink('#fff6dc').line([[-.596 - s * .138, 3.753, 1.48], [-.596 + s * .138, 3.476, 1.48]], .027);
  g.ink(navy).push().mv(.039, 3.226, 1.453).ball(.127, .076, .081, 10).pop();
  g.pop();
}

function shelving(g: Geo) {
  g.ink('#efb686', PAT.wood);
  for (const s of sides) g.push().mv(s * 3.327, 2.754, 0).box(.218, 5.48, 1.777, .074, 1).pop();
  for (const y of [.317, 2.835, 5.591]) g.push().mv(0, y, 0).box(6.919, .206, 1.877, .064, 1).pop();
  for (const y of [.451, 2.96]) {
    for (let i = 0; i < 7; i++) {
      const x = i * .783 - 2.677, h = 1.126 + Math.abs(Math.sin(i * 4 + y)) * .932;
      g.push().mv(x, y + h * .5, .046).rot(0, 0, i === 6 ? -.383 : .031 * (i % 2));
      g.ink([violet, '#69c5c6', pink, '#957dd7', '#ffc564'][i % 5]).box(.701, h, 1.537, .116, 2);
      for (const s of sides) g.ink(cream).push().mv(0, s * h * .325, .77).box(.526, .061, .058, .03, 1).pop();
      if (i % 3 === 0) g.ink(gold).push().mv(0, 0, .781).star(.186).pop();
      g.pop();
    }
  }
  W.put(g, 1.837, 5.694, 0, q => W.clock(q, '#8cdeda'), 2.275);
  W.put(g, -1.086, 5.694, .11, q => W.mug(q), 2.237);
}

export function room(k: Kit) {
  const walls = k.room({
    w: 28, d: 27, z: -4, h: 12.4, col: '#7565ce', pat: PAT.check, trim: '#e2d4fd',
    holes: { back: [{ x: 0, y: 2.982, w: 9.632, h: 7.515 }] },
  });
  const g = new Geo().from(33);
  g.ink('#dfcfff', PAT.wood);
  for (const x of [-4.855, 0, 4.855]) g.push().mv(x, 6.742, .068).box(.167, 7.557, .367, .066, 2).pop();
  for (const y of [2.936, 6.42, 10.529]) g.push().mv(0, y, .071).box(9.884, .252, .44, .066, 2).pop();
  g.ink('#f9d9b9').push().mv(0, 2.888, .44).box(10.367, .198, 1.404, .078, 2).pop();
  for (const s of sides) {
    W.put(g, s * 4.579, 10.923, .523, q => W.curtain(q, 1.831, 8.448, '#ff95c7', 98 + s, { pat: PAT.dots, n: 29, hem: '#ffe2b0', wave: .283 }));
    W.put(g, s * 6.805, 7.621 - s * 1.037, .686, q => W.hangingStar(q, .836, gold, 112, 4.7));
    W.put(g, s * 9.717, 8.646 + s * .383, .571, q => W.hangingStar(q, .543, '#ffbed9', 115, 4.22));
  }
  W.put(g, 9.841, 0, 1.535, shelving, 1.027, -.178);
  W.put(g, -9.188, .269, 1.892, rabbit, 1.083, .337);
  W.put(g, -5.872, 0, 1.477, W.lamp, 2.167);
  walls.back.add(mesh(g));
  for (const x of [5.832, -5.832]) k.lamp(x, -15.962, 3.23, 6.18, [1, .682, .426]);

  const wall = new Geo();
  W.put(wall, -3.52, 0, 1.318, shelving, 1.29);
  W.put(wall, 5, .21, 2.36, rabbit, .924, -.17);
  walls.left.add(mesh(wall));
  const right = new Geo();
  blocks(right, k, ['T', 'O', 'Y', 'A', 'I', '★'], -4, 1.524);
  W.put(right, 3.72, 0, 1.728, q => W.spool(q, '#ff6992'), 1.36);
  W.put(right, 7.87, 0, 2.168, W.lamp, 3.428);
  walls.right.add(mesh(right));

  const floor = new Geo();
  blocks(floor, k, ['F', 'I', 'X'], -9.431, -13.067);
  W.put(floor, -3.592, .027, 8.013, g => striped(g, pink), 1.125, 1.141);
  W.put(floor, 3.386, .034, 9.94, g => striped(g, aqua), 1.278, -1.406);
  W.put(floor, -5.19, 0, 13.663, g => W.pillow(g, '#a99bee'), 2.417, -.71);
  W.put(floor, 5.64, 0, 15.992, g => W.pillow(g, '#fab0d9'), 2.23, .525);
  for (const [x, z, yaw] of [[7.352, -13.567, .537], [-8.822, .345, -.44], [8.966, 1.544, .23]]) {
    W.put(floor, x, 0, z, q => W.pillow(q, '#ff85ba'), 1.728, yaw);
    W.put(floor, x - 1.197, 0, z + .987, q => W.pillow(q, '#a29fff'), 1.394, yaw + 1.1);
  }
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const x = Math.sin(a) * 9.82, z = Math.cos(a) * 8.337 - 5.264;
    floor.push().mv(x, .042, z).rot(-Math.PI / 2, 0, -.23 * i).ink(i % 2 === 0 ? '#b5b1ec' : '#a4d0f9').star(.381, .042).pop();
  }
  const loop = [stations[2], stations[0], stations[1], stations[2]];
  for (let i = 1; i < loop.length; i++) {
    const a = loop[i - 1], b = loop[i];
    const t = (u: number): P3 => [a.x + u * (b.x - a.x), .028, a.z + u * (b.z - a.z)];
    floor.ink('#48358a').limb(t(.09), t(.91), .064, .064, 7);
    for (let n = .18; n <= .83; n += .061) {
      const p = t(n); p[1] = .081;
      floor.ink('#ddbefb').push().mv(...p).ball(.093, .031, .089, 7).pop();
    }
  }
  for (const s of stations) {
    floor.push().mv(s.x, .013, s.z);
    floor.ink('#463374').lathe([[0, 0], [1.542, 0], [1.53, .048], [.001, .048]], 37);
    floor.ink('#9376e3').lathe([[0, .053], [1.14, .053]], 36);
    floor.pop();
  }
  k.add(floor);
  for (const [x, z, color] of [[-6, .536, pink], [7, -1.203, aqua], [2.911, 2.732, '#a689fc']] as const) {
    const g = new Geo().ink(color, PAT.check).ball(.517, .517, .517, 13);
    g.ink(gold).push().mv(0, -.017, .511).star(.252).pop();
    k.push('ball', g, { x, z, m: .394, r: .548, drag: 1.355, rolls: true });
  }
}

export const carried = () => V(0, top(.852, 0) - .044, -.852);
