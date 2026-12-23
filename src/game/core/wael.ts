// Wael. The portrait, bedtime scene and dream rider share a single sculpt.
// Head space has +z out of the face. Eyes, brows and blush follow the cheek surface.
import * as T from 'three';
import { Geo, lerp, type P3 } from '../gfx/geo';
import { INK as MAT } from '../gfx/ink';
import { crown } from './bedparts';

const INK='#211332', SKIN='#ffddc2', HAIR='#171426';
const RX=.467, RY=.37, RZ=.433;
// A broad cheek line with a short, soft chin. Sample the same contour for the face details.
function section(t:number) {
  const c = Math.sqrt(Math.max(0, 1-t*t));
  const low = Math.max(-t,0);
  return [RX*c**.84*(1-.071*low*low), RZ*c**.75, .04*low];
}
const on=(x:number,y:number,k=0): P3 => {
  const [w,d,z] = section(Math.max(-.999,Math.min(.999,y/RY)));
  return [x,y,z+d*Math.sqrt(Math.max(0,1-(x/w)**2))+k];
};
function skull(g:Geo) {
  g.grid(64,40,(u,v)=>{
    const a=u*Math.PI*2, t=-Math.cos(v*Math.PI), [w,d,z]=section(t);
    return [w*Math.cos(a), RY*t, z+d*Math.sin(a)];
  },true);
}

function hair(g:Geo) {
  let id=200;
  function lock(pts:P3[],width:number,depth=.073,col=HAIR) {
    g.set(col,id++,15).leaf(pts,width,depth,.56,[0,.035,0],16,20);
  }
  g.set(HAIR,id++).grid(44,20,(u,v)=>{
    const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
    const f=v*(2.39-1.34*Math.max(0,s)**.62-.54*c*c);
    return [c*.525*Math.sin(f), .032+.593*Math.cos(f), s*.524*Math.sin(f)-.022];
  });
  // Two overlapping rows with shorter flicks at the nape.
  for(const [a,y,f,w] of [[.08,-.18,.495,.155],[-.38,-.388,.464,.17],[-.92,-.37,.429,.18],[-1.51,-.439,.396,.19],[-2.12,-.39,.422,.178],[-2.68,-.42,.481,.191],[-3.22,-.138,.504,.167],[-.23,-.092,.557,.214],[-.9,-.182,.577,.198],[-1.64,-.21,.57,.225],[-2.38,-.15,.578,.21],[-2.97,-.057,.571,.194]]) {
    const p=(r:number,h:number,b:number):P3=>[Math.cos(a+b)*r,h,Math.sin(a+b)*r-.018];
    lock([p(.118,.551,.36),p(.39,.405,.12),p(.505,.139,0),p(.526,y+.139,-.026),p(f,y,-.19)],w,.095);
  }
  // Soft wings just covering the ears, the tips curling back towards the cheek.
  for (const s of [-1,1]) {
    lock([[s*.183,.431,.16],[s*.422,.314,.162],[s*.507,.164,.13],[s*.545,.022,.148],[s*.64,-.037,.092]],.175,.123);
    lock([[s*.232,.421,.155],[s*.388,.208,.30],[s*.443,.021,.241],[s*.354,-.179,.247]],.094,.067);
  }
  lock([[-.074,.459,.214],[-.296,.388,.285],[-.461,.233,.224],[-.541,.113,.089],[-.657,.13,.028]],.161,.099,'#221d37');
  lock([[-.051,.505,.101],[-.231,.578,.169],[-.438,.47,.149],[-.589,.418,.064]],.131,.102);
  lock([[-.036,.511,.234],[.166,.467,.312],[.351,.315,.378],[.48,.162,.269],[.582,.132,.177]],.191,.098,'#221e35');
  lock([[-.036,.507,.175],[.104,.591,.199],[.279,.573,.227],[.437,.48,.136],[.544,.482,.081]],.141,.106);
  // The fringe hangs independently of the rounder crown.
  lock([[-.059,.499,.23],[-.238,.427,.374],[-.340,.269,.404],[-.395,.085,.319],[-.383,-.025,.274]],.122,.078);
  lock([[-.046,.502,.226],[-.161,.42,.404],[-.214,.288,.484],[-.196,.113,.468],[-.165,.059,.451]],.105,.075,'#211b32');
  lock([[-.031,.553,.187],[-.058,.376,.483],[-.038,.203,.534],[.025,.058,.501],[.11,-.041,.458]],.112,.083,'#221c36');
  lock([[-.034,.501,.213],[.08,.392,.401],[.11,.242,.477],[.174,.13,.445]],.072,.049);
  lock([[.006,.489,.196],[.14,.426,.399],[.246,.363,.411],[.334,.24,.407]],.079,.043,'#27213c');
  lock([[-.032,.48,.117],[-.043,.618,.058],[-.143,.721,-.015],[-.238,.739,-.031],[-.315,.705,-.057]],.067,.061,'#241e37');
  return g;
}

