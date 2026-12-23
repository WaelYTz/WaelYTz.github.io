// The look: every shape is drawn once into colour + shade + normal + id, then one pass adds the ink lines,
// the pencil hatching, the two-tone shade, fog, paper grain and the sky with the sleeping moon.
import * as T from 'three';
import { V, hex, rng } from './geo';

export interface Palette {
  /** sky: horizon, just above it, middle, top */
  sky: [string, string, string, string];
  /** fog near the ground and higher up */
  fog: [string, string];
  /** where fog starts, how fast it gets thick, how thick it can get */
  mist: [number, number, number];
  /** what the shade does to a colour */
  shade: string;
  ink: string;
  /** ground, second ground, third ground, path, edge of the path */
  ground: [string, string, string, string, string];
  /** direction the light comes from */
  key: [number, number, number];
  /** direction of the moon and its size (0.098 is the big one); leave out for a sky without a moon */
  moon?: [number, number, number, number];
  /** how bright the stars in the sky are, 1 when left out, 0 for daytime */
  stars?: number;
}
export const PALETTES: Record<'calm' | 'odd' | 'grand', Palette> = {
  calm: { sky: ['#ffb3cc', '#b875e6', '#5438b3', '#20135c'], fog: ['#ed9ed6', '#996be0'], mist: [20, 0.0165, 0.88], shade: '#8f75db', ink: '#1b0e45', ground: ['#856eed', '#7085f2', '#a878ed', '#faccee', '#5440b8'], key: [-0.42, 0.72, 0.62], moon: [0.268, 0.15, -0.95, 0.098] },
  odd: { sky: ['#ff9fc4', '#a05fd8', '#3f2a96', '#170c48'], fog: ['#d583cf', '#7a54c8'], mist: [22, 0.017, 0.9], shade: '#7d66d2', ink: '#160a3c', ground: ['#7a62dc', '#6476e2', '#9a6ade', '#f0bfe6', '#4a37a6'], key: [-0.5, 0.62, 0.6], moon: [0.24, 0.13, -0.96, 0.085] },
  grand: { sky: ['#ffd0a6', '#e88fc4', '#6a58d6', '#241a78'], fog: ['#ffbfae', '#a98ae6'], mist: [26, 0.013, 0.84], shade: '#8c80e0', ink: '#1b0e45', ground: ['#7f86f2', '#74a4f0', '#a68af2', '#ffe3cf', '#5650c0'], key: [-0.5, 0.66, 0.56], moon: [0.3, 0.17, -0.94, 0.11] },
};

/** between two palettes, k 0..1 */
export function mixPalette(a: Palette, b: Palette, k: number): Palette { const m = <A extends string[]>(p: A, q: A) => p.map((h, i) => { const u = hex(h), v = hex(q[i]); return '#' + u.map((x, j) => Math.round((x + (v[j] - x) * k) * 255).toString(16).padStart(2, '0')).join(''); }) as unknown as A; return { ...a, sky: m(a.sky, b.sky), fog: m(a.fog, b.fog), ground: m(a.ground, b.ground), shade: m([a.shade], [b.shade])[0], mist: a.mist.map((x, i) => x + (b.mist[i] - x) * k) as [number, number, number] }; }

