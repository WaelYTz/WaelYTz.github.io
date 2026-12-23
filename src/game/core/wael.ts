// @ts-nocheck
// Wael. This is the final, approved character: do not change how he looks. Made in code; parts are apart so that they can move.
// Head space: x to his left, y to the top of the head, z out of the face.
import * as T from 'three';
import { Geo, V } from '../gfx/geo';
import { INK as MAT } from '../gfx/ink';
import { crown } from './bedparts';
export const INK='#1b0e45',SKIN='#ffdcc4',HAIR='#251d38',SKIN2='#ff9fae';
// ---- the head: a soft bowl, a little narrower towards the chin. on() gives a point on the face
export const RX=.445,RY=.43,RZ=.43;const tap=t=>t<0?1-.10*t*t:1-.02*t*t;
export const on=(x,y,k=0)=>{const t=Math.max(-.995,Math.min(.995,y/RY)),c=Math.sqrt(1-t*t),rx=RX*c*tap(t),rz=RZ*c,z=rz*Math.sqrt(Math.max(0,1-(x/rx)**2));return[x,y,z+k]};
const skull=(g,s=30)=>g.grid(s,Math.ceil(s*.7),(u,v)=>{const a=u*6.28318,f=v*3.14159,t=-Math.cos(f),c=Math.sin(f);return[RX*c*tap(t)*Math.cos(a),RY*t,RZ*c*Math.sin(a),[c*Math.cos(a)/RX,t/RY-(t<0?-.20*t*c*c*.6:0),c*Math.sin(a)/RZ]]});
// ---- hair: black, fluffy and never combed. short at the neck, ears free, spikes that stick out everywhere, a strand in the middle
export function hair(g,o={}){let id=o.id||200;const L=(P,W,H=.07,pw=.80)=>g.set(HAIR,id++,15).leaf(P,W,H,pw,[0,.02,0],12,20);
  g.set(HAIR,id++).grid(34,14,(u,v)=>{const a=u*6.28318,fr=Math.max(0,Math.sin(a)),sd=Math.abs(Math.cos(a)),m=2.22-1.26*Math.pow(fr,.6)-.44*sd*sd,f=v*m,q=[Math.sin(f)*Math.cos(a),Math.cos(f),Math.sin(f)*Math.sin(a)];return[q[0]*.505,q[1]*.500+.01,q[2]*.485-.012,q]});
  const lock=(d,y1,fl,r,W,H=.075,lift=0,tw=0)=>{const t=d*Math.PI/180,t2=t+tw,c=Math.cos(t),s=Math.sin(t),c2=Math.cos(t2),s2=Math.sin(t2);L([[c*.06,.49,s*.06-.04],[c*.38,.475+lift,s*.36-.02],[c*(.555+r),.250+lift*.6,s*(.525+r)],[c2*(.575+r),(y1+.25)*.5,s2*(.545+r)],[c2*(.575+r+fl*.45),y1+.045,s2*(.540+r+fl*.45)],[c2*(.590+r+fl),y1,s2*(.555+r+fl)]],W,H)};
  // under layer, ends at the ears and at the neck
  [[8,-.02,.13,.10],[-20,-.19,.13,-.12],[-44,-.31,.08,.12],[-66,-.40,.03,-.10],[-90,-.36,.04,.10],[-112,-.41,.03,-.10],[-136,-.32,.08,.12],[-160,-.19,.13,.12],[172,-.03,.13,-.10]].forEach(([d,y,f,t])=>lock(d,y,f,0,.170,.076,0,t));
  // upper layer, shorter, turned a little more so it looks slept on
  [[22,.13,.17,-.16],[-6,.05,.19,.18],[-36,-.03,.17,-.18],[-66,-.08,.15,.16],[-98,-.02,.17,-.16],[-130,-.07,.15,.18],[-160,.02,.18,-.18],[176,.09,.19,.16],[156,.14,.16,.16]].forEach(([d,y,f,t])=>lock(d,y,f,.045,.140,.066,.035,t));
  // fringe: everything falls to one side, all lengths different
  L([[-.06,.55,.03],[-.24,.555,.24],[-.390,.415,.330],[-.470,.240,.300],[-.580,.150,.300]],.115,.064);
  L([[-.04,.56,.04],[-.18,.565,.29],[-.300,.420,.405],[-.360,.260,.420],[-.455,.150,.400]],.105,.058);
  L([[-.03,.57,.05],[-.08,.565,.33],[-.150,.415,.470],[-.190,.250,.485],[-.275,.135,.468]],.092,.054);
  L([[.00,.575,.06],[.02,.565,.35],[.015,.400,.490],[-.020,.210,.510],[.005,.060,.505]],.068,.048);
  L([[.03,.57,.05],[.12,.565,.32],[.170,.415,.465],[.165,.270,.485],[.105,.165,.505]],.082,.050);
  L([[.05,.56,.04],[.21,.560,.28],[.300,.420,.400],[.330,.270,.420],[.285,.150,.450]],.100,.056);
  L([[.06,.55,.03],[.27,.550,.23],[.420,.410,.310],[.500,.250,.280],[.620,.185,.290]],.115,.064);
  // spikes on top
  L([[-.08,.49,-.03],[-.17,.600,-.01],[-.27,.665,.02],[-.40,.670,.05]],.095,.060);
  L([[-.02,.50,-.05],[-.04,.640,-.04],[-.09,.735,-.02],[-.18,.790,.02]],.085,.056);
  L([[.03,.50,-.05],[.08,.640,-.05],[.16,.720,-.04],[.27,.745,-.01]],.090,.058);
  L([[.09,.48,-.05],[.23,.575,-.04],[.35,.610,-.02],[.48,.585,.02]],.095,.060);
  L([[.00,.49,-.12],[.02,.590,-.20],[.00,.650,-.31],[-.06,.660,-.43]],.095,.060);return g}