type Mood = 'asleep'|'awake';
export type Face = 'smirk' | 'grin' | 'wink' | 'pout' | 'laugh' | 'rascal';
type Expression = Mood | Face | 'blink' | 'half';
const MOUTH=on(-.014,-.147,.002);
function head(expression:Expression) {
  const g = new Geo();
  const sleep = expression==='asleep', grin=expression==='grin', laugh=expression==='laugh';
  const wink=expression==='wink', pout=expression==='pout', cheeky=expression==='rascal';
  g.set(SKIN,30,14); skull(g);
  const line = (pts:P3[],r:number|((v:number)=>number), id=31,col=INK) => g.set(col,id,5).tube(pts,r,7,2);
  for (const s of [-1,1]) {
    g.set(SKIN,29,14).push().mv(s*.471,-.21,.006).rot(0,s*.35,s*.10).ball(.111,.12,.083,16).pop();
    g.set('#e59c8e',29,14).push().mv(s*.492,-.212,.072).ball(.058,.066,.014,12).pop();
    const X=s*.208,Y=-.036;
    if(laugh || (wink && s>0)) {
      const arc = Array.from({length:17},(_,i)=>{
        const t=i/8-1;
        return on(X+s*.102*t,Y+.069*(1-t*t)-.036+.011*t,.009);
      });
      line(arc,v=>.006+.014*Math.sin(v*Math.PI)**.48);
      if(wink) line([on(.281,-.048,.01),on(.346,-.026,.009)],.008);
    } else if(sleep || expression==='blink') {
      const curve = Array.from({length:14},(_,i)=>{
        const t=i/13*2-1;
        return on(X+s*t*.115,Y-.047*(1-t*t)-.017+.014*t,.006);
      });
      line(curve,v=>.006+.01*Math.sin(v*Math.PI)**.68,31,'#342038');
      if(sleep) {
        line(Array.from({length:9},(_,i)=>{const t=i/4-1; return on(X+s*t*.091, Y-.019*(1-t*t)-.011+.009*t,.006)}),.008,30,'#b35f63');
        for (let i=0;i<3;i++) {
          const x = s*(.202+.037*i);
          line([on(x+.004,-.113,.005),on(x-.006,-.144,.005)],.007,30,'#ec8c8a');
        }
      }
    } else {
      // Slightly wider along the curved cheek so the eye reads as a circle from the front.
      const half = expression==='half';
      const oval = (cx:number,cy:number,w:number,h:number,z:number,col:string,id:number) => {
        g.set(col,id,id === 33 ? 20 : 5).grid(40,9,(u,r)=>{
          const a=2*Math.PI*u,x=cx+Math.cos(a)*r*w;
          const y=cy+Math.sin(a)*r*h;
          return on(x,half ? Y+(y-Y)*.49-.023 : y,z);
        },true);
      };
      oval(X,Y,.124,.111,.003,'#3a2033',31);
      oval(X,Y-.005,.115,.102,.005,'#fff8f4',32);
      oval(X-s*.007+(pout?.016:0),Y+.002,.095,.098,.008,'#764329',33);
      if(pout || cheeky || (grin && s<0)) {
        const lid=(u:number) => (pout?.007:cheeky?-.027:.031)+u*(pout?.061:cheeky?.027:.047);
        g.set(SKIN,30,14).grid(28,8,(u,v)=>{
          const t=2*u-1;
          return on(X+s*t*.137,lid(t)+v*(.128-lid(t)),.01);
        });
        line(Array.from({length:14},(_,i)=>{const t=i/6.5-1;return on(X+s*.121*t,lid(.883*t),.014)}),
          v=>.006+.008*Math.sin(v*Math.PI));
      }
    }
    const up=!sleep&&s>0;
    line(Array.from({length:9},(_,i)=>{
      const t=i/4-1;
      if(pout || cheeky) return on(s*(.215+t*.083),.081+.053*t+.018*(1-t*t),.015);
      if(laugh) return on(s*(.22+t*.079),.081+.045*(1-t*t),.008);
      return on(s*(.218+t*.073),(sleep?.054:.102)+(up?.021+.038*(1-t*t)-.018*t:.029*t+.008*(1-t*t)),.006);
    }),v=>.006+.009*Math.sin(Math.min(1,v*1.13)*3.05),31,HAIR);
    if (pout || wink || laugh) {
      g.set(pout?'#ffb4a2':'#ffb099',30,5).grid(24,5,(u,r)=>{
        const a=u*Math.PI*2;
        return on(s*.266+.068*r*Math.cos(a),(pout?-.17:-.147)+.029*r*Math.sin(a),.004);
      });
    }
    if(!sleep) for (let i=0;i<3;i++) {
      const x=s*(.246+i*.029), y=-.169;
      line([on(x+.004,y,.006),on(x-.006,y-.021,.006)],.0045,30,'#ef8e81');
    }
  }
  if(grin || wink || laugh || cheeky) {
    // A separate mouth shape for each expression, fitted to the curved cheek.
    const w = laugh?.104:cheeky?.083:grin?.092:.104;
    const lip = (t:number) => (grin?-.158:-.146) + (laugh ? .01 : .019)*t + (grin ? .01 : .018)*t*t;
    const open = (t:number) => (laugh?.119:grin?.059:wink?.078:.035)*Math.max(0,1-t*t)**.78;
    const draw = (width:number,lo:(t:number)=>number,hi:(t:number)=>number,col:string,z:number,id:number) =>
      g.set(col,id,5).grid(32,8,(u,v)=>{
        const t=width*(2*u-1);
        return on(.006+w*t,lerp(lo(t),hi(t),v),z);
      });
    draw(1,t=>lip(t)-open(t),lip,'#4c2034',.006,31);
    if (!cheeky) draw(.92,t=>lip(t)-open(t)*(grin?.86:.28),t=>lip(t)-.004,'#fffdf4',.009,38);
    if (!grin) {
      const h = cheeky?.064:.027;
      draw(.68,t=>lip(t)-open(t)+.003-(cheeky?h*Math.sqrt(Math.max(0,1-t*t/.4624)):0),
        t=>lip(t)-open(t)+.005+(cheeky?.014:h)*(1-t*t/.4624),'#f7818e',.012,37);
      if(cheeky) line([on(.01,-.169,.016),on(.011,-.196,.016)],.004,31,'#bb5262');
    }
    if(grin) line([on(.107,-.12,.01),on(.122,-.093,.01)],.007);
  } else if(pout) {
    line(Array.from({length:21},(_,i)=>{
      const t=i/10-1;
      return on(.058*t,-.196+.02*(1-t*t)-.009*Math.cos(t*5),.009);
    }),.007);
    for(const s of [-1,1]) line([on(s*.189,-.195,.006),on(s*.2,-.224,.006),on(s*.17,-.238,.006)],.004,31,'#c98170');
  } else if(!sleep) {
    const smile = Array.from({length:15},(_,i)=>{
      const t=i/14; return on(-.052+t*.115,-.161-.015*Math.sin(t*Math.PI)-.01*t+.04*t**4,.007);
    });
    line(smile,v=>.004+.007*Math.sin(v*Math.PI),31,'#47233a');
  }
  return g;
}
function mouth() {
  const g=new Geo();
  g.set('#872041',32,5).push().rot(.48,-.03,0).ball(.033,.022,.014,14).pop();
  g.set('#ffad9f',33,5).push().mv(0,-.01,.014).rot(.5,0,0).ball(.016,.006,.004,8).pop();
  return g;
}
export function pig(g:Geo,withCrown=true){g.set('#ffb0cb',40).ball(.225,.205,.20,18);g.set('#ff8fb4',41).push().mv(0,-.035,.185).ball(.080,.060,.050,12).pop();for(const s of[-1,1]){g.set('#b53d6c',42,5).push().mv(s*.028,-.035,.232).ball(.012,.018,.008,6).pop();g.set('#ff9dbf',43).push().mv(s*.135,.165,.03).rot(.2,0,-s*.5).ball(.062,.082,.030,10).pop();const E:P3[]=[];for(let i=0;i<=4;i++){const q=i/4*2-1;E.push([s*.095+q*.032,.045-.020*(1-q*q),.176])}g.set(INK,44,5).tube(E,.0085,5,2)}if(!withCrown)return g;g.push().mv(0,.175,.01).rot(-.1,0,-.14);crown(g,.62);return g.pop()}
// ---- in the bed: on his side, one arm round the pig
export function arm() {
  const g=new Geo();
  g.set('#8f6bea',34,2).tube([[-.30,.84,.16],[.015,.84,.46],[.16,.72,.68],[.11,.58,.91],[-.058,.553,1.047]],v=>.135-.04*v,16,5);
  g.set(SKIN,35,14).push().mv(-.133,.565,1.079).ball(.102,.083,.085,14).pop();
  g.push().mv(-.17,.61,1.096).ball(.051,.051,.046,10).pop();
  return g;
}
/** sitting up in the bed: only the body, he looks to +z, the head belongs at (0, 1.0, .03) */
export function sitting(){const g=new Geo();g.push().sc(1,1,.82);g.set('#8f6bea',34,2).grid(30,14,(u,v)=>{const a=u*6.28318,y=-.10+v*.74,r=[.300,.305,.300,.285,.260,.215,.150,.100],k=Math.min(6.999,v*7),i=Math.floor(k),R=r[i]+(r[i+1]-r[i])*(k-i);return[Math.cos(a)*R,y,Math.sin(a)*R]},true);g.pop();
  for(const s of[-1,1]){g.set('#8f6bea',38+Number(s>0),2).tube([[s*.170,.520,0],[s*.330,.350,.040],[s*.330,.170,.170],[s*.170,.110,.330]],v=>.105+.012*Math.sin(v*3.1),12,5);g.set(SKIN,29,14).push().mv(s*.125,.105,.375).ball(.078,.070,.074,12).pop()}
  g.set(SKIN,29,14).limb([0,.56,.01],[0,.72,.02],.070,.068,12);return g}