export const LIGHTS = 8, SHADES = 12;
const c3 = (h: string) => V(...hex(h));
/** shared by every material */
export const U = {
  uT: { value: 0 }, uCam: { value: V() }, uKey: { value: V(-0.42, 0.72, 0.62).normalize() }, uMoon: { value: V(0.268, 0.15, -0.95).normalize() },
  uMap: { value: null as T.Texture | null }, uMapR: { value: new T.Vector4(0, 0, 1 / 128, 0) }, uTxt: { value: null as T.Texture | null }, tZ: { value: null as T.Texture | null },
  /** soft round shadows on the ground: middle and direction, 1 / half length and width */
  uShA: { value: Array.from({ length: SHADES }, () => new T.Vector4(0, 0, 1, 0)) }, uShB: { value: Array.from({ length: SHADES }, () => new T.Vector2(9, 9)) },
  /** the bed, and how much things in front of it should duck */
  uBed: { value: new T.Vector4(0, 0, 0, 0) },
  uG: { value: [0, 1, 2, 3, 4].map(() => V()) }, uGk: { value: new T.Vector2(0, 3.2) },
};
{
  const n = new Uint8Array(256 * 256 * 4), r = rng(77); for (let i = 0; i < n.length; i += 4) { n[i] = r() * 256; n[i + 3] = 255; }
  const z = new T.DataTexture(n, 256, 256, T.RGBAFormat); z.wrapS = z.wrapT = T.RepeatWrapping; z.magFilter = z.minFilter = T.LinearFilter; z.needsUpdate = true; U.tZ.value = z;
}
/** only for the last pass */
export const P = {
  tC: { value: null as T.Texture | null }, tN: { value: null as T.Texture | null }, tD: { value: null as T.Texture | null }, uR: { value: new T.Vector2() }, uT: U.uT, tZ: U.tZ, uF: { value: 0 }, uS: { value: 1 }, uNear: { value: 0.3 }, uFar: { value: 260 },
  uIVP: { value: new T.Matrix4() }, uCam: U.uCam, uMoon: U.uMoon, uMr: { value: 0.098 }, uL: { value: Array.from({ length: LIGHTS }, () => new T.Vector4()) }, uLc: { value: Array.from({ length: LIGHTS }, () => V()) }, uGl: { value: V() },
  uSk: { value: [0, 1, 2, 3].map(() => V()) }, uFo: { value: [V(), V()] }, uMist: { value: V() }, uShM: { value: V() }, INK: { value: V() }, uO: { value: new T.Vector2() }, uStars: { value: 1 }, uFade: { value: 1 }, uFadeC: { value: c3('#2a1a6e') },
};
export function applyPalette(p: Palette) {
  p.sky.forEach((h, i) => P.uSk.value[i].copy(c3(h))); p.fog.forEach((h, i) => P.uFo.value[i].copy(c3(h))); P.uMist.value.set(...p.mist); P.uShM.value.copy(c3(p.shade)); P.INK.value.copy(c3(p.ink));
  P.uStars.value = p.stars ?? 1; p.ground.forEach((h, i) => U.uG.value[i].copy(c3(h))); U.uKey.value.set(...p.key).normalize();
  if (p.moon) { U.uMoon.value.set(p.moon[0], p.moon[1], p.moon[2]).normalize(); P.uMr.value = p.moon[3]; } else { U.uMoon.value.set(0, 1, 0); P.uMr.value = 1e-4; }
}

