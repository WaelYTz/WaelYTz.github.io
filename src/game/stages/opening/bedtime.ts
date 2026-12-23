import { V, clamp, lerp } from '../../gfx/geo';
import { Standing } from '../../core/wael';
import type { Kit } from '../kit';

// A short shot played in the real bedroom. Both the rider and the boy use the same head.
export function bedtime(k: Kit) {
  const boy = new Standing(), bed = k.bed;
  const x = -1.52, z = -.35;
  k.add(boy.g, { x, z, yaw: .52 });
  const shadow = k.shade({ x, z, rx: .45, rz: .31, a: 0 });
  const focus = V(-.65, 1.26, -.22);
  const shot = { at: focus, yaw: -.43, pitch: .19, dist: 6.2, speed: 7 };
  k.shot(shot);
  k.cam.cut();
  k.hold(true);
  bed.who = 'gone';
  let landed = false, finished = false;
  const smooth = (v:number) => { const u = clamp(v); return u*u*(3-2*u); };
  const land = () => {
    if (landed) return;
    landed = true;
    shadow.rx = shadow.rz = 0;
    boy.g.visible = false;
    bed.who = 'asleep';
    bed.bump(1.8);
    k.fx('thud', .48);
    k.puff(-.38, -.25, 9, 1.3, ['#fff9dc','#ffcc53','#ffabbc'], .64);
    k.puff(.04, .24, 14, 1, ['#fffbf6'], .62);
  };
  const animate = (t:number) => {
    if (finished) return;
    const glance = smooth((t-.35)/.47), curl = smooth((t-.71)/.23);
    const jump = clamp((t-1)/.63), drift = smooth(jump), snuggle = smooth((t-1.5)/.67);
    // Bend knees before take-off. The centre of mass follows a ballistic arc.
    const knees = curl*(1-smooth((t-.94)/.13))+.82*Math.sin(Math.PI*jump);
    boy.bend(knees,smooth(jump*6));
    boy.g.scale.setScalar(.92);
    boy.g.position.set(lerp(x,.12,drift), .68*jump + 3.12*jump*(1-jump), lerp(z,.94,drift));
    boy.g.rotation.set(.1*knees-1.22*smooth((jump-.17)/.83), .52+.5*glance-1.02*drift, -.07*glance-.19*Math.sin(jump*Math.PI),'YXZ');
    boy.head.g.rotation.set(-.09+.26*glance+.12*curl,-.67+.87*glance-.22*drift,-.12-.06*glance);
    if(t>.87) boy.head.mood='asleep';
    else if(t>.39 && t<.79) boy.head.half();
    shadow.x=boy.g.position.x; shadow.z=boy.g.position.z;
    if (t>=1.6) land();
    focus.set(-.65+.69*snuggle, 1.46+.51*Math.sin(jump*Math.PI),-.22-.14*snuggle);
    shot.yaw=-.43-.57*snuggle; shot.pitch=.19+.13*snuggle;
    shot.dist=6.2-1.15*snuggle;
    k.shot(shot);
  };
  animate(0);
  return {
    play: () => k.tween(2.32, u => animate(u*2.32)),
    finish() { finished = true; land(); k.hold(false); },
  };
}
