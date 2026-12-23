// The dark locks are the actual routes. The comb remembers the last
// section the bed touched, so changing strands never costs progress.
import { CatmullRomCurve3, type Mesh } from 'three';
import { Geo, PAT, V, lerp, ss } from '../../gfx/geo';
import { applyPalette, mixPalette, type Palette } from '../../gfx/ink';
import { stage, type Kit } from '../kit';
import { BOWS, HAIR, HEIGHT, comb, horizon, lock, sun } from './sun';

const DAY: Palette = {
  sky: ['#ffdeb1','#ffb2b2','#aa87ea','#6260d4'], fog: ['#ffd492','#ffb996'],
  mist: [30,.012,.56], shade: '#cb87ac', ink: '#361948',
  ground: ['#ffd56b','#ffe38a','#ffc24e','#fff2a4','#ffad47'],
  key: [-.29,.87,.33], stars: .08,
};
const NIGHT: Palette = {
  ...DAY, sky: ['#ffac9c','#a767bb','#4e3ab0','#211867'], fog: ['#d589c6','#aa84e1'],
  ground: ['#f9a150','#ffb96d','#f78b4a','#ffbf7c','#d75964'], shade: '#a769bc',
};

const FRECKLES = [[-11.2,1.5],[10.8,-2.7],[1.44,2.12],[-1.89,-3.6]];
const SEGMENTS = 48;
const NOTES = ['D4','E4','F#4','A4','B4','D5','E5'];
const point = (x: number,z: number,y=.18) => V(x,HEIGHT(x,z)+y,z);
const paths = [
  [[-4.9,6.4],[-7.34,4.15],[-7.8,1.7],[-6.43,-.81],[-6.2,-4.7]],
  [[4.7,6.3],[6.66,3.88],[5.72,1.42],[7.15,-1.5],[6.1,-4.51]],
  [[-6.25,-8.18],[-3.41,-9.12],[.27,-8.73],[3.6,-9.49],[6.2,-8.12]],
];

function strand(k: Kit,i: number) {
  const path = new CatmullRomCurve3(paths[i].map(([x,z]) => point(x,z))).getSpacedPoints(SEGMENTS);
  const base = new Geo(), trim = new Geo();
  const part = (from: number,to: number) => {
    const points = path.slice(from,to+1).map(p => p.toArray());
    base.ink(HAIR,PAT.hair).tube(points,v => .305+.09*Math.sin(v*Math.PI),11,2);
    for (const j of [from,to]) {
      base.push().mv(...path[j].toArray()).ball(.308,.31,.31,11).pop();
    }
    for (let j=from+1; j<to-1; j+=4) {
      const at = (n: number) => {
        const p = path[n].clone();
        p.y += .308+.09*Math.sin((n-from)/(to-from)*Math.PI);
        return p.toArray();
      };
      trim.set('#9871aa',65,PAT.glow).line([at(j),at(j+1),at(j+2)],.044);
    }
  };
  if (i === 2) { part(0,11); part(19,29); part(37,48); }
  else part(0,48);
  // The highlight is continuous even where the dark strand has gaps.
  // Its draw range grows by one ring at a time in the direction travelled.
  const shine = new Geo().set(BOWS[i],77,PAT.glow).grid(10,SEGMENTS,(u,v) => {
    const j = Math.round(v*SEGMENTS), a=path[Math.max(j-1,0)], b=path[Math.min(j+1,SEGMENTS)];
    const yaw = Math.atan2(b.x-a.x,b.z-a.z), angle = u*Math.PI*2;
    const x = Math.cos(yaw)*Math.cos(angle), y = Math.sin(angle), z = -Math.sin(yaw)*Math.cos(angle);
    const p = path[j];
    return [p.x+.407*x,p.y+.402*y+.018,p.z+.407*z,[x,y,z]];
  });
  const pieces = [k.add<Mesh>(base), k.add<Mesh>(trim)];
  const sheen = k.add<Mesh>(shine);
  for (const m of [...pieces,sheen]) m.position.set(0,0,0);
  const marker = k.add(comb());
  const pin = k.add(lock(i));
  const ring = k.add(new Geo().set('#fff690',101,PAT.glow)
    .lathe([[1.06,0],[1.19,.044],[1.27,0]],30));
  const light = k.lamp(0,0,1,3.5,[1,.86,.43]);
  pin.visible = false;
  sheen.geometry.setDrawRange(0,0);
  return {i,path,pieces,sheen,marker,pin,ring,light,progress:-1,reverse:false,finished:false};
}
type Strand = ReturnType<typeof strand>;

const sample = (s: Strand,n: number) => s.path[s.reverse ? SEGMENTS-n : n];
const cursor = (s: Strand) => sample(s, s.progress<0 ? 0 : Math.min(s.progress+11,SEGMENTS));