const NOISE = /* glsl */ `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D tZ;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tZ,(i+f+.5)/256.,0.).r;}
`;
const GV = /* glsl */ `precision highp float;
in vec3 position;in vec3 normal;
#ifdef GLB
uniform vec3 uInfo;uniform vec3 uCol;
#ifdef VCOL
in vec4 color;
#endif
#ifdef ALB
in vec2 uv;
#endif
#else
in vec3 color;in vec3 aInfo;in vec2 uv;
#endif
#ifdef INST
in mat4 instanceMatrix;in vec4 iTint;
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uT;uniform vec4 uBed;uniform vec3 uCam;
out vec3 vN;out vec3 vC;out vec3 vW;out vec3 vP;out vec2 vUv;flat out vec3 vI;
void main(){mat4 M=modelMatrix;
#ifdef GLB
vI=uInfo;vC=uCol;
#ifdef VCOL
vC*=pow(color.rgb,vec3(.4545));
#endif
#ifdef ALB
vUv=uv;
#else
vUv=vec2(0.);
#endif
#else
vC=color;vI=aInfo;vUv=uv;
#endif
vec3 pq=position;
#ifdef INST
M=M*instanceMatrix;vC=mix(vC,vC*iTint.rgb,iTint.a);vI.x=fract(vI.x+float(gl_InstanceID%37)*.0275);
#ifdef DUCK
// something that stands between you and the bed makes itself small
if(uBed.w>.01){float s=length(M[0].xyz);vec3 a=uBed.xyz-uCam;float L=length(a);a/=L;vec3 q=M[3].xyz+vec3(0.,2.3*s,0.)-uCam;float t=dot(q,a);float k=max(smoothstep(1.5*s+.5,1.5*s+1.7,length(q-a*t)),smoothstep(L-1.2,L+.4,t));k=mix(1.,k,uBed.w);pq*=mix(.16,1.,k*k*(3.-2.*k));}
#endif
#endif
vec4 w=M*vec4(pq,1.);if(vI.z>0.){float s=vI.z*max(0.,position.y);w.x+=s*(sin(uT*1.3+w.x*.5+w.z*.3)*.10+sin(uT*2.7+w.z)*.03);}
vW=w.xyz;vP=position;vN=mat3(M)*(normal/vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz)));gl_Position=projectionMatrix*viewMatrix*w;}`;
const GF = /* glsl */ `precision highp float;precision highp int;
in vec3 vN;in vec3 vC;in vec3 vW;in vec3 vP;in vec2 vUv;flat in vec3 vI;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec3 uCam;uniform vec3 uKey;uniform vec3 uMoon;uniform float uT,uInk,uHatch,uSoft;uniform vec4 uTint;
#ifdef GROUND
uniform sampler2D uMap;uniform vec4 uMapR;uniform vec4 uShA[${SHADES}];uniform vec2 uShB[${SHADES}];uniform vec3 uG[5];uniform vec2 uGk;
#endif
#ifdef TXT
uniform sampler2D uTxt;
#endif
#ifdef ALB
uniform sampler2D uAlb;
#endif
${NOISE}
float star(vec2 p,float r){float a=atan(p.y,p.x),k=cos(floor(.5+a*5./6.2831)*6.2831/5.-a);return length(p)*k-r*mix(.55,1.,.5+.5*cos(a*5.));}
void main(){vec3 N=normalize(vN);vec3 E=normalize(uCam-vW);int P=int(vI.y+.5);if(dot(N,E)<0.&&P!=9)N=-N;vec3 c=vC;float id=vI.x,em=0.,ex=0.;
#ifdef ALB
{vec4 t=texture(uAlb,vUv);c=mix(c,c*t.rgb,t.a);}
#endif
#ifdef GROUND
{vec4 t=texture(uMap,(vW.xz-uMapR.xy)*uMapR.z+.5);float dv=length(uCam-vW);float n1=vn(vW.xz*1.7)-.5,n2=vn(vW.xz*6.)-.5;float e=(n1*.10+n2*.035)*mix(1.,.22,smoothstep(12.,42.,dv));float pth=smoothstep(.485,.50,t.r+e);
 vec3 g=mix(uG[0],uG[1],smoothstep(.45,.55,t.g+e*2.));g=mix(g,uG[2],smoothstep(.55,.6,t.b+e*2.));
 if(uGk.x<.5){vec2 gc=vW.xz*2.6;vec2 gi=floor(gc);vec2 gf=fract(gc)-.5-(vec2(h21(gi+4.),h21(gi+8.))-.5)*.5;float tk=smoothstep(.045,.02,abs(abs(gf.x)*1.5-.09-gf.y*.55))*step(abs(gf.y),.13)*step(.72,h21(gi))*smoothstep(30.,12.,dv);g=mix(g,g*.80,tk*.8);}
 else if(uGk.x<1.5){float b=vW.x/uGk.y+n1*.02,k=floor(b),f=abs(fract(b)-.5)*uGk.y;float zz=vW.z+h11(k)*37.,L=uGk.y*4.4,j=abs(fract(zz/L)-.5)*L;float w=.035+dv*.0016;float seam=max(smoothstep(uGk.y*.5-w*1.6,uGk.y*.5-w*.6,f),smoothstep(L*.5-w*1.6,L*.5-w*.6,j));g*=.93+.14*h21(vec2(k,floor(zz/L)));float gr=vn(vec2(vW.x*3.6,vW.z*.32+k*9.));g*=1.-.09*step(.60,gr)*smoothstep(46.,14.,dv);g=mix(g,uG[4]*.86,seam*.85);}
 else if(uGk.x<2.5){vec2 q=vW.xz/uGk.y,i=floor(q),f=fract(q);float h=h21(i),r=h21(i+17.);g=h<.30?uG[0]:h<.55?uG[1]:h<.80?uG[2]:mix(uG[2],uG[3],.45);vec2 a=f-.5;
  if(r<.24)g=mix(g,g*1.14,step(.5,fract(f.x*7.)));else if(r<.46){vec2 d=fract(f*6.)-.5;g=mix(g,mix(g,uG[3],.55),smoothstep(.22,.18,length(d)));}else if(r<.62){vec2 d=floor(f*6.);g=mix(g,g*.90,mod(d.x+d.y,2.));}else if(r<.74)g=mix(g,mix(g,uG[3],.6),step(star(a,.26),0.));
  vec2 ed=(.5-abs(a))*uGk.y;float m=min(ed.x,ed.y);g=mix(g,uG[4],smoothstep(.10+dv*.002,.04,m)*.7);float al=ed.x<ed.y?vW.z:vW.x;float st=smoothstep(.05,.03,abs(m-.26))*step(.42,fract(al*1.55))*smoothstep(44.,18.,dv);g=mix(g,vec3(1.,.97,.95),st*.9);}
 else{vec2 q=vW.xz/uGk.y,i=floor(q);g*=.92+.16*mod(i.x+i.y,2.);vec2 a=abs(fract(q)-.5);g=mix(g,uG[4],smoothstep(.485,.495,max(a.x,a.y))*.5);}
 c=mix(g,uG[3],pth);float rim=smoothstep(.455,.485,t.r+e)*(1.-pth);c=mix(c,uG[4],rim*.8);
 float ns=(vn(vW.xz*3.)-.5)*.16;ex=smoothstep(.44,.54,1.-t.a+ns*.6);
 for(int i=0;i<${SHADES};i++){vec4 a=uShA[i];vec2 d=vW.xz-a.xy;float s=length(vec2(d.x*a.z+d.y*a.w,-d.x*a.w+d.y*a.z)*uShB[i]);ex=max(ex,smoothstep(1.06,.98,s+ns));}}
#else
if(P==1)c=mix(c,vec3(1.,.96,.93),step(.5,fract(vP.y*7.)));
else if(P==2)c=mix(c,vec3(.78,.74,.98),step(.5,fract(vUv.y*9.)));
else if(P==3){vec2 g=vUv*vec2(9.,11.);g.x+=.5*mod(floor(g.y),2.);vec2 q=fract(g)-.5;float d=star(q,.24);c=mix(c,vec3(1.,.80,.36),step(d,0.));c=mix(c,c*vec3(.86,.62,.72),step(abs(fract(vUv.x*4.5)-.5),.012));}
else if(P==4){float r=vn(vec2(vP.x*9.+vP.z*7.,vP.y*2.));c*=.93+.12*step(.55,r);}
else if(P==5)em=1.;
else if(P==7){vec2 g=vUv*vec2(4.,15.);g.y+=.5*mod(floor(g.x),2.);vec2 f=fract(g)-.5;c=mix(c,vec3(.22,.13,.38),step(length(f*vec2(.75,1.5+f.x*1.6)),.20)*step(.35,h21(floor(g))));}
else if(P==8)c=mix(c,vec3(1.),step(.5,fract(vUv.y*14.)));
#ifdef TXT
else if(P==11){if(texture(uTxt,vUv).a<.5)discard;em=1.;}
#endif
else if(P==10){c=mix(c,vec3(.185,.145,.255),step(.5,fract(vUv.y*5.5+.2)));}
else if(P==15){float o=sin(vUv.x*6.2832),q=fract(vI.x*91.7);c=mix(c,vec3(.30,.235,.43),smoothstep(.04,.004,abs(vUv.y-.36-.095*q+.022*o)) * smoothstep(.5,.92,o));}
else if(P==20){
 // Brown iris, a rolled upper shadow and two reflections on the cornea.
 float angle=6.283185*vUv.x,r=vUv.y;
 vec2 p=vec2(cos(angle),sin(angle))*r;
 float glint=1.-smoothstep(.173,.221,length(p-vec2(-.32,.40)));
 float small=1.-smoothstep(.067,.11,length(p-vec2(.46,-.34)));
 float grain=.06*sin(29.*angle+2.*sin(13.*angle)+r*6.)+.03*cos(60.*angle);
 float light=clamp(.39-.67*p.y+grain,0.,1.);
 vec3 iris=mix(vec3(.155,.079,.09),vec3(.82,.45,.177),light);
 iris=mix(iris,vec3(.20,.084,.084),smoothstep(.74,.945,r));
 c=mix(vec3(.097,.054,.084),iris,smoothstep(.456,.575,length(p-vec2(0.,.07))));
 c+=vec3(.095,.096,.148)*(1.-smoothstep(.08,.48,abs(p.y-.49)))*(1.-smoothstep(.78,.97,r));
 c=mix(c,vec3(1.,.987,.966),glint+.87*small);em=1.;
}
else if(P==19){float stripes=fract(vUv.x*16.);c=mix(c,vec3(.98,.955,1.),1.-smoothstep(.08,.12,abs(stripes-.5)));}
else if(P==16){vec2 g=floor(vUv*6.);c=mix(c,c*.78,mod(g.x+g.y,2.));}
else if(P==17){vec2 g=vUv*vec2(10.,8.);g.x+=.5*mod(floor(g.y),2.);c=mix(c,vec3(1.,.97,.93),step(length(fract(g)-.5),.21));}
else if(P==18){float y=fract(vUv.y*9.);c=mix(c,c*vec3(.72,.72,.95),step(.86,y)*step(.08,vUv.x)*step(vUv.x,.92)*step(.1,vUv.y)*step(vUv.y,.95));}
#endif
float k=dot(N,uKey);float sh=.5+.42*k;
if(P==14){c=mix(c*vec3(1.,.80,.80),c,smoothstep(.16,.52,sh));sh=.66+.10*k;}else sh=mix(sh,.55+.3*k,.25);
sh-=ex*.5;
#ifdef GROUND
sh=max(sh,.62-ex*.6);
#else
{float rm=pow(1.-max(0.,dot(N,E)),2.5)*smoothstep(-.1,.7,dot(N,uMoon));if(P!=5)c=mix(c,vec3(1.,.93,.98),clamp(rm*.85,0.,.75));}
#endif
c=mix(c,uTint.rgb,uTint.a);
float dv=length(uCam-vW);float ln=uInk*(vI.z>.2?mix(.62,0.,smoothstep(8.,22.,dv)):vI.z>.15?mix(1.,0.,smoothstep(8.,18.,dv)):1.);
int pk=(em>.5?128:0)|(int(ln*7.+.5)<<4)|(int(uHatch*3.+.5)<<2)|int(uSoft*3.+.5);
vec3 a=N/(abs(N.x)+abs(N.y)+abs(N.z));vec2 oct=a.z>=0.?a.xy:(1.-abs(a.yx))*vec2(a.x>=0.?1.:-1.,a.y>=0.?1.:-1.);
o0=vec4(c,clamp(sh,0.,1.));o1=vec4(oct*.5+.5,id,float(pk)/255.);}`;
export const PV = /* glsl */ `precision highp float;in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const PF = /* glsl */ `precision highp float;precision highp int;in vec2 vUv;out vec4 o;
uniform sampler2D tC,tN,tD;uniform vec2 uR,uO;uniform float uT,uF,uS,uNear,uFar,uFade;uniform mat4 uIVP;uniform vec3 uCam,uMoon,uSk[4],uFo[2],uMist,uShM,INK,uFadeC;uniform vec4 uL[${LIGHTS}];uniform vec3 uLc[${LIGHTS}];uniform vec3 uGl;uniform float uMr,uStars;
${NOISE}
float lin(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 dec(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float ink(float a){return float((int(a*255.+.5)>>4)&7)/7.;}
float edge(vec2 u,vec2 px){vec4 a=texture(tN,u);float d=lin(texture(tD,u).r);vec3 n=dec(a.xy);float e=0.,la=ink(a.w);
 for(int i=0;i<4;i++){vec2 q=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(-1,0):vec2(0,-1);vec2 v=u+q*px;vec4 b=texture(tN,v);float f=lin(texture(tD,v).r);float m=min(d,f);
  float ed=smoothstep(.035,.09,abs(f-d)/m);float ei=step(.0025,abs(a.z-b.z))*step(m,uFar*.9);float en=smoothstep(.30,.75,1.-dot(n,dec(b.xy)))*.75*step(max(d,f),uFar*.9);
  e=max(e,max(ed,max(ei,en))*mix(1.,.24,smoothstep(15.,75.,m))*min(la,ink(b.w)));}return e;}
float hatch(vec2 p,float a,float sp,float sd){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;float r=floor(p.y/sp);float k=h11(r*1.7+sd);float y=fract(p.y/sp)-.5+(vn(vec2(p.x*.018+k*70.,r))-.5)*.8;return smoothstep(.20,.03,abs(y))*smoothstep(.30,.48,vn(vec2(p.x*.011+k*91.,r*2.7+sd)));}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
vec3 sky(vec3 d,vec2 q){float e=d.y;vec3 c=mix(uSk[0],uSk[1],smoothstep(-.02,.12,e));c=mix(c,uSk[2],smoothstep(.08,.32,e));c=mix(c,uSk[3],smoothstep(.26,.72,e));
 float bands=vn(vec2(atan(d.x,-d.z)*3.+vn(vec2(e*9.,3.))*1.5,e*17.));float sc=hatch(q,.10,9.,floor(uF/3.))*smoothstep(.52,.75,bands)*smoothstep(.62,.05,e);c=mix(c,c*1.22+vec3(.10,.05,.09),sc*.45);
 vec3 R=normalize(cross(uMoon,vec3(0.,1.,.0001))),U=cross(R,uMoon);float dm=dot(d,uMoon);vec2 p=vec2(dot(d,R),dot(d,U))/max(dm,.01)/uMr;float l=length(p);
 c+=vec3(1.,.80,.75)*exp(-max(0.,l-1.)*1.15)*.34*step(0.,dm);
 vec2 g=vec2(atan(d.x,-d.z)*17.,e*20.);vec2 ig=floor(g);float hh=h21(ig);if(uStars>.01&&hh>.62&&l>1.25){vec2 f=fract(g)-.5-(vec2(h21(ig+3.),h21(ig+7.))-.5)*.6;float s=mix(.03,.12,pow(h21(ig+11.),4.));float tw=.65+.35*sin(uT*1.6+hh*60.);float st=smoothstep(s,s*.35,length(f)*.55+min(abs(f.x),abs(f.y))*1.6);c=mix(c,vec3(1.,.95,.86),st*tw*uStars*smoothstep(.05,.3,e));}
 if(dm>0.&&l<1.12){vec2 w=(vec2(vn(q*.03+uF),vn(q*.03+uF+50.))-.5)*.035;vec2 m=p+w;float ll=length(m);vec3 mc=vec3(1.,.945,.72);float sh=smoothstep(.15,.95,length(m-vec2(-.42,.30)));mc=mix(mc,vec3(.98,.80,.66),smoothstep(.62,.66,sh+(vn(q*.05)-.5)*.2)*.75);
  for(int i=0;i<4;i++){vec2 cc=i==0?vec2(.50,.52):i==1?vec2(-.62,-.30):i==2?vec2(.12,-.70):vec2(-.25,.70);float r=i==0?.15:i==1?.11:i==2?.13:.08;mc=mix(mc,vec3(.95,.78,.60),smoothstep(r,r-.03,length(m-cc))*.7);}
  float ln=1e3;for(int s=-1;s<=1;s+=2){vec2 a=m-vec2(float(s)*.30,.05);float ar=abs(length(a)-.135);if(a.y<.0)ln=min(ln,ar);ln=min(ln,seg(a,vec2(float(s)*.135,0.),vec2(float(s)*.20,.02)));mc=mix(mc,vec3(1.,.62,.62),smoothstep(.12,.06,length((m-vec2(float(s)*.46,-.17))*vec2(1.,1.5)))*.75);}
  vec2 a=m-vec2(0.,-.13);if(a.y<0.)ln=min(ln,abs(length(a)-.07));mc=mix(mc,INK,smoothstep(.030,.012,ln));
  float mk=smoothstep(1.0,.985,ll);c=mix(c,mc,mk);c=mix(c,INK,smoothstep(.030,.010,abs(ll-.995))*.9);}
 return c;}
void main(){vec2 q=gl_FragCoord.xy/uS,qh=q+uO;vec2 px=uS/uR;float dd=texture(tD,vUv).r;vec4 nb=texture(tN,vUv);
 vec4 w4=uIVP*vec4(vUv*2.-1.,dd*2.-1.,1.);vec3 W=w4.xyz/w4.w;vec3 dir=normalize(W-uCam);vec3 col;float z=lin(dd);
 vec3 fogc=mix(uFo[0],uFo[1],smoothstep(-.02,.16,dir.y));
 if(dd>.99999)col=sky(dir,qh);else{vec4 c=texture(tC,vUv);vec3 alb=c.rgb;int A=int(nb.a*255.+.5);float em=float(A>>7),hs=float((A>>2)&3)/3.,sf=float(A&3)/3.;
  float nz=vn(mat2(.8,.6,-.6,.8)*qh*.11+uF*1.7)*.6+vn(mat2(.6,-.8,.8,.6)*qh*.27+uF*2.3)*.4-.5;float tone=c.a+nz*.12*(1.-sf);float lit=mix(smoothstep(.470,.500,tone),smoothstep(.24,.66,c.a),sf);vec3 sh=alb*uShM+vec3(.015,.0,.06);
  col=mix(sh,alb,lit);float ht=hatch(qh,-.72,6.5,floor(uF)*3.)*hs;col=mix(col,sh*vec3(.66,.60,.80),ht*(1.-lit)*.42);float dk=smoothstep(.34,.24,c.a);col=mix(col,sh*.72,dk*.55);col=mix(col,sh*.5,hatch(qh,.85,6.,floor(uF)*5.+9.)*dk*.35*hs);
  float hi=smoothstep(.875,.90,c.a+nz*.045);col=mix(col,min(vec3(1.),alb*1.08+.06),hi*.75);
  float ln8=(vn(qh*.07+uF)-.5)*.5;for(int i=0;i<${LIGHTS};i++){float r=distance(W,uL[i].xyz)+ln8;if(r>uL[i].w)continue;float k=smoothstep(uL[i].w,uL[i].w*.15,r);vec3 wl=min(vec3(1.),alb*(uLc[i]*1.12)+uLc[i]*.10);col=mix(col,wl,k*.72);}
  col=mix(col,alb,em);float f=1.-exp(-max(0.,z-uMist.x)*uMist.y);col=mix(col,fogc,f*uMist.z*(1.-em*.62));}
 vec2 wb=(vec2(vn(q*.030+uF*7.3),vn(q*.030+uF*3.1+40.))-.5)*3.2*px;float th=mix(.75,1.75,vn(q*.017+uF*.9+5.));
 float e=edge(vUv+wb,px*th);vec2 wc=(vec2(vn(q*.022+uF*5.3+90.),vn(q*.022+uF*2.1+140.))-.5)*5.5*px;float e2=edge(vUv+wc,px*.8);
 float gap=smoothstep(.18,.34,vn(q*.045+uF*2.));
 // on black hair: light lines between locks
 vec3 lk=INK;const vec3 LU=vec3(.30,.59,.11);if(dd<.99999&&e+e2>.02&&dot(texture(tC,vUv).rgb,LU)<.150){float m=1.;for(int i=0;i<4;i++){vec2 k=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(-1,0):vec2(0,-1);vec2 v=vUv+k*px*2.6;m*=step(dot(texture(tC,v).rgb,LU),.150)*step(texture(tD,v).r,.99999);}lk=mix(INK,vec3(.40,.33,.62),m);}
 col=mix(col,lk,clamp(e*mix(.55,1.,gap),0.,1.)*.93);col=mix(col,lk,e2*.34*gap);
 vec2 gq=(vUv-uGl.xy)*vec2(uR.x/uR.y,1.);float gl=exp(-dot(gq,gq)*uGl.z)*.16+exp(-dot(gq,gq)*uGl.z*8.)*.20;col+=vec3(1.,.66,.28)*gl*step(.001,uGl.z);
 float gr=vn(q*.9)*.5+vn(q*2.1+30.)*.5;col*=.955+.09*gr;vec2 v=vUv-.5;col*=1.-dot(v,v)*.42;col=mix(col,col*col*(3.-2.*col),.22);
 float fk=uFade*1.35-.35*vn(q*.02)-.0;col=mix(uFadeC*(.955+.09*gr),col,smoothstep(-.02,.16,fk-length(v)*.22+.02*uFade*9.));o=vec4(col,1.);}`;

export type InkMat = T.RawShaderMaterial & {
  /** strength of lines, pencil hatching, and how soft the shade is; all 0..1 */
  look(o: { ink?: number; hatch?: number; soft?: number }): InkMat;
  /** colour laid over everything, a is how much */
  tint: T.Vector4;
};
export interface InkOpts { instanced?: boolean; duck?: boolean; ground?: boolean; text?: boolean; ink?: number; hatch?: number; soft?: number; glb?: { map?: T.Texture | null; vertexColour?: boolean; colour?: T.Color; id: number; pat?: number } }
export function inkMat(o: InkOpts = {}): InkMat {
  const d: Record<string, number> = {}, own: Record<string, T.IUniform> = { uInk: { value: o.ink ?? 1 }, uHatch: { value: o.hatch ?? 1 }, uSoft: { value: o.soft ?? 0 }, uTint: { value: new T.Vector4(0, 0, 0, 0) } };
  if (o.instanced) d.INST = 1; if (o.duck) d.DUCK = 1; if (o.ground) d.GROUND = 1; if (o.text) d.TXT = 1;
  if (o.glb) { d.GLB = 1; own.uInfo = { value: V(o.glb.id / 255, o.glb.pat ?? 0, 0) }; own.uCol = { value: o.glb.colour ?? new T.Color(1, 1, 1) }; if (o.glb.vertexColour) d.VCOL = 1; if (o.glb.map) { d.ALB = 1; own.uAlb = { value: o.glb.map }; } }
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: GV, fragmentShader: GF, uniforms: { ...U, ...own }, side: T.DoubleSide, defines: d }) as InkMat;
  m.tint = own.uTint.value as T.Vector4;
  m.look = (l) => { if (l.ink != null) own.uInk.value = l.ink; if (l.hatch != null) own.uHatch.value = l.hatch; if (l.soft != null) own.uSoft.value = l.soft; return m; };
  return m;
}
/** the two materials almost everything uses */
export const INK = { solid: inkMat({ text: true }), many: inkMat({ instanced: true }), trees: inkMat({ instanced: true, duck: true }), ground: inkMat({ ground: true }) };