// The torso, shoulders and hands share a pivot just above the hips.
export type Stance = 'hips' | 'folded' | 'lean' | 'peace';
export const SIGNATURE: Stance = 'folded';
function attitude(stance: Stance) {
  if (stance==='lean') return [.265,.145,-.126] as const;
  if (stance==='peace') return [-.046,-.109,.097] as const;
  if (stance==='folded') return [-.094,.288,-.046] as const;
  return [0,0,0] as const;
}
export function standing(stance: Stance=SIGNATURE) {
  const g=new Geo(), tee='#f2efff', seam='#bcaaf7', pants='#534e86', cuff='#7168a2', white='#fffaf3';
  for(const side of [-1,1]) {
    const x = stance==='lean' ? side*.168 : stance==='peace' ? (side>0?.303:-.17)
      : stance==='folded' ? (side>0?.187:-.317) : side>0?.239:-.306;
    const toe = stance==='lean' ? -.077*side : side<0?-.355:.145;
    const z = stance==='folded' ? -.108*side : -.016*side;
    g.push().mv(x,0,z).rot(0,toe,0).sc(1.09,1.08,1.12);
    // Join every layer on the same contour. The curved toe, welt and
    // outsole share a footprint, even when seen from the side mid-stride.
    const shoe=(profile:number[][])=>{
      g.grid(36,profile.length-1,(u,v)=>{
        const a=u*2*Math.PI, k=v*(profile.length-1), i=Math.min(Math.floor(k),profile.length-2);
        const d=(j:number)=>lerp(profile[i][j],profile[i+1][j],k-i);
        const round=(x:number)=>Math.sign(x)*Math.abs(x)**.78;
        const z=round(Math.sin(a));
        return [round(Math.cos(a))*d(1)*(1+.037*z),d(0)+Math.max(z,0)**4*.011,d(2)*z+d(3)];
      },true);
    };
    g.set(white,21);
    shoe([[.006,0,0,.06],[.006,.137,.218,.06],[.017,.152,.229,.06],[.061,.156,.231,.06],[.078,.152,.228,.06]]);
    g.set('#67519e',22);
    shoe([[.076,.152,.228,.06],[.081,.153,.229,.06],[.095,.152,.228,.06],[.099,.15,.226,.06]]);
    g.set('#a494ef',23);
    shoe([[.097,.15,.226,.06],[.125,.15,.222,.058],[.155,.147,.211,.055],[.197,.141,.178,.03],[.236,.135,.143,.005],[.266,.12,.115,-.004],[.268,0,0,0]]);
    g.set(white,24).push().mv(0,.122,.221).ball(.132,.056,.074,22).pop();
    g.set('#60489d',25).push().mv(0,.26,-.006).lathe([[.121,-.045],[.138,-.018],[.137,.026],[.12,.036],[.094,.027]],24).pop();
    for(let j=0;j<3;j++) {
      const dz=.133+j*.041, y=.253-j*.025;
      g.set(white,26).tube([[-.084,y-.03,dz-.017],[0,y,dz+.008],[.084,y-.03,dz-.017]],.0115,8,3);
    }
    g.pop();
    // One planted leg below the hip. The other knee follows the outward toe.
    const relaxed=side<0 && stance==='folded';
    const kneeX=relaxed ? x+.027 : lerp(x,side*.151+.006,.42);
    const kneeZ=relaxed ? z+.075 : z*.52+.034;
    const ankleX=lerp(x,kneeX,.24);
    g.set(pants,side>0?28:27).tube([[x,.267,z],[ankleX,.414,lerp(z,kneeZ,.23)],
      [lerp(x,kneeX,.67),.566,lerp(z,kneeZ,.72)],[kneeX,.665,kneeZ],
      [lerp(kneeX,side*.152+.006,.6),.914,kneeZ*.42],[side*.128+.022,1.164,0]],
      t=>.111+.054*t+.012*Math.exp(-((t-.203)**2)/.0035)+.005*Math.sin(13*t),24,6);
    g.set(cuff,29).push().mv(ankleX,.356,lerp(z,kneeZ,.16)).rot(.055,0,relaxed?-.07:.024)
      .lathe([[.101,-.064],[.133,-.066],[.145,-.054],[.146,.039],[.141,.055],[.121,.06],[.103,.037]],26).pop();
  }
  g.push().mv(0,1.11,0).rot(...attitude(stance)).mv(0,-1.11,0);
  // Each ring can tip independently at the tucked corner.
  const shirt=(u:number,v:number):P3=>{
    const a=u*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    const r=.308+.01*Math.sin(v*5)-.06*v-.113*v**7;
    const hem=1.108+.052*c+.037*Math.sin(a+.3);
    const y=lerp(hem,1.737,v)-.096*Math.max(0,1-2*Math.abs(c))*Math.max(0,s)*v**7;
    return [r*c+.031*(1-v),y,r*s*.74+.011];
  };
  g.set(tee,34).grid(44,22,shirt,true);
  g.set(seam,35).grid(44,3,(u,v)=>{ const [x,y,z]=shirt(u,.051*v);return [x*1.025,y,z*1.025]; },true);
  g.set('#927ed3',36).grid(44,3,(u,v)=>{ const [x,y,z]=shirt(u,.948+.052*v);return [x*1.026,y,z*1.026]; },true);
  g.set(SKIN,30,14).limb([0,1.65,.005],[0,1.904,.018],.109,.098,18);
  for (const s of [-1,1]) {
    const offset=s>0?.032:0;
    const p=(x:number,y:number,z:number):P3=>[s*x+offset,y+s*.024,z];
    if (stance==='folded') {
      const y = s>0 ? 1.325 : 1.474;
      const a = s>0 ? .24 : .288;
      g.set(tee,37).tube([p(.136,1.633,0),p(.245,1.58,.035),p(.29,1.432,.096)],t=>.099+.034*t,18,5);
      g.set(seam,38).push().mv(...p(.29,1.443,.094)).rot(-.4,0,s*.226)
        .lathe([[.07,-.04],[.132,-.038],[.137,.005],[.125,.012]],18).pop();
      g.set(SKIN,39+(s>0?1:0),14).tube([p(.29,1.45,.088),p(.265,1.341,.184),p(.19,1.331,a),p(-.08,y,a+.021),p(-.222,y+.024,a-.04)],t=>.064-.008*t,16,6);
      g.push().mv(...p(-.227,y+.028,a-.035)).rot(0,s*.24,-s*.126);
      g.set(SKIN,41,14).ball(.073,.064,.051,16);
      for(let i=0;i<3;i++) g.push().mv(-s*.041,.026-.027*i,.008).ball(.047,.018,.031,9).pop();
      g.pop();
      continue;
    }
    if(stance==='lean') {
      g.set(tee,37).tube([p(.132,1.632,0),p(.242,1.561,-.083),p(.295,1.454,-.194)],t=>.104+.049*t,18,6);
      g.set(seam,38).push().mv(...p(.293,1.458,-.19)).rot(.78,0,s*.332)
        .lathe([[.074,-.035],[.148,-.031],[.151,.011],[.145,.015]],20).pop();
      g.set(SKIN,39,14).tube([p(.295,1.454,-.18),p(.308,1.312,-.25),p(.248,1.21,-.265),p(.017,1.138,-.315)],t=>.067-.019*t,16,6);
      g.push().mv(...p(0,1.12,-.315)).ball(.079,.065,.058,12).pop();
      continue;
    }
    if(stance==='peace' && s<0) {
      g.set(tee,37).tube([p(.146,1.62,0),p(.263,1.56,.077),p(.375,1.466,.177)],t=>.1+.045*t,18,5);
      g.set(seam,38).push().mv(...p(.373,1.462,.174)).rot(-.685,0,-.776)
        .lathe([[.066,-.038],[.145,-.037],[.15,.006],[.137,.012]],18).pop();
      g.set(SKIN,39,14).tube([p(.369,1.48,.169),p(.47,1.431,.265),p(.497,1.535,.315),p(.468,1.754,.396)],t=>.065-.013*t,16,6);
      g.push().mv(...p(.462,1.777,.41)).rot(.03,-.34,-.21);
      g.set(SKIN,40,14).ball(.079,.095,.059,16);
      for(const d of [-1,1]) {
        const a:P3 = [d*.03,.053,0], b:P3 = [d*.083,.209,0];
        g.set(SKIN,41,14).limb(a,b,.026,.021,10).push().mv(...b).ball(.021,.022,.021,10).pop();
        g.set(SKIN,42,14).push().mv(d*.022,.014,.045).ball(.022,.036,.023,10).pop();
      }
      g.set(SKIN,43,14).push().mv(.04,-.008,.059).rot(0,.02,.9).ball(.026,.057,.023,12).pop();
      g.pop();
      continue;
    }
    // The elbows point back slightly so the folded forearms clear the shirt.
    g.set(tee,37).tube([p(.127,1.636,0),p(.259,1.581,-.005),p(.383,1.464,-.027)],t=>.091+.039*t,20,6);
    g.set(seam,38).push().mv(...p(.381,1.466,-.024)).rot(.07,0,s*.8)
      .lathe([[.066,-.032],[.131,-.031],[.137,-.026],[.137,.013],[.126,.016]],20).pop();
    g.set(SKIN,39,14).tube([p(.381,1.471,-.019),p(.469,1.381,-.039),p(.485,1.328,.007),p(.409,1.266,.095),p(.321,1.248,.144)],t=>.06+.008*Math.sin(t*3)-.009*t,16,5);
    g.set(SKIN,40,14).push().mv(...p(.285,1.235,.163)).rot(-.24,-s*.44,s*.17);
    g.ball(.078,.067,.052,16);
    g.push().mv(-s*.027,.045,.026).rot(0,0,-s*.34).ball(.045,.028,.03,10).pop();
    for(let i=0;i<3;i++) g.push().mv(-s*(.044+i*.006),.014-.025*i,.008).ball(.041,.017,.033,9).pop();
    g.pop();
  }
  g.set('#7358c4',42).push().mv(.158,1.461,.182).rot(0,.54,-.17).star(.067).pop();
  return g.pop();
}