// ---- face. mood 'asleep' or 'awake'. s=-1 is his right side (left in the picture)
export const MOUTH=on(-.012,-.250,-.006);
export function face(g,mood){const line=(P,r,id=31,col=INK)=>g.set(col,id,5).tube(P,r,7,2),
    patch=(x0,x1,lo,hi,k,col,id,p=5,nu=18,nv=8)=>g.set(col,id,p).grid(nu,nv,(u,v)=>{const x=x0+(x1-x0)*u,a=lo(x),b=Math.max(a,hi(x));return on(x,a+(b-a)*v,k)}),
    el=(cx,cy,rx,ry,q)=>x=>cy+q*ry*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2));
  for(const s of[-1,1]){
    for(let i=0;i<3;i++){const x=s*(.248+i*.034);line([on(x+.010,-.196,.002),on(x-.010,-.226,.002)],.0050,30,'#f0808a')}   // two or three little blush lines, no pink cheeks
    if(mood=='asleep'){const X=s*.192,Y=-.085,E=[];for(let i=0;i<=10;i++){const q=i/10*2-1;E.push(on(X+s*q*.088,Y-.046*(1-q*q)+.004*q,.004))}line(E,v=>.0125+.0075*Math.sin(v*3.14))}
    else{const X=s*.190,Y=-.090,W=.100,q=x=>s*(x-X)/W,lid=x=>Y+(s>0?.074:.058)+(s>0?.014:.022)*q(x)+.016*(1-q(x)**2),bot=el(X,Y-.004,W,.092,-1),x0=X-W*.985,x1=X+W*.985,cx=X-s*.010,ir=(rx,ry,cy)=>[Math.max(x0,cx-rx),Math.min(x1,cx+rx),x=>Math.max(bot(x),el(cx,cy,rx,ry,-1)(x)),x=>Math.min(lid(x),el(cx,cy,rx,ry,1)(x))];
      patch(x0,x1,bot,lid,-.001,'#fffaf4',32);patch(...ir(.074,.092,Y+.006),.0015,'#3d2218',33);patch(...ir(.055,.040,Y-.042),.0035,'#9a5f38',34,5,14,5);patch(...ir(.036,.050,Y+.008),.0055,'#170b14',35,5,14,6);
      const hl=(x,y,rx,ry)=>patch(x-rx,x+rx,el(x,y,rx,ry,-1),z=>Math.min(lid(z)-.006,el(x,y,rx,ry,1)(z)),.0085,'#ffffff',36,5,10,6);hl(cx-.027,Y+.038,.022,.026);hl(cx+.030,Y-.044,.011,.012);
      const E=[];for(let i=0;i<=10;i++){const x=X+s*W*1.06*(i/10*2-1);E.push(on(x,lid(x)+.004,.009))}line(E,v=>.0145+.0050*Math.sin(v*3.14));const B=[];for(let i=0;i<=8;i++){const x=X+W*.55*(i/8*2-1);B.push(on(x,bot(x),.004))}line(B,.0045)}
    // strong short brows, one of them up
    const up=mood=='awake'&&s>0,B=[];for(let i=0;i<=6;i++){const q=i/6*2-1;B.push(on(s*(.200+q*.060),(mood=='awake'?.058:.048)+(up?.036+.016*(1-q*q)-.004*q:.024*q+.004*(1-q*q)),.005))}line(B,v=>.0085+.0070*Math.sin(Math.min(1,v*1.15)*3.0),31,HAIR)}
  g.set('#ee9c86',30,14).push().mv(...on(0,-.160,-.002)).ball(.013,.010,.011,8).pop();
  // plaster on the cheek
  {const cx=.262,cy=-.268,ca=Math.cos(.42),sa=Math.sin(.42),R=(w,h,k,col,id,ox=0)=>g.set(col,id,5).grid(8,4,(u,v)=>{const a=(u*2-1)*w+ox,b=(v*2-1)*h*(1-.35*Math.pow(Math.abs(u*2-1),6));return on(cx+a*ca-b*sa,cy+a*sa+b*ca,k)});R(.066,.027,.006,'#f2b27a',37);R(.024,.0265,.009,'#ffe2bd',38)}
  if(mood=='asleep'){g.set('#a9e6ff',33).push().mv(...on(-.040,-.292,.002)).ball(.015,.027,.014,8).pop()}
  else{const M=[];for(let i=0;i<=10;i++){const q=i/10;M.push(on(-.056+q*.128,-.252-.012*Math.sin(q*3.14)+.040*q*q*q,.006))}line(M,v=>.0085+.0035*Math.sin(v*3.14));g.limb(on(.071,-.214,.006),on(.082,-.196,.006),.0085,.004,6);
    g.set('#ffffff',36,5).limb(on(.030,-.254,.005),on(.033,-.272,.005),.0115,.0035,8)}return g}
