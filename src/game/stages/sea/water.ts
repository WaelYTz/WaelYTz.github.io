import * as T from 'three';
import { Geo, PAT, V } from '../../gfx/geo';
import { U } from '../../gfx/ink';
import { mug } from '../../gfx/things';
import type { Kit } from '../kit';

// The echo and the water read the same wavefronts. A large object is traced
// progressively, even when a second knock starts before the first one fades.
const vertex = /* glsl */ `
  precision highp float;
  uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
  in vec3 position, normal, color;
  out vec3 point, surface, dye;
  void main() {
    point = (modelMatrix * vec4(position, 1.)).xyz;
    surface = mat3(modelMatrix) * normal;
    dye = color;
    gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
  }
`;

const waves = /* glsl */ `
  precision highp float;
  in vec3 point, surface, dye;
  uniform vec3 uCam;
  uniform vec4 uBed;
  uniform float time, dawn;
  uniform vec3 pulse[6];
  layout(location=0) out vec4 pigment;
  layout(location=1) out vec4 ink;

  // Age since the wave passed, in seconds. Its radius reaches 30 in 2 s.
  float echo() {
    float age = 10.;
    for (int i=0; i<6; ++i) {
      vec3 p = pulse[i];
      if (p.z > 4.5) continue;
      float distance = length(point.xz - p.xy);
      float a = p.z - distance / 15.;
      if (a > 0. && distance <= 30.) age = min(age, a);
    }
    return age;
  }
`;

// Draw straight into the game's two ink attachments. An emissive, unhatched
// colour lets thin strokes on dark water survive the final shading pass.
const water = waves + /* glsl */ `
  uniform vec3 beacons[3];
  uniform vec2 velocity;
  uniform sampler2D tZ;
  float noise(vec2 p) { return texture(tZ, p/256.).r; }
  void main() {
    vec2 p = point.xz;
    float near = 1. - smoothstep(35., 90., length(p - uCam.xz));
    float swell = noise(p * vec2(.45, 1.4) + vec2(time*.24, time*.16));
    float chop = noise(p * vec2(.9, 6.) - vec2(time*.4, time*.7));
    float wave = .75*swell + .25*chop;
    float band = smoothstep(.52,.56,wave) + .65*smoothstep(.79,.81,wave);
    vec3 night = vec3(.047,.064,.19) + vec3(.025,.055,.13)*band;
    vec3 day = vec3(.12,.68,.73) + vec3(.045,.145,.11)*band;
    vec3 c = mix(night, day, dawn);
    float foam = smoothstep(.89,.92,chop)*smoothstep(.68,.76,swell);
    c += vec3(.50,.72,.75)*foam*near;

    // Short streaks reflected beneath the bed, a small wake and a moving
    // rim around each beacon. The lamps themselves remain real ink models.
    vec2 b = p-uBed.xz;
    float back = max(0., -dot(b,velocity));
    float trail = length(b + velocity * min(back,3.));
    float wake = abs(trail - 1.15 - .18*back + .15*wave);
    c *= .68 + .32*smoothstep(.8,1.65,length(b));
    c += vec3(.26,.55,.62)*(1.-smoothstep(.024,.14,wake))
          *smoothstep(.32,.76,chop) * (1.-smoothstep(1.1,4.,back));
    for(int i=0; i<3; ++i) {
      float r = length(p-beacons[i].xy);
      c += beacons[i].z*vec3(1.,.65,.18)*
           ((1.-smoothstep(0.,2.5,r))*(.34+.25*chop)
           + (1.-smoothstep(.02,.10,abs(r-1.4+.05*swell)))*.6);
    }
    vec2 origin = p - vec2(0.,-26.);
    c *= 1.-.38*dawn*(1.-smoothstep(.75,1.03,length((origin+vec2(2.,0.))/vec2(13.1,7.3))));
    float age = echo();
    float edge = max(1.-smoothstep(.01,.034,age), .5*(1.-smoothstep(.0,.014,abs(age-.074))));
    c += vec3(.07,.45,.52)*(1.-smoothstep(0.,.36,age))*(.4+wave);
    c = mix(c, vec3(.66,1.,.98), edge);
    pigment = vec4(c,.5);
    ink = vec4(.5,1.,242./255.,240./255.);
  }
`;

const reflection = waves + /* glsl */ `
  void main() {
    float age = echo();
    if (age > 2.5) discard;
    vec3 n = normalize(surface);
    float rim = 1. - abs(dot(n, normalize(uCam-point)));
    float fade = 1. - smoothstep(1.35,2.5,age);
    float trace = max(smoothstep(.42,.73,rim), 1.-smoothstep(0.,.14,age));
    vec3 c = dye*(.42+.3*n.y);
    c = mix(c, vec3(.76,1.,1.),trace);
    pigment = vec4(mix(vec3(.06,.09,.23),c,fade),.5);
    ink = vec4(.5,1.,243./255.,(128.+32.*fade)/255.);
  }
`;