// A soft striped nightcap with a star on the tip.
function nightcap() {
  const g = new Geo();
  g.set('#aaa3f6',65,19).tube([[0,.331,-.03],[.036,.516,-.027],[.216,.685,-.01],[.514,.654,.013],[.71,.497,.047],[.771,.253,.124]],
    v=>.028+.507*Math.pow(1-v,1.44),36,7);
  g.set('#efeaff',66).push().mv(0,.372,0).rot(0,0,-.048).sc(1,1,.936).lathe([[.493,-.075],[.563,-.06],[.573,-.026],[.558,.055],[.526,.077],[.485,.058]],36).pop();
  g.set('#ffdc70',69,5).push().mv(.779,.229,.128).rot(0,.08,-.19).star(.113).pop();
  return g;
}

// The small crowned pig from the reference, stuffed from its ears down to its hooves.
function plush() {
  const g = pig(new Geo(),false);
  g.set('#ffa6bf',76).push().mv(0,-.235,-.026).ball(.177,.19,.166,18).pop();
  g.set('#ffcccf',76).push().mv(0,-.246,.106).ball(.13,.138,.049,16).pop();
  g.set('#bd284f',77).push().mv(0,-.227,-.14).rot(.18,0,.04).ball(.218,.214,.078,16).pop();
  g.set('#df3655',77).push().mv(0,-.151,0).ball(.191,.057,.152,20).pop();
  g.set('#ffc93c',78).push().mv(0,-.172,.157).star(.042).pop();
  for(const s of [-1,1]) {
    g.set('#ffadc6',80).push().mv(.164*s,-.211,.046).rot(-.48,0,.49*s).ball(.069,.105,.069,14).pop();
    g.set('#ec819e',81).push().mv(.197*s,-.279,.08).ball(.058,.046,.059,12).pop();
    g.set('#ffadc6',82).push().mv(.112*s,-.354,.094).rot(.33,0,-.11*s).ball(.084,.092,.109,14).pop();
    g.set('#e8809e',83).push().mv(.115*s,-.357,.178).ball(.068,.066,.037,14).pop();
    g.set('#ff83a8',40).push().mv(s*.135,-.026,.151).rot(0,.58*s,0).ball(.038,.021,.009,10).pop();
  }
  return g;
}