/** the open mouth of the sleeper, round its own middle, so that it can move when he mumbles; it belongs at MOUTH */
export function mouth(g){g.set('#8a2a4d',32,5).push().rot(.55,-.03,0).ball(.036,.026,.014,14).pop();const t=on(.006,-.236,.006);g.set('#ffffff',36,5).push().mv(t[0]-MOUTH[0],t[1]-MOUTH[1],t[2]-MOUTH[2]).rot(.5,0,0).ball(.010,.008,.006,6).pop();return g}
export function head(g,mood='asleep',withHair=true){g.set(SKIN,30,14);skull(g);for(const s of[-1,1]){g.set(SKIN,29,14).push().mv(s*.440,-.085,-.005).rot(0,s*.35,s*.10).ball(.050,.078,.052,12).pop()}face(g,mood);return withHair?hair(g):g}
export function pig(g,withCrown=true){g.set('#ffb0cb',40).ball(.225,.205,.20,18);g.set('#ff8fb4',41).push().mv(0,-.035,.185).ball(.080,.060,.050,12).pop();for(const s of[-1,1]){g.set('#b53d6c',42,5).push().mv(s*.028,-.035,.232).ball(.012,.018,.008,6).pop();g.set('#ff9dbf',43).push().mv(s*.135,.165,.03).rot(.2,0,-s*.5).ball(.062,.082,.030,10).pop();const E=[];for(let i=0;i<=4;i++){const q=i/4*2-1;E.push([s*.095+q*.032,.045-.020*(1-q*q),.176])}g.set(INK,44,5).tube(E,.0085,5,2)}if(!withCrown)return g;g.push().mv(0,.175,.01).rot(-.1,0,-.14);crown(g,.62);return g.pop()}
// ---- in the bed: on his side, one arm round the pig
export function arm(){const g=new Geo();g.set('#8f6bea',34,2).limb([-.30,.84,.16],[.16,.76,.62],.15,.125,12);g.set('#8f6bea',34,2).limb([.16,.76,.62],[-.02,.610,.92],.125,.112,12);g.set(SKIN,35,14).push().mv(-.100,.585,.985).ball(.100,.082,.088,12).pop();return g}
/** sitting up in the bed: only the body, he looks to +z, the head belongs at (0, 1.0, .03) */
export function sitting(){const g=new Geo();g.push().sc(1,1,.82);g.set('#8f6bea',34,2).grid(30,14,(u,v)=>{const a=u*6.28318,y=-.10+v*.74,r=[.300,.305,.300,.285,.260,.215,.150,.100],k=Math.min(6.999,v*7),i=Math.floor(k),R=r[i]+(r[i+1]-r[i])*(k-i);return[Math.cos(a)*R,y,Math.sin(a)*R]},true);g.pop();
  for(const s of[-1,1]){g.set('#8f6bea',38+(s>0),2).tube([[s*.170,.520,0],[s*.330,.350,.040],[s*.330,.170,.170],[s*.170,.110,.330]],v=>.105+.012*Math.sin(v*3.1),12,5);g.set(SKIN,29,14).push().mv(s*.125,.105,.375).ball(.078,.070,.074,12).pop()}
  g.set(SKIN,29,14).limb([0,.56,.01],[0,.72,.02],.070,.068,12);return g}
