import * as T from 'three';
import { Geo, PAT, V, clamp, lerp, ss, type P3 } from '../../gfx/geo';
import { INK } from '../../gfx/ink';
import { LINE } from '../../gfx/things';
import type { Kit } from '../kit';

// The back, the blanket and the surface the bed floats onto are three
// samples of the same tapered ellipsoid. Angles start on top, towards +z.
const radius = (x: number) => Math.sqrt(Math.max(0, 1-((x+1.5)/11.6)**2)) * (1-.62*ss(-3,9.4,x));
const skin = (x: number, a: number, extra = 0): P3 => {
  const r = radius(x);
  return [x, (5.1*r+extra)*Math.cos(a), (6.2*r+extra)*Math.sin(a)];
};
export const back = (x: number, dz: number) => {
  const r = radius(x);
  return Math.sqrt(Math.max(0, (5.1*r)**2 - (5.1*dz/6.2)**2));
};

const BLUE = '#5999e0', WHITE = '#cffaff';

function body() {
  const g = new Geo().from(62);
  g.ink(BLUE).grid(56,64,(u,v) => skin(-1.5-11.6*Math.cos(v*Math.PI),u*Math.PI*2));
  g.ink(WHITE).grid(32,42,(u,v) => {
    const x = -1.5-11.6*Math.cos(v*Math.PI);
    return skin(x, Math.PI + (u-.5)*(2.98-.82*ss(-9,2,x)), .025);
  });
  // Smile, blush and little freckles.
  const smile = Array.from({length:16}, (_,i) => skin(-13.06+3.94*(i/15)**1.6,1.63+.08*Math.sin(i/15*Math.PI)-.13*(i/15)**5,.057));
  g.ink(LINE, PAT.glow).line(smile,.095);
  g.ink('#ffadba').push().mv(...skin(-7.3,1.54,.05)).rot(-.02,-.30,0).ball(.72,.29,.08,18).pop();
  g.ink(LINE, PAT.glow).line([skin(-8.9,.94,.06), skin(-8.4,.85,.06), skin(-7.85,.9,.06)],.074);
  for (const [x,a,r] of [[-7,.94,.27],[-6.23,1.07,.16],[-6.55,1.19,.21],[-9.65,.46,.36],[-10.5,.65,.2],[-5.8,.23,.36],[-5,.36,.16]]) {
    g.same('#a9ebfc').push().mv(...skin(x,a)).ball(r,r*.91,r).pop();
  }
  g.ink('#3678ba').push().mv(-7.4,4.38,.3).ball(.74,.18,.56).pop();
  // The nearest flipper tilts towards the spectator.
  for (const side of [-1,1]) {
    const arc: P3[] = [[-5,.21,side*5.17],[-4.8,.3,side*6.9],[-3.48,.52,side*8.72],[-1.72,.83,side*9.39]];
    g.ink(BLUE).leaf(arc,1.33,.55,.61,[-4,7,0],14,24);
    g.same('#85cdf4').line([[-4.91,.94,side*7.89],[-4.25,1.05,side*8.66],[-3.36,1.14,side*9.14]],.10);
  }
  g.ink(BLUE).tube([[7,.09,0],[8.4,.2,0],[10,.9,0],[11.2,2.4,0],[11.6,3.42,.1]], t => 1.65-.99*t,18,5);
  return g;
}

function tail() {
  const g = new Geo();
  for (const side of [-1,1]) {
    const arc: P3[] = [[0,-.11,0],[side*.88,.9,0],[side*2.27,1.8,0],[side*3.84,2.5,.28]];
    g.set(BLUE,81).leaf(arc,1.08,.56,.64,[0,0,5],14,26);
    g.same('#a6eafd').push().mv(side*1.97,2.18,.51).rot(0,0,side*.45).ball(.54,.14,.12).pop();
  }
  return g;
}