// Fixed meshes are shared by the player, bedroom and character sheet.
const meshes = new Map<Expression | 'hair' | 'mouth' | 'talk', T.BufferGeometry>();
function shape(key: Expression | 'hair' | 'mouth' | 'talk') {
  let geometry=meshes.get(key);
  if (!geometry) {
    const g = key === 'hair' ? hair(new Geo()) : key === 'mouth' ? mouth() :
      key === 'talk' ? new Geo().set('#802145',32,5).ball(.044,.026,.014,14) : head(key);
    geometry=g.build(); meshes.set(key,geometry);
  }
  return new T.Mesh(geometry,MAT.solid);
}

export class Head {
  readonly g = new T.Group();
  readonly w = shape('awake');
  private a = shape('asleep');
  private m = shape('mouth');
  private o = shape('talk');
  private eyelids = shape('blink');
  private state: Mood = 'asleep';
  constructor(mood:Mood='asleep', capped=false) {
    this.m.position.set(...MOUTH);
    this.o.position.set(...on(.003,-.17,.01)); this.o.rotation.x=.48;
    this.g.add(shape('hair'),this.a,this.w,this.m,this.o,this.eyelids);
    if (capped) {
      const locks = this.g.children[0];
      locks.scale.y=.676;
      locks.position.y=.006;
      this.g.add(nightcap().mesh(MAT.solid));
    }
    this.mood=mood;
  }
  set mood(m:Mood) {
    this.state=m; this.a.visible=this.m.visible=m==='asleep'; this.w.visible=m==='awake';
    this.eyelids.visible=this.o.visible=false;
  }
  get mood() { return this.state; }
  blink(on:boolean) {
    if (this.state==='awake') { this.eyelids.visible=on; this.w.visible=!on; }
  }
  express(face:Face) {
    this.w.geometry=shape(face).geometry;
    this.mood='awake';
  }
  half() {
    this.blink(true);
    if (this.eyelids.geometry !== meshes.get('half')) this.eyelids.geometry = shape('half').geometry;
  }
  talk(k:number) {
    this.m.scale.set(1+.23*k,1+1.2*k,1);
    this.o.visible=this.state==='awake'&&k>.12; this.o.scale.set(1,.3+k,1);
  }
}
/** the plush pig; .crown is an object of its own */
export class Pig{g;crown;constructor(withCrown=true){this.g=new T.Group();this.g.add(plush().mesh(MAT.solid));this.crown=new T.Group();this.crown.position.set(0,.175,.01);this.crown.rotation.set(-.1,0,-.14,'YXZ');this.crown.add(crown(new Geo(),.62).mesh(MAT.solid));if(withCrown)this.g.add(this.crown)}}
/** Wael standing: .g is everything, .head can turn */
export class Standing {
  readonly g = new T.Group();
  readonly head = new Head('awake');
  private positions: T.BufferAttribute;
  private neutral?: Float32Array;
  private headY: number;
  private rightFoot = 0;
  constructor(stance:Stance=SIGNATURE) {
    const torso = standing(stance).mesh(MAT.solid);
    this.positions = torso.geometry.getAttribute('position') as T.BufferAttribute;
    this.g.add(torso);
    // The shoes have the same paint IDs. Split at the second sole to keep its laces together.
    const info = torso.geometry.getAttribute('aInfo');
    for (let i=1;i<info.count;i++) {
      if (Math.round(info.getX(i)*255)===21 && Math.round(info.getX(i-1)*255)!==21) {
        this.rightFoot=i;
        break;
      }
    }
    this.head.g.children[0].scale.set(1.018,1.01,1.02);
    const [pitch,yaw,roll]=attitude(stance);
    this.head.g.position.set(-.028,1.021,.014).applyEuler(new T.Euler(pitch,yaw,roll,'YXZ')).y+=1.11;
    if (stance==='folded') this.head.g.rotation.set(-.143,.074,-.101,'YXZ');
    else if (stance==='lean') this.head.g.rotation.set(.082,-.093,-.242,'YXZ');
    else if (stance==='peace') this.head.g.rotation.set(.036,-.171,.165,'YXZ');
    else this.head.g.rotation.set(-.111,-.142,.117,'YXZ');
    this.headY=this.head.g.position.y;
    this.g.add(this.head.g);
  }
  // One short stride per foot. The stance foot moves back relative to the hip
  // while the swinging foot bends at the knee and rolls onto its heel.
  stride(progress:number, distance:number) {
    const p=this.positions, base=this.neutral ??= new Float32Array(p.array);
    const stride = (part:number) => {
      const t=Math.max(0,Math.min(1,part)), arch=Math.sin(t*Math.PI);
      return { forward:distance*(t*t*(3-2*t)-progress), lift:.155*arch, toe:.24*arch*Math.cos(Math.PI*t) };
    };
    const right=stride(progress*2), left=stride(progress*2-1);
    const bounce=.048*Math.sin(2*Math.PI*progress)**2;
    for(let i=0;i<p.count;i++){
      const x=base[3*i], y=base[3*i+1], z=base[3*i+2];
      const foot=i<this.rightFoot?left:right, joint=Math.max(0,Math.min(1,(y-.26)/.78));
      const knee=4*joint*(1-joint);
      const lift=foot.lift*(1-joint)+bounce*joint;
      const roll=foot.toe*Math.max(0,1-y/.34);
      p.setXYZ(i,x,y+lift-roll*(z-.045),z+foot.forward*(1-joint)+foot.lift*knee*.55);
    }
    this.head.g.position.y=this.headY+bounce;
    p.needsUpdate=true;
  }
  // A bend at the knee and hip lowers the torso. During flight the feet tuck up instead.
  bend(amount:number, airborne:number) {
    const p=this.positions, base=this.neutral ??= new Float32Array(p.array);
    const angle=amount*.72, lower=.38*(1-Math.cos(angle)), forward=.38*Math.sin(angle);
    const drop=lower*2*(1-airborne);
    for(let i=0;i<p.count;i++) {
      const y=base[3*i+1], z=base[3*i+2];
      const leg=Math.min(2,Math.max(0,(y-.25)/.38));
      const knee=Math.min(leg,2-leg);
      p.setXYZ(i,base[3*i],y-leg*lower+2*airborne*lower,z+knee*forward);
    }
    this.head.g.position.y=this.headY-drop;
    p.needsUpdate=true;
  }
}