// ---- standing: striped tee that is too big, headphones, baggy shorts, a plaster on the knee, chunky shoes. a bit under three heads tall
export function standing(o={}){const g=new Geo(),PN='#3b3357',PN2='#554a7a';
  for(const s of[-1,1]){const x=s*.128;g.push().mv(x,0,.015).rot(0,s*.24,0);g.set('#ffffff',28).push().mv(0,.042,.045).ball(.106,.046,.172,16).pop();g.set('#8f6bea',27).push().mv(0,.092,.038).ball(.090,.066,.146,16).pop();g.set('#fff6e8',26).push().mv(0,.070,.170).ball(.070,.036,.046,12).pop();for(const q of[0,1])g.set('#ffffff',25).limb([-.038,.146-q*.016,.062+q*.042],[.038,.146-q*.016,.062+q*.042],.010,.010,6);if(s>0)g.set('#ffffff',25).tube([[.036,.140,.080],[.080,.110,.100],[.110,.050,.110],[.118,.014,.120]],.0085,6,3);g.pop();
    g.push().mv(x,0,.008);g.set('#ffffff',24).lathe([[.0001,.100],[.064,.100],[.066,.205],[.076,.214],[.076,.240],[.0001,.246]],16);g.pop();
    g.set(SKIN,29,14).tube([[x,.200,.010],[s*.131,.330,.018],[s*.130,.470,.008]],v=>.057+.006*Math.sin(v*3.1),12,4);if(s<0){g.set('#f2b27a',37,5).push().mv(x-.004,.335,.074).rot(-.05,-.05,.5).box(.075,.032,.012,.005,2).pop();g.set('#ffe2bd',38,5).push().mv(x-.004,.335,.079).rot(-.05,-.05,.5).box(.026,.031,.012,.004,1).pop()}
    g.set(PN,23).tube([[s*.142,.405,.010],[s*.136,.520,.008],[s*.105,.720,-.005]],v=>.132-.020*v,18,5);g.set(PN2,22).push().mv(s*.142,.402,.010).lathe([[.090,-.022],[.128,-.024],[.138,-.012],[.138,.018],[.126,.026],[.090,.024]],20).pop()}
  // tee: wide, a little crooked at the hem
  g.push().sc(1,1,.80);g.set('#9d74f2',34,10).grid(34,16,(u,v)=>{const a=u*6.28318,y=.640+v*.500+.016*Math.sin(a+.6)*(1-v),r=[.262,.268,.262,.246,.222,.186,.130,.090],k=Math.min(6.999,v*7),i=Math.floor(k),R=r[i]+(r[i+1]-r[i])*(k-i);return[Math.cos(a)*R,y,Math.sin(a)*R]},true);g.pop();
  for(const s of[-1,1]){g.set('#9d74f2',38,10).tube([[s*.150,1.075,0],[s*.262,.985,.010],[s*.330,.850,.022]],v=>.092+.018*v,14,5);g.set('#2f2541',37).tube([[s*.326,.858,.021],[s*.338,.832,.024]],.113,14,2);
    g.set(SKIN,29,14).tube([[s*.310,.880,.018],[s*.350,.740,.040],[s*.318,.625,.090],[s*.262,.585,.115]],v=>.052-.004*v,10,4)}
  // headphones
  {const P=[];for(let i=0;i<=16;i++){const a=(i/16*1.24-.12)*3.14159;P.push([Math.cos(a)*.190,1.120+.012*Math.sin(a),-Math.sin(a)*.165+.020])}g.set('#fbf8ff',48).tube(P,.022,9,2);for(const s of[-1,1]){g.push().mv(s*.165,1.085,.120).rot(1.05,0,s*.45);g.set('#3b3357',47).lathe([[.0001,-.036],[.060,-.036],[.074,-.020],[.074,.008],[.0001,.010]],18);g.set('#fbf8ff',48).lathe([[.074,.004],[.077,.016],[.070,.038],[.0001,.046]],18);g.set('#9d74f2',49,5).lathe([[.026,.044],[.034,.050],[.041,.044]],14);g.pop()}}
  g.set(SKIN,29,14).limb([0,1.06,0],[0,1.20,0],.066,.066,12);if(o.head===false)return g;g.push().mv(0,1.545,.015).rot(.03,-.06,-.045);head(g,o.mood||'awake');mouthOf(g,o.mood||'awake');g.pop();return g}