function flotsam() {
  const cup = new Geo();
  mug(cup, '#83f8ff');
  cup.ink('#c5fcff').lathe([[.001,.015],[.46,.04],[.51,.10],[.49,.13],[.24,.08]], 24);
  cup.ink('#ffffff').mv(0,.32,.29).star(.11);

  const rocks = new Geo();
  rocks.ink('#7ce0ea').ball(.95,1.1,.86,11);
  rocks.ink('#bcbcff').mv(.78,0,.33).rot(.11,0,.48).ball(.78,.63,.69,9);

  const boot = new Geo();
  boot.ink('#ffdb8a').mv(0,.1,0).box(1.7,.21,.77,.10);
  boot.ink('#ffb993').push().mv(.25,.36,0).ball(.61,.36,.4).pop();
  boot.ink('#ffc976').mv(-.41,.19,0).lathe([[.28,0],[.38,.12],[.38,.40],[.33,.7],[.39,1.24]]);
  boot.ink('#ffd2ec').lathe([[.39,1.12],[.45,1.14],[.45,1.34],[.32,1.34],[.32,1.08]]);
  return [cup, rocks, boot];
}

export function ocean(k: Kit) {
  const pulse = Array.from({ length: 6 }, () => new T.Vector3(0, 0, 10));
  const beacons = Array.from({ length: 3 }, () => V());
  const velocity = new T.Vector2();
  const uniforms = {
    tZ: U.tZ, uCam: U.uCam, uBed: U.uBed,
    time: { value: 0 }, dawn: { value: 0 }, pulse: { value: pulse },
    beacons: { value: beacons }, velocity: { value: velocity },
  };
  const material = (fragmentShader: string) => new T.RawShaderMaterial({
    glslVersion: T.GLSL3, vertexShader: vertex, fragmentShader, uniforms, side: T.DoubleSide,
  });
  const sea = material(water), echoes = material(reflection);
  k.world.ground.visible = false;
  const plane = new Geo().grid(1, 1, (u, v) => [(u-.5)*620, 0, (v-.5)*620]);
  k.root.add(plane.mesh(sea));
  const objects = flotsam().map((g, i) => {
    const [x,z,s,yaw] = [[-2.8,-1,2.2,-.32],[3.7,-3.6,1.05,-.5],[1.95,-1.1,1.3,-.38]][i];
    const mesh = k.add(g.mesh(echoes), {x, z, s, yaw});
    mesh.visible = false;
    return mesh;
  });
  let count = 0;
  return {
    beacons, echoes,
    knock() {
      pulse[count++ % pulse.length].set(k.bed.x, k.bed.z, 0);
      objects[0].visible = true;
      if (count > 1) objects[1].visible = objects[2].visible = true;
    },
    update(dt: number, dawn: number) {
      for (const p of pulse) p.z += dt;
      if (!k.calm) uniforms.time.value += dt;
      uniforms.dawn.value = dawn;
      velocity.set(k.bed.fx, k.bed.fz).multiplyScalar(Math.min(1,k.bed.v/4));
      for (let i=0; i<objects.length; i++) {
        const o = objects[i];
        o.position.y = -.14 + .08*Math.sin(uniforms.time.value * 1.7 + i);
        o.rotation.z = (i ? .14 : -.18) + .10*Math.cos(uniforms.time.value * 1.3 + i);
      }
    },
    dispose() { sea.dispose(); echoes.dispose(); },
  };
}

/** The bed folds its legs inside a striped rubber ring. */
export function lifeRing() {
  const g = new Geo();
  for (let i=0; i<12; i++) {
    g.ink(i%3 === 0 ? '#fff5d7' : '#f15f7c').grid(8,10,(u,v) => {
      const a = (u+i)*Math.PI/6, b = v*2*Math.PI, r = .24*Math.cos(b);
      return [(1.07+r)*Math.cos(a),.25*Math.sin(b),(1.61+r)*Math.sin(a)];
    });
  }
  return g;
}

export function buoy(colour: string) {
  const g = new Geo();
  g.ink(colour).lathe([[.12,-.34],[.55,-.2],[.65,.03],[.55,.34],[.19,.66]],18);
  g.ink('#fff0dc').lathe([[.62,.18],[.59,.25],[.48,.4]],18);
  g.ink('#604798').lathe([[.18,.54],[.07,.8],[.07,1.65],[.23,1.72]],12);
  g.ink(colour).lathe([[.2,1.65],[.32,1.78],[.29,1.86],[.12,1.9]],12);
  g.ink('#fff19b', PAT.glow).mv(0,2.02,0).ball(.25,.3,.25);
  return g;
}