export default stage({
  id:'sun', palette: DAY, tune:'odd',
  build(k) {
    const b = k.bed;
    k.ground({ H:HEIGHT, size:56, edge:{x:0,z:0,r:25.4},
      darks:FRECKLES.map(([x,z])=>({ x,z,r:1.22 })) });
    const sky = horizon(k), face = sun(k);
    const hairs = [0,1,2].map(i=>strand(k,i));
    const spots = FRECKLES.map(([x,z],i)=>{
      const g = new Geo();
      g.ink('#fe975d').ball(1.25,.106,1.18,22);
      g.ink('#823d54').mv(.04,.081,.03).ball(.91,.128,.91,21);
      g.ink('#b75f67').mv(-.31,.112,-.12).ball(.28,.06,.21,11);
      const mesh=k.add(g,{x,z,yaw:i*2.15});
      mesh.rotation.set(.0142*z,0,-.0142*x);
      return {x,z,mesh,inside:false};
    });
    let beat='', sunset=0, busy=false, width=0, card=0;
    const distance = (p:{x:number;z:number})=>Math.hypot(b.x-p.x,b.z-p.z);
    const eligible = (s:Strand) => !s.finished && (s.i===2 ? beat==='pieces' : beat==='comb');
    function next() {
      let best:Strand|undefined;
      for(const h of hairs) if(eligible(h) && (!best || distance(cursor(h))<distance(cursor(best)))) best=h;
      return best;
    }

    // The same small steps are available from a tap, the action key and
    // the assist feature. Walking with the stick or keys is free-form.
    async function step(s:Strand) {
      if (busy || !eligible(s)) return;
      busy=true;
      const p=sample(s, s.progress<0 ? 0 : Math.min(s.progress+13,SEGMENTS));
      await k.walk(p.x,p.z,.6,distance(p)>7);
      busy=false;
    }
    function hide(s:Strand) {
      for(const m of [...s.pieces,s.sheen,s.marker,s.ring]) m.visible=false;
      s.light.on=0;
    }
    function pin(s:Strand) {
      s.finished=true; hide(s);
      s.pin.visible=true; s.pin.scale.setScalar(1);
      face.pin(s.i,s.pin);
    }
    async function finish(s:Strand) {
      s.finished=true;
      s.light.on=0; s.ring.visible=s.marker.visible=false;
      const end=sample(s,SEGMENTS);
      k.fx('whoosh',.63);
      void k.ring(end.x,end.z,{r:2.4,sec:.56,col:'#fff4a8'});
      const unroll=[...s.pieces,s.sheen];
      s.pin.visible=true;
      const delta=V();
      await k.tween(k.calm ? .48 : 1.46,t=>{
        const fold=ss(0,.38,t);
        for (const m of unroll) {
          const n=m.geometry.index!.count, cut=Math.floor(fold*n/3)*3;
          m.geometry.setDrawRange(s.reverse ? 0 : cut,n-cut);
        }
        const fly=ss(.16,1,t);
        delta.copy(face.seat(s.i)).sub(end);
        s.pin.position.copy(end).addScaledVector(delta,fly);
        s.pin.position.y+=Math.sin(fly*Math.PI)*(k.calm ? 0 : 4)+1.34*(1-fly);
        s.pin.rotation.z=(k.calm ? 0 : -5*(1-fold))+[-.33,.36,-.04][s.i]*fly;
        s.pin.scale.setScalar(.01+fold*(.99+.18*Math.sin(fly*Math.PI)));
      });
      pin(s);
      k.fx('pop');
      k.note('A5',{len:1.05,loud:.68});
      k.story.count('combed');
      if (k.story.get('combed')===1) k.story.aside('combed:1');
    }
    function trace(s:Strand,dt:number,t:number) {
      const prev=s.progress;
      if (prev<0 && distance(sample(s,0))<1.85) {
        s.progress=0;
        const p=sample(s,0);
        k.puff(p.x,p.z,6,.72,[BOWS[s.i],'#fff9da']);
      }
      if (s.progress>=0) {
        // A short local search keeps the bed from jumping over any part
        // of a bend. Keep the closest point, even across small gaps.
        const last=Math.min(s.progress+10,SEGMENTS);
        let nearest=2.66;
        for(let n=s.progress;n<=last;n++) {
          const d=distance(sample(s,n));
          if (d<nearest) { s.progress=n; nearest=d; }
        }
        if (s.progress>0 && distance(sample(s,s.progress))>4.5) k.story.aside('comb:left');
        if (s.progress!==prev) {
          const n=s.progress*60;
          s.sheen.geometry.setDrawRange(s.reverse ? SEGMENTS*60-n : 0,n);
          const pitch=Math.floor(s.progress/8);
          if (pitch>Math.floor(prev/8)) k.note(NOTES[pitch],{len:.75,loud:.68});
        }
        if (s.progress>=SEGMENTS-4 && distance(sample(s,SEGMENTS))<1.67) {
          void finish(s); return;
        }
      }
      const p=cursor(s), drift=k.calm ? 0 : Math.sin(t*3.4+s.i*2);
      const marker=s.marker;
      if (prev===-1) marker.position.copy(p);
      else marker.position.lerp(p,1-Math.exp(-11*dt));
      marker.position.y=p.y+1.76+.16*drift;
      marker.rotation.set(-.61,k.cam.yaw,.17*drift,'YXZ');
      s.ring.position.copy(p); s.ring.position.y-=.083;
      s.ring.rotation.set(.0142*p.z,0,-.0142*p.x);
      s.ring.scale.setScalar(.91+.09*drift);
      s.light.at.copy(marker.position);
      s.light.on=.78+.13*drift;
    }

    // A fixed north prevents the controls turning under a held arrow key.
    // The view tracks the bed farther from the puzzle, where it can roam.
    const follow=V();
    function shot() {
      width=innerWidth/innerHeight; card=k.gfx.side;
      const portrait=width<.8, wide=width>1.1;
      if (!beat || beat==='set') {
        const intro=!beat, aspect=width*(1+card);
        const dist=Math.max(intro ? 23 : 26, (portrait ? 16.8 : wide ? 24 : 19)/aspect);
        k.shot({at:V(0,6.8,-16),pitch:intro ? .07 : .14,yaw:intro ? -.13 : .075,
          dist, speed:k.calm ? 5 : 1.68});
      } else {
        k.shot({at:follow,pitch:portrait ? .91 : .72,yaw:0,
          dist:portrait ? Math.max(38,17/width) : wide ? 32.5 : 30, speed:3.6});
      }
    }
    function set() {
      k.hold(true);
      const side=b.x>0 ? 1 : -1;
      void k.walk(5.8*side,-13,.72);
      // The Sun hums the notes from the comb in reverse as it goes down.
      let note=NOTES.length-1;
      void k.tween(8,t=>{
        sunset=ss(0,1,t);
        applyPalette(mixPalette(DAY,NIGHT,sunset));
        if (note>=0 && t>.88-note*.088) k.note(NOTES[note--],{len:1.5,loud:.57});
      }).then(()=>k.story.flag('sunset'));
    }

    return {
      start:[0,9,Math.PI],
      line(_,idx,id) {
        if (id==='intro' && !idx) { shot(); k.cam.cut(); }
      },
      beat(id) {
        const first=!beat;
        beat=id;
        if (first && (id==='pieces' || id==='set')) {
          const n=id==='pieces'?2:3;
          hairs.slice(0,n).forEach(pin); k.story.count('combed',n);
          b.put(-6,-5,Math.PI,k.world);
        }
        if (id==='pieces') {
          hairs[2].reverse=b.x>0;
        }
        shot();
        if (id==='set') set();
      },
      action() {
        const s=next();
        if (!s) return null;
        const progress=s.progress<0 ? '' : ' · '+Math.round(s.progress/SEGMENTS*10)*10+'%';
        return { label:s.progress<0 ? 'Walk to comb' : 'Comb ahead',
          sub: (beat==='comb' ? k.story.get('combed')+'/2 curls' : 'Last curl')+progress,
          act:()=>void step(s) };
      },
      tap(x,y) {
        for(const s of hairs) if (eligible(s)) {
          const p=s.marker.position.clone().project(k.gfx.cam);
          if (p.z<1 && Math.hypot((p.x+1)*innerWidth/2-x,(1-p.y)*innerHeight/2-y)<40) {
            void step(s); return true;
          }
        }
        return false;
      },
      update(dt,t) {
        if (width!==innerWidth/innerHeight || Math.abs(card-k.gfx.side)>.07) shot();
        // Keep the next comb in frame while the bed crosses to the other side.
        const x=b.x*.24+Math.max(0,Math.abs(b.x)-8)*.76*Math.sign(b.x);
        const rate=b.z<0 ? .19 : .48;
        const z=b.z*rate+Math.max(0,Math.abs(b.z)-9)*(1-rate)*Math.sign(b.z);
        // Pinching or scrolling in should keep the bed on screen.
        const zoom=ss(width<.8 ? 38 : 29,16,k.cam.dist);
        follow.set(lerp(x,b.x,zoom),b.y+1.3,
          lerp(beat==='pieces' ? b.z*.74-1.36 : z-1.36,b.z,zoom));
        sky(t,sunset); face.update(t,sunset);
        for (const s of hairs) {
          if(s.finished) continue;
          const active=eligible(s);
          for(const m of s.pieces) m.visible=active;
          s.marker.visible=s.ring.visible=active;
          if(active) trace(s,dt,t);
          else s.light.on=0;
        }
        if(!beat || k.held) return;
        for (const spot of spots) {
          const near=distance(spot)<1.47;
          if(near && !spot.inside) {
            if(!k.calm) b.bump(-5);
            void k.hop(spot.mesh,.22,.46);
            k.fx('hop',.59);
            k.story.aside('freckle');
            void k.ring(spot.x,spot.z,{col:'#fff8cb',r:2.4,sec:.62});
          }
          spot.inside=near;
        }
      },
      async bot(id) {
        while (id===k.story.beat) {
          const s=next(); if (!s) break;
          await step(s);
          await k.wait(.17);
        }
      },
    };
  },
});
