import * as T from 'three';
import { Geo, PAT, ROUND, V, lerp, ss, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import { bow, puff } from '../../gfx/props-b';
import { LINE } from '../../gfx/things';
import type { Kit } from '../kit';

export const HEIGHT = (x: number, z: number) => 4.8*Math.max(0,1-(x*x+z*z)/676);
export const HAIR = '#432454';
export const BOWS = ['#fa628c','#68dacf','#c09afa'];

/** A golden comb instead of an abstract marker. */
export function comb() {
  const g = new Geo().from(94);
  g.ink('#fff4ba',PAT.glow).push().mv(0,.21,0).box(1.44,.28,.22,.1,2).pop();
  for (let i=0; i<6; i++) {
    const x = (i-2.5)*.24;
    g.ink('#ffea62',PAT.glow).limb([x,.13,0],[x-.045,-.32,0],.09,.066,7);
  }
  g.ink('#ee776e').mv(.18,.28,.16).star(.31);
  return g;
}

/** The completed lock curls into a spiral, then gets tied with a bow. */
export function lock(i: number) {
  const g = new Geo();
  const curl = (s: number): P3 => {
    const angle = -1.4+s*2.89*Math.PI, r = 1.65-1.38*s;
    return [r*Math.cos(angle),r*Math.sin(angle),s*.56];
  };
  const points = Array.from({length:28},(_,j) => curl(j/27));
  g.ink(HAIR,PAT.hair).tube(points,s => .39-.17*s,10,2);
  g.ink(HAIR).push().mv(...curl(1)).ball(.22,.22,.22,10).pop();
  g.push().mv(.86,-.66,.63).rot(0,.1,-.57);
  bow(g,BOWS[i],33,1.24);
  return g.pop();
}

function sunglasses() {
  const g = new Geo().from(127);
  for (const side of [-1,1]) {
    g.push().mv(side*1.64,0,0).rot(0,side*.13,side*.18);
    g.ink('#fc728f').slab(ROUND(3.23,2.14,.62),.39,.15);
    g.ink('#312056',PAT.glow).mv(0,0,.18).slab(ROUND(2.86,1.8,.63),.19);
    g.ink('#a496ed',PAT.glow).limb([-.98,-.36,.12],[-.35,.58,.12],.084,.084);
    g.limb([-.63,-.36,.12],[-.19,.33,.12],.038,.038);
    g.ink('#fff7d2',PAT.glow).mv(.78,.51,.13).star(.30);
    g.pop();
  }
  g.ink('#fc728f').tube([[-.32,.23,.16],[0,.31,.19],[.32,.23,.16]],.105);
  return g;
}

export function sun(k: Kit) {
  const look = new T.Group(), g = new Geo().from(115);
  // This face peers up over its own scalp. Each ray has a soft bend at
  // the tip so the silhouette looks windswept even before it moves.
  const rays = new Geo();
  for (let i=0; i<17; i++) {
    const n = i%2, L = n ? 6.63 : 7.69;
    rays.push().rot(0,0,i*Math.PI*2/17);
    rays.ink(n ? '#ff8353' : '#ffac39').leaf([[0,3.4,0],[.29,4.66,0],[.63,L-.98,.09],[.23,L,.2]],1.02,.55,.61,[0,0,6],10,14);
    rays.ink('#ffde6b').line([[.25,4.36,.52],[.56,5.06,.61],[.55,5.75,.47]],.09);
    rays.pop();
  }
  const halo = rays.mesh(INK.solid);
  const face = (x: number, y: number, lift=0): P3 => [x,y,2.47*Math.sqrt(1-(x*x+y*y)/(4.77**2))+lift];
  g.ink('#ffdb68').ball(4.91,4.91,2.32,42);
  g.ink('#ffe380').ball(4.77,4.77,2.47,46);
  for (const s of [-1,1]) {
    g.ink('#ff9279').push().mv(...face(s*2.70,-.57)).rot(.08,.38*s,.06*s).ball(.82,.48,.18,20).pop();
    for (const [x,y] of [[2.43,-.38],[2.77,-.58],[3.07,-.29]]) {
      g.ink('#9e4452').push().mv(...face(x*s,y,.18)).ball(.089,.08,.085,8).pop();
    }
    // One raised brow, one sceptical brow.
    g.ink(LINE,PAT.glow).line([face(1.03*s,1.71,.07),face(1.7*s,2.06+.19*s,.09),face(2.45*s,1.83+.25*s,.055)],.112);
  }
  const eyes = [-1,1].map(s => {
    const e = new Geo().set(LINE,156,PAT.glow).ball(.47,.84,.21,22);
    e.ink('#fff8ec',PAT.glow).mv(-.12,.28,.19).ball(.15,.19,.089);
    const m = e.mesh(INK.solid);
    m.position.set(...face(1.64*s,.52,.14));
    look.add(m);
    return m;
  });
  const lip = new Geo().set('#74264e',166,PAT.glow)
    .tube([[-.63,.21,0],[-.27,-.12,.1],[.21,-.21,.12],[.73,.32,0]], u => .105+.15*Math.sin(Math.PI*u),10)
    .mesh(INK.solid);
  lip.position.set(...face(0,-.68,.12));
  const glasses = sunglasses().mesh(INK.solid);
  glasses.visible = false;
  look.add(g.mesh(INK.solid),halo,lip,glasses);
  const actor = k.actor('sun',{x:0,z:-17.5,y:3.56,head:1.65,look,solid:4.4,h:9});
  actor.g.rotation.z = -.038;
  // Centre and side locks on the halo, in the same order as the puzzle.
  const seats = [V(-3.68,3.74,1.64),V(3.58,3.78,1.62),V(-.09,4.81,1.91)];
  k.lamp(0,-14,3.96,13,[1,.82,.44]);
  return {
    seat(i: number) { return look.localToWorld(seats[i].clone()); },
    pin(i: number, m: T.Object3D) {
      look.add(m);
      m.position.copy(seats[i]);
      m.rotation.set(0,0,[-.33,.36,-.04][i]);
    },
    update(t: number, sunset: number) {
      const drift = k.calm ? 0 : t;
      const bob = .094*Math.sin(drift*1.6);
      actor.body.position.y = bob;
      halo.rotation.z = .087*Math.sin(drift*.93);
      actor.body.rotation.z = .053*Math.sin(drift*.88) + sunset*.083;
      lip.scale.y = .52+actor.talk*.91+.51*sunset;
      const slide = ss(.18,.34,sunset);
      glasses.visible = slide>0;
      glasses.position.set(0,lerp(7.38,.5,slide),3.03);
      glasses.rotation.z = -.14*(1-slide);
      glasses.scale.setScalar(.23+.77*slide);
      const blink = ss(.98,.999,Math.sin(t*1.82));
      for (const eye of eyes) {
        eye.visible = slide<.97;
        eye.scale.y = 1-.92*blink;
        eye.position.x = Math.sign(eye.position.x)*1.64 + .22*Math.tanh(k.bed.x*.22);
        eye.position.y = .52+.18*Math.sin(drift*.66);
      }
    },
  };
}

/** The camera rides with the Sun. The cloud banks rise past the dome at
 * different speeds as it sets, with the highest ones glowing at the rim. */
export function horizon(k: Kit) {
  const surface = new Geo().set('#fff1a6',2,PAT.ground).grid(124,42,(u,v) => {
    const x = 26*v*Math.cos(u*2*Math.PI), z = 26*v*Math.sin(u*2*Math.PI);
    return [x,HEIGHT(x,z),z,[.0142*x,1,.0142*z]];
  });
  k.world.ground.visible = false;
  k.root.add(surface.mesh(INK.ground));
  const border = new Geo();
  border.ink('#fe8054').lathe([[22,-7.6],[25,-3],[26,-.63],[26,.04]],96);
  border.ink('#ffbd49').lathe([[25.83,-.81],[26.2,-.37],[26.08,.07],[25.77,.08]],96);
  for (let i=0; i<48; i++) {
    const h = 2.12+1.94*k.rnd();
    border.push().rot(0,2*Math.PI*i/48).mv(0,-.77,26.23);
    border.ink(i%3 ? '#ff8b47' : '#ffc740',PAT.plain,.049)
      .leaf([[0,0,0],[.31,h*.52,.27],[1.08,h*.8,.33],[.84,h,.22]],1.05,.62,.75,[0,1,5],8,9);
    border.pop();
  }
  // Short curves and sparks follow the direction of the streams of light.
  for (let i=0; i<100; i++) {
    const a = k.rnd()*Math.PI*2, d = 11+14*k.rnd(), s = .47+.93*k.rnd();
    const point = (u: number): P3 => {
      const angle = a + (u-.5)*s*.16, r = d-.19*Math.sin(Math.PI*u);
      const x = r*Math.cos(angle), z = r*Math.sin(angle);
      return [x,HEIGHT(x,z)+.048,z];
    };
    border.ink(i%2 ? '#ffec9c' : '#ffae48',PAT.glow).line([point(0),point(.5),point(1)],.062);
  }
  k.root.add(border.mesh(INK.solid));
  const banks = Array.from({length:3},(_,j) => {
    const clouds = new Geo();
    for (let i=0; i<14; i++) {
      const a = (i+j*.33)*Math.PI/7, r = 37+j*14+k.rnd()*6;
      const x = Math.sin(a)*r, z = -Math.cos(a)*r;
      const base = z<0 ? -11+j*5+k.rnd()*9 : -21-6*k.rnd();
      clouds.push().mv(x,base,z).rot(0,-a).sc(4.45+k.rnd()*3.6);
      puff(clouds,['#ffe7b1','#ffc4b6','#ffe5eb'][j],10+i);
      clouds.pop();
    }
    const mesh = clouds.mesh(INK.solid);
    k.root.add(mesh);
    return mesh;
  });
  const light = new Geo();
  for (let i=0; i<55; i++) {
    const x = (k.rnd()-.5)*82, y = 9+k.rnd()*24, z = -29-k.rnd()*19;
    light.push().mv(x,y,z).rot(0,.12,k.rnd()-.5);
    if (i%3) light.set('#fff9b0',167,PAT.glow).star(.16+.42*k.rnd());
    else light.set('#fff4da',170,PAT.glow).ball(.15,.16,.14,7);
    light.pop();
  }
  const stars = light.mesh(INK.solid);
  k.root.add(stars);
  return (t: number, sunset: number) => {
    for (let i=0; i<banks.length; i++) {
      const g = banks[i];
      g.position.y = sunset*(11-4*i);
      g.position.x = k.calm ? 0 : 1.9*Math.sin(.19*t+.64*i);
    }
    stars.position.y = -16*(1-sunset)-3;
    stars.visible = sunset>.33;
  };
}