const mouthOf=(g,m)=>{if(m=='asleep'){g.push().mv(...MOUTH);mouth(g);g.pop()}};


// ---- the parts put together, ready to move
let G=null;const geos=()=>G??=(()=>{const talk=new Geo();talk.set('#7c1f45',32,5).ball(.040,.030,.014,12);return{hair:hair(new Geo()).build(),asleep:head(new Geo(),'asleep',false).build(),awake:head(new Geo(),'awake',false).build(),mouth:mouth(new Geo()).build(),talk:talk.build()}})();
/** a head that can change its face: set mood, call talk(0..1) while he speaks, blink(true) */
export class Head{g;a;w;m;o;_m='asleep';constructor(mood='asleep'){const q=geos();this.g=new T.Group();this.a=new T.Mesh(q.asleep,MAT.solid);this.w=new T.Mesh(q.awake,MAT.solid);this.m=new T.Mesh(q.mouth,MAT.solid);this.o=new T.Mesh(q.talk,MAT.solid);this.m.position.set(...MOUTH);this.o.position.set(...on(.012,-.262,.004));this.o.rotation.x=.55;this.g.add(new T.Mesh(q.hair,MAT.solid),this.a,this.w,this.m,this.o);this.mood=mood}
  set mood(m){this._m=m;this.a.visible=this.m.visible=m=='asleep';this.w.visible=m=='awake';this.o.visible=false}
  get mood(){return this._m}
  blink(on){if(this._m=='awake'){this.a.visible=on;this.w.visible=!on}}
  talk(k){this.m.scale.set(1+.25*k,1+1.5*k,1);this.o.visible=this._m=='awake'&&k>.12;this.o.scale.set(1,.3+k,1)}}
/** the plush pig; .crown is an object of its own */
export class Pig{g;crown;constructor(withCrown=true){this.g=new T.Group();this.g.add(pig(new Geo(),false).mesh(MAT.solid));this.crown=new T.Group();this.crown.position.set(0,.175,.01);this.crown.rotation.set(-.1,0,-.14,'YXZ');this.crown.add(crown(new Geo(),.62).mesh(MAT.solid));if(withCrown)this.g.add(this.crown)}}
/** Wael standing: .g is everything, .head can turn */
export class Standing{g;head;constructor(){this.g=new T.Group();this.g.add(standing({head:false}).mesh(MAT.solid));this.head=new Head('awake');this.head.g.position.set(0,1.545,.015);this.head.g.rotation.set(.03,-.06,-.045,'YXZ');this.g.add(this.head.g)}}