/** Patchwork fitted over the curved back. Stitches and tassels run along the hem. */
function blanket() {
  const g = new Geo().from(120), colours = ['#f989ae','#8f6de7','#6ccccc','#fead78','#8664d0'];
  const at = (u: number,v: number,lift=0) => {
    const a = lerp(-1.46,1.46,v) + .027*Math.sin(8*Math.PI*u);
    const x = lerp(-5.1,6.48,u) + .16*Math.sin(2*Math.PI*v);
    return skin(x,a,.20+lift);
  };
  for (let j=0; j<6; j++) for (let i=0; i<4; i++) {
    g.ink(colours[(3*i+j)%5]).grid(8,12,(u,v) => at((i+u)/4,(j+v)/6,.078*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)));
    const x = (i+.5)/4, y = (j+.5)/6;
    g.push().mv(...at(x,y,.085)).rot(lerp(-1.46,1.46,y)-Math.PI/2,0,0);
    const r = i < 3 ? .53 : .4;
    if ((i+j)%2) g.ink('#fff6d2').ball(r*.61,r*.61,.10,10);
    else g.ink('#ffe075').star(r);
    g.pop();
  }
  for (const s of [0,1]) {
    g.ink('#ffecbb').tube(Array.from({length:25}, (_,i) => at(s,i/24)),.15,7,2);
    g.ink('#ffe89f').tube(Array.from({length:17}, (_,i) => at(i/16,s)),.14,7,2);
    for (let i=0; i<12; ++i) {
      const p = at((i+.5)/12,s);
      g.ink('#ffd578').push().mv(...p).mv(0,-.22,0).ball(.19,.33,.18,9).pop();
    }
    for (let i=0; i<22; ++i) {
      const u = i/22, v = s ? .982 : .018;
      g.set('#fffbea',180,PAT.glow).line([at(u,v,.06),at(u+.025,v,.06)],.046);
    }
  }
  return g;
}

function fountain() {
  const g = new Geo().from(188);
  for (const [x,y,z] of [[-2.85,2.8,-.35],[2.22,3.8,-.54],[-1.0,4.65,.5],[1.63,2.2,.73]]) {
    g.ink(WHITE).tube([[0,0,0],[x*.12,y*.64,z*.26],[x*.51,y,z*.82],[x,y*.89,z]],v => .16*(1-v)+.05,8,6);
    g.ink('#fff192',PAT.glow).push().mv(x*1.06,y*.82,z).rot(0,0,-x).star(.47).pop();
    g.ink(WHITE).push().mv(x*1.18,y*.5,z).ball(.13,.21,.12,9).pop();
  }
  return g;
}

export function whale(k: Kit, z: number) {
  const pod = new T.Group();
  k.root.add(pod);
  pod.position.set(0,-6,z);
  pod.visible = false;
  const flukes = tail().mesh(INK.solid);
  flukes.position.set(11.5,3,0);
  const eye = new Geo().set(LINE,87,PAT.glow).ball(.5,.69,.24,24)
    .set('#ffffff',88,PAT.glow).push().mv(-.13,.25,.21).ball(.15,.18,.08).pop()
    .push().mv(.19,-.20,.19).ball(.079,.10,.06).pop().mesh(INK.solid);
  eye.position.set(...skin(-8.32,1.30,.08));
  eye.rotation.set(-.26,-.42,0,'YXZ');
  const shut = new Geo().set(LINE,89,PAT.glow)
    .line([skin(-8.93,1.29,.08),skin(-8.35,1.37,.08),skin(-7.75,1.30,.08)],.11).mesh(INK.solid);
  const quilt = blanket().mesh(INK.solid);
  const spray = fountain().mesh(INK.solid);
  spray.position.set(-7.4,4.35,.3);
  pod.add(body().mesh(INK.solid), eye, shut, flukes, spray);
  k.root.add(quilt);
  quilt.visible = false;
  const jets = V();
  return (rise: number, drop: number, awake: number, t: number) => {
    pod.visible = rise > 0;
    if (!pod.visible) return;
    pod.position.y = lerp(-6,1.15,rise);
    flukes.rotation.z = -.24 + (k.calm ? 0 : .088*Math.sin(t*1.64));
    flukes.rotation.y = -.21;
    eye.visible = awake > .01;
    shut.visible = !eye.visible;
    eye.scale.y = Math.max(.04,awake);
    spray.visible = awake > .32;
    const spout = clamp((awake-.32)/.68);
    spray.scale.copy(jets.set(spout,spout*(k.calm ? 1 : .93+.07*Math.cos(3*t)),spout));
    quilt.visible = drop > 0;
    quilt.position.set(0,pod.position.y+13*(1-drop),z);
    quilt.rotation.z = k.calm ? 0 : .2*Math.sin(2*Math.PI*drop)*(1-drop);
  };
}
