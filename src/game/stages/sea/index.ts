import type { Mesh } from 'three';
import { sound } from '../../core/audio';
import { Geo, PAT, V, lerp, ss, type P3 } from '../../gfx/geo';
import { applyPalette, mixPalette, type Palette } from '../../gfx/ink';
import { note } from '../../gfx/props-b';
import { stage } from '../kit';
import { buoy, lifeRing, ocean } from './water';
import { back, whale } from './whale';

const Z = -26;
const DARK: Palette = {
  sky: ['#34578b','#212a66','#100c3b','#060726'], fog: ['#234071','#16154d'],
  mist: [16,.026,.96], shade: '#776acc', ink: '#110e36',
  ground: ['#0e1640','#294884','#1e2964','#376298','#87e2fc'],
  key: [-.34,.72,.59], stars: .84,
};
const LIGHT: Palette = {
  ...DARK, sky: ['#fbe3bd','#99e4e3','#6478de','#422887'], fog: ['#8ae0e0','#6891db'],
  mist: [76,.015,.87], shade: '#8b80dc',
};
const MARKS = [
  { name: 'length', x: -12, z: -30, to: [10,-30], colour: '#fc7c99', pitch: 'D4' },
  { name: 'thickness', x: 0, z: -19, to: [0,-33], colour: '#8689f6', pitch: 'F#4' },
  { name: 'lean', x: 11, z: -33, to: [-7,-22], colour: '#3dd7bc', pitch: 'A4' },
];
const NORTH = { x: 0, z: Z };
const STEER = ['ahead','ahead, right','to the right','behind, right','behind you','behind, left','to the left','ahead, left'];

