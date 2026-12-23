// What the bed brings home: every finished dream leaves one small thing on the blanket.
import * as T from 'three';
import { Geo, PAT } from '../gfx/geo';
import { INK } from '../gfx/ink';
import * as W from '../gfx/things';
import { top } from './bedparts';

const DRAW: Record<string, (g: Geo) => void> = {
  monster: (g) => W.mug(g, '#8ff0c0', 150),
  exam: (g) => { g.set('#ffc93c', 152); for (const s of [-1, 1]) { g.push().mv(0, 0.42 + s * 0.3, 0).box(0.72, 0.12, 0.1, 0.03, 1).pop(); g.push().mv(s * 0.3, 0.42, 0).box(0.12, 0.7, 0.1, 0.03, 1).pop(); } },
  slide: (g) => { g.set('#ffd9a8', 154, PAT.wood).push().mv(0, 0.3, 0).box(0.58, 0.58, 0.58, 0.07, 2).pop(); g.set('#ef3f60', 155, PAT.glow); g.limb([-0.15, 0.13, 0.3], [0, 0.48, 0.3], 0.035, 0.035, 5); g.limb([0.15, 0.13, 0.3], [0, 0.48, 0.3], 0.035, 0.035, 5); g.limb([-0.08, 0.27, 0.3], [0.08, 0.27, 0.3], 0.03, 0.03, 5); },
  traffic: (g) => { g.set('#ffffff', 157).push().mv(0, 0.18, 0).box(0.86, 0.3, 0.58, 0.14, 3, 0.07).pop(); },
  crossing: (g) => { g.set('#3b3357', 159).push().mv(0, 0.08, 0).ball(0.26, 0.1, 0.26, 12).pop(); g.set('#5fb4ff', 160, PAT.glow).push().mv(0, 0.26, 0).ball(0.2, 0.2, 0.2, 12).pop(); },
  road: (g) => { g.set('#ffffff', 162).limb([-0.3, 0.1, 0], [0.32, 0.12, 0.1], 0.09, 0.08, 9); },
  sea: (g) => { g.set('#ffc0dc', 164, PAT.stripes).push().mv(0, 0.18, 0).rot(-0.9, 0, 0).grid(16, 5, (u, v) => { const a = (u - 0.5) * 2.7, r = 0.42 * v; return [Math.sin(a) * r, Math.cos(a) * r - 0.1, 0.1 * Math.sin(v * 3.1) + 0.03 * Math.sin(u * 50) * v]; }).pop(); },
  robots: (g) => { g.set('#ffd45e', 166).push().mv(0, 0.22, 0).ball(0.27, 0.2, 0.33, 14).pop(); g.push().mv(0, 0.5, 0.16).ball(0.18, 0.18, 0.18, 12).pop(); g.set('#ff8a3c', 167).push().mv(0, 0.47, 0.36).ball(0.08, 0.04, 0.09, 8).pop(); g.set(W.LINE, 168, PAT.glow); for (const s of [-1, 1]) g.push().mv(s * 0.09, 0.55, 0.31).ball(0.025, 0.03, 0.02, 6).pop(); },
  sun: (g) => { g.set('#ff86b8', 170); for (const s of [-1, 1]) g.push().mv(s * 0.22, 0.2, 0).rot(0, 0, s * 0.35).ball(0.23, 0.14, 0.09, 12).pop(); g.set('#ffc0dc', 171).push().mv(0, 0.2, 0.03).ball(0.08, 0.09, 0.09, 8).pop(); },
  hill: (g) => { g.push().sc(1.9); g.add(W.flower(), 90); g.pop(); },
};
/** where on the blanket: across, towards the headboard, size, turn */
const SPOT: Record<string, [number, number, number, number]> = { monster: [-0.46, -1.0, 0.5, 2.6], robots: [0.44, -1.02, 0.52, 3.5], traffic: [0.02, -1.08, 0.5, 3.3], exam: [-0.5, -0.62, 0.42, 2.7], slide: [0.52, -0.6, 0.44, 3.8], sea: [0.5, -0.2, 0.5, 3.5], road: [0.05, -0.78, 0.46, 0.7], crossing: [-0.52, -0.24, 0.46, 3], sun: [0.05, -0.42, 0.5, 3.14], hill: [-0.25, -0.82, 0.55, 3.4] };
export function souvenirs(done: string[]) {
  const all = new T.Group();
  // The sock shop's keepsake is worn on the feet. The full set adds a gold garland.
  if (done.includes('socks') && Object.keys(DRAW).every(id=>done.includes(id))) {
    const g = new Geo();
    const cord = (x:number):[number,number,number] => [x,.19+.42*x*x,-1.38];
    g.set('#ffe292',172,PAT.glow).tube([cord(-.68),cord(-.34),cord(0),cord(.34),cord(.68)],.018,7,5);
    for(const x of [-.53,-.27,0,.27,.53]) {
      g.set('#ffcf43',173,PAT.glow).push().mv(...cord(x)).rot(0,Math.PI,x*.5).star(x===0?.154:.10).pop();
    }
    all.add(g.mesh(INK.solid));
  }
  for (const id of done) { const f = DRAW[id], p = SPOT[id]; if (!f || !p) continue; const g = new Geo(); f(g); const m = g.mesh(INK.solid); m.position.set(p[0], top(-p[1], p[0]) - 0.02, p[1]); m.rotation.y = p[3]; m.scale.setScalar(p[2]); all.add(m); } return all;
}