export default stage({
  id: 'sea', palette: DARK, tune: 'odd',
  build(k) {
    const b = k.bed;
    let rise = 0, drop = 0, awake = 0, dawn = 0;
    let beat = '', nextKnock = 0, lastSpeed = 0, hum = 0, swell = 0;
    let framing = innerWidth/innerHeight, card = 0;
    const mound = (x: number,z: number) => .91*Math.max(0,1-(x/5.4)**2-((z-Z)/4.7)**2)**.62;
    const height = (x: number,z: number) => {
      const hill = mound(x,z)*(1-rise), top = back(x,z-Z);
      return Math.max(hill, top ? top+lerp(-6,1.15,rise)+.24*drop : 0);
    };
    const world = k.ground({ H: height, cz: -15, size: 72, edge: { x: 0, z: -15, r: 28 } });
    k.spot('island',0,Z,4.4);
    const sea = ocean(k), surface = whale(k,Z);
    sound.volume(0);
    const step = b.onStep;
    b.onStep = () => {};
    b.corners = [0,0,0,0];
    const ring = k.add<Mesh>(lifeRing());
    k.carry(ring,[0,.01,0],0);

    // Three sweeps first. The unknown shape is little more than a low cap
    // and a few notes. Nothing shows its face until the blanket fits.
    const cap = new Geo().set('#3565a3',74).grid(48,18,(u,v) => {
      const x = 5.4*v*Math.cos(u*Math.PI*2), z = 4.7*v*Math.sin(u*Math.PI*2);
      return [x,mound(x,z+Z),z];
    });
    const island = k.add<Mesh>(cap), rock = island.material;
    island.position.set(0,0,Z);
    const song = [0,1,2].map(i => {
      const g = note(new Geo(), i === 1 ? '#ffe9a1' : '#aafaff',168, i === 1);
      return k.add(g, { z: Z });
    });
    const arrow = new Geo();
    for (const s of [-1,1]) {
      arrow.set('#fff49b',170,PAT.glow).limb([0,0,.64],[s*.56,0,.04],.145,.117,8);
      arrow.set('#ffbe36',171,PAT.glow).limb([0,0,.09],[s*.5,0,-.45],.116,.08,8);
    }
    const pointer = k.add(arrow);
    pointer.visible = island.visible = false;

    const markers = MARKS.map((q, i) => {
      const {x,z,to} = q, dashes = new Geo();
      const ticks = 24, dx = to[0]-x, dz = to[1]-z, length = Math.hypot(dx,dz);
      const p = (t: number, offset=0): P3 => {
        const xx = x+dx*t-offset*dz/length, zz = z+dz*t+offset*dx/length;
        return [xx,mound(xx,zz)+.135,zz];
      };
      dashes.set('#fff39e',176+i,PAT.glow);
      dashes.limb(p(0,-.56),p(0,.56),.075,.075,5);
      for (let j=0; j<ticks; j++) dashes.limb(p((j+.15)/ticks),p((j+.65)/ticks),.067,.067,5);
      dashes.limb(p(1,-.56),p(1,.56),.075,.075,5);
      if (q.name === 'lean') {
        dashes.line(Array.from({length:8}, (_,s) => [x-3*Math.cos(s*.078),.15,z+3*Math.sin(s*.078)]),.07);
        dashes.limb([x,.15,z],[x-3.58,.15,z],.06,.06,5);
      }
      const line = k.add<Mesh>(dashes), mesh = k.add(buoy(q.colour),{ x,z });
      const star = k.add(new Geo().set('#ffde63',199,PAT.glow).star(.54),{ x,z });
      mesh.visible = line.visible = star.visible = false;
      return { ...q, line, mesh, star, done: false, beam: sea.beacons[i].set(x,z,0) };
    });
    const dist = (p: {x: number; z: number}) => Math.hypot(p.x-b.x,p.z-b.z);
    function closest() {
      let best = Infinity, mark: typeof markers[number] | undefined;
      for (const q of markers) if (!q.done && dist(q)<best) { best = dist(q); mark = q; }
      return mark;
    }
    function towards(target: { x: number; z: number }) {
      const a = Math.atan2(target.x-b.x,b.z-target.z) + k.cam.yaw;
      return STEER[(Math.round(a*4/Math.PI)+8)%8];
    }
    function measure(q: typeof markers[number]) {
      q.done = q.line.visible = true;
      const g = q.line.geometry, size = g.index!.count;
      g.setDrawRange(0,0);
      void k.tween(.9,t => g.setDrawRange(0,Math.floor(size*t/3)*3));
      k.puff(q.x,q.z,7,1.3,['#ffedb0','#88fcf5']);
      k.note(q.pitch,{len:1.2,at:.08});
      k.note('D5',{len:.82,at:.4,loud:.65});
      k.story.aside('measured:'+q.name);
      k.story.count('measured');
    }
    function knock() {
      if (nextKnock>0 || !['knock','island','measure'].includes(k.story.beat)) return;
      nextKnock = .23;
      sea.knock();
      k.fx('bump',.85);
      k.note('D3',{len:1.55,loud:1.05});
      k.note('A4',{len:.75,loud:.72,at:.12});
      k.note('A4',{len:.55,loud:.25,at:.5});
      b.bump(.85);
      if (beat === 'knock') {
        k.story.count('knocks');
        const n = k.story.get('knocks');
        if (n<3) k.story.aside('knock:'+n);
      } else if (beat === 'measure') {
        const q = closest();
        if (q && dist(q)<3.15) measure(q);
      }
    }

    // A follow shot keeps north stable for keyboard steering. Dragging and
    // zooming are still free. The gold pointer always leads to a live target.
    const follow = V();
    function view() {
      const survey = beat === 'measure';
      follow.set(b.x,b.y+.5,b.z-(survey ? 0 : 1.2));
      k.shot({ at: follow, yaw: !beat ? .28 : 0, pitch: survey ? .89 : .51,
        dist: survey ? 23 : 15, speed: survey ? 5.5 : 3.9 });
    }
    function wide() {
      framing = innerWidth/innerHeight;
      card = k.gfx.side;
      const a = framing*(1+card);
      const mobile = a<.9;
      k.cam.low = mobile || card<-.01 ? 0 : -.21;
      k.shot({
        at: V(-.6,mobile ? 4.1 : 5,Z), yaw: mobile ? -1.04 : -.31,
        pitch: mobile ? .52 : .32,
        dist: mobile ? Math.max(50,24/a) : Math.max(39,50/a),
        speed: k.calm ? 4 : 1.35,
      });
    }
    async function reveal() {
      k.hold(true);
      pointer.visible = false;
      if (beat !== 'measure') b.put(-11,Z+2,Math.PI/2,world);
      wide();
      if (beat === 'measure') await k.wait(1.1);
      const start = { x: b.x, z: b.z, yaw: b.yaw };
      const face = Math.atan2(Math.sin(-1.56-b.yaw),Math.cos(-1.56-b.yaw));
      k.note('D2',{len:4,loud:1.4});
      k.note('A3',{len:3,loud:.65,at:.23});
      await k.tween(4.2,t => {
        dawn = ss(0,.72,t);
        rise = ss(.02,.68,t);
        drop = ss(.24,.72,t);
        const ride = ss(.37,1,t);
        b.put(lerp(start.x,.12,ride),lerp(start.z,Z,ride),start.yaw+face*ride,world);
        sound.volume(dawn*.85);
        applyPalette(mixPalette(DARK,LIGHT,dawn));
      });
    }

    return {
      start: [0,2,Math.PI],
      async before(id) {
        if (id === 'blanket') await reveal();
      },
      beat(id) {
        const first = !beat;
        beat = id;
        if (first && (id === 'measure' || id === 'cold')) b.put(0,Z+3,Math.PI,world);
        if (id === 'knock' || id === 'island' || id === 'measure') view();
        if (id === 'cold') k.shot({ at: V(.22,.85,Z+1.8), yaw: -.24, pitch: .36, dist: 15 });
        if (id === 'blanket') wide();
      },
      line(_, i, part) {
        if (part === 'intro' && !i) { view(); k.cam.cut(); }
        if (part === 'blanket' && i === 2) {
          k.note('D5',{len:1.8});
          k.note('A5',{len:1,loud:.6,at:.21});
          void k.tween(.66,q => { awake = ss(0,1,q); });
        }
      },
      tap(x,y) {
        if (k.held || !k.story.beat || beat === 'cold') return false;
        const p = b.body.position.clone().project(k.gfx.cam);
        const over = (r: number) => p.z<1 &&
          Math.hypot((p.x+1)*innerWidth/2-x,(1-p.y)*innerHeight/2-y)<r;
        if (over(36)) { knock(); return true; }
        if (beat === 'measure') {
          const mark = closest();
          if (mark && dist(mark)<3.15) {
            p.copy(mark.star.position).project(k.gfx.cam);
            if (over(46)) { knock(); return true; }
          }
        }
        return false;
      },
      action() {
        if (k.story.beat !== beat) return null;
        if (beat === 'knock') return { label: 'Knock', sub: k.story.get('knocks')+' of 3', act: knock };
        if (beat === 'island') return { label: 'Knock', sub: 'A low hum '+towards(NORTH), act: knock };
        if (beat !== 'measure') return null;
        const q = closest();
        if (!q) return null;
        const near = dist(q)<3.15;
        return {
          label: near ? 'Measure '+(q.name === 'lean' ? 'angle' : q.name) : 'Knock',
          sub: k.story.get('measured')+'/3 · '+(near ? 'Buoy in reach' : 'Buoy '+towards(q)), act: knock,
        };
      },
      update(dt,t) {
        nextKnock -= dt;
        // Drag on a raft. Leave the engine's steering and edge collisions intact.
        b.v = lerp(b.v,lastSpeed,.46);
        lastSpeed = b.v;
        if (!k.calm && !dawn) b.body.position.y += .054*Math.sin(2*t);
        sea.update(dt,dawn);
        surface(rise,drop,awake,t);
        if (rise>0 && (framing!==innerWidth/innerHeight || Math.abs(card-k.gfx.side)>.06)) wide();
        island.visible = !!beat && beat !== 'knock' && rise<.68;
        // At a distance the echo traces the island. The bed can see
        // its outline unaided once it is close enough to come ashore.
        island.material = beat==='island' && dist(NORTH)>8 ? sea.echoes : rock;
        island.position.y = -.9*rise;
        const drift = k.calm ? 0 : t;
        follow.set(b.x,b.y+.5,b.z-(beat === 'measure' ? 0 : 1.2));
        for (let i=0; i<song.length; i++) {
          const n = song[i], f = k.calm ? .5 : (t*.33+i/3)%1;
          n.visible = beat === 'island' || beat === 'cold';
          n.position.set((i-1)*1.24,1.65+2.8*f,Z);
          n.scale.setScalar(.24+.96*Math.sin(f*Math.PI));
          n.rotation.set(0,k.cam.yaw,.28*Math.sin(drift*2+i));
        }
        for (let i=0; i<markers.length; i++) {
          const q = markers[i], v = Math.sin(drift*2.8+i*2);
          q.mesh.visible = beat === 'measure' && rise<.42;
          q.line.visible = q.done && rise<.19;
          q.star.visible = q.mesh.visible && !q.done;
          q.mesh.rotation.z = .062*v;
          q.mesh.position.y = .085*v - (q.done ? 1.54 : 0) - 6*rise;
          q.beam.z = q.star.visible ? .8+.2*v : 0;
          q.star.position.y = 3+.17*v;
          q.star.rotation.set(0,k.cam.yaw,.12*v);
          q.star.scale.setScalar(.92+.21*v);
        }
        const target = beat === 'island' ? NORTH : beat === 'measure' ? closest() : null;
        pointer.visible = !!target && dist(target)>(beat === 'measure' ? 4.75 : 4.4);
        if (target) {
          const d = dist(target), a = Math.atan2(target.x-b.x,target.z-b.z);
          // The pointer floats clear of the lantern in front and sits
          // just above the water behind. Its chevrons face the camera.
          const dir = Math.PI-a+k.cam.yaw, ahead = Math.max(0,Math.cos(dir));
          const len = 3.4+(beat === 'island' ? 1.9 : .34)*ahead+.14*Math.sin(drift*3.1);
          const x = b.x+len*Math.sin(a), z = b.z+len*Math.cos(a);
          const lift = (beat === 'island' ? 1.9 : 1.25)*ahead;
          pointer.position.set(x,height(x,z)+.79+lift,z);
          pointer.rotation.set(-Math.PI/2-k.cam.pitch,k.cam.yaw,0,'YXZ');
          pointer.rotateY(dir);
          if (beat === 'island' && (hum-=dt)<0) {
            hum = 1.54;
            const volume = .26+1.10*ss(35,3,d);
            k.note('D2',{len:3.4,loud:volume});
            k.note('D3',{len:2,loud:volume*.48,at:.06});
          }
        }
        if (beat === 'island' && (swell-=dt)<0) {
          swell = k.calm ? 3.2 : 1.9;
          void k.ring(0,Z,{r:8.8,w:.088,sec:2.6,col:'#82ecff'});
        }
      },
      async bot(id) {
        if (id === 'knock') {
          while (k.story.beat === id && k.story.get('knocks')<3) { knock(); await k.wait(1.28); }
        }
        if (id === 'measure') {
          while (k.story.beat === id) {
            const q = closest();
            if (!q) break;
            await k.walk(q.x,q.z,1.82,true);
            if (k.story.beat !== id) return;
            knock();
            await k.wait(.88);
          }
        }
      },
      dispose() { b.onStep = step; k.cam.low = 0; ring.geometry.dispose(); sea.dispose(); sound.volume(1); },
    };
  },
});
