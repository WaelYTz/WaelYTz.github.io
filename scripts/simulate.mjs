// Deterministic, browser-free smoke test. Runs real stage geometry, story, camera, physics and
// assistance. Stand-ins replace WebGL, DOM and audio. A result here is not a visual or input test.
import { build } from 'esbuild';
import {createCanvas} from '@napi-rs/canvas';
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const path='shots/simulation';
mkdirSync(path,{recursive:true});
const dest=resolve(path,'logic-'+process.pid+'.mjs');
const stages=readdirSync('src/game/stages',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name);
const sources=stages.map(id=>{
  const key=JSON.stringify('./stages/'+id+'/index.ts');
  return key+':require('+key+')';
});
const src=readFileSync('src/game/main.ts','utf8')
  .replace("import.meta.glob('./stages/*/index.ts', { eager: true })",'{'+sources.join(',')+'}')
  .split('function offline()')[0]+'\nexport { Game,SAVE,ORDER,TOUR,DREAMS }; export { forget } from "./core/save";';
await build({stdin:{contents:src,resolveDir:resolve('src/game'),loader:'ts'},outfile:dest,bundle:true,platform:'node',format:'esm',external:['three'],loader:{'.mp3':'empty'},plugins:[{name:'stand-ins',setup(b) {
  b.onLoad({filter:/ui[\\/]ui\.ts$/},()=>({contents:`
    export class UI {
      tour=false;open=false;picksHeight=0;hole=null;aside=0;stops=[];choices=new Map();
      constructor(h){this.h=h}
      say(l,b,stop,stay){this.talker=l.who;return new Promise(r=>setTimeout(()=>{this.talker=null;r()},120))}
      async choose(choices,stop){const id=choices[0]?.text;const i=this.choices.get(id) || 0;this.choices.set(id,i+1);return i%choices.length}
      action(a){this.a=a}
      press(){if(this.a){this.a.act();return true}return false}
      hush(){} assist(){} toast(){} canSkip(){} update(){} goal(){} hint(){}
      stopCard(n,total,d,stop){this.stops.push([d.id,globalThis.clock]);this.takeover=stop}
      contact(){this.end=true}
      won(d){this.finished=d.id}
      result(d){this.finished=d.id}
    }
  `}));
  b.onLoad({filter:/gfx[\\/]render\.ts$/},()=>({contents:`
    import * as T from 'three';
    export class Gfx {
      cam=new T.PerspectiveCamera(38,innerWidth/innerHeight,.3,260); scene=new T.Scene();
      lamps=[];shades=[];fade=1;side=0;shift=0;
      constructor(canvas){this.canvas=canvas}
      cover(){} render(){} watch(){}
      aim(pos,target){this.cam.position.copy(pos);this.cam.lookAt(target);this.cam.updateMatrixWorld()}
    }
  `}));
}}]});
const events=new EventTarget(), button=new EventTarget(),storage=new Map(),timers=new Set();
const mobile=process.env.PHONE==='1';
Object.assign(globalThis,{
  innerWidth:mobile?390:1366,innerHeight:mobile?844:768,location:{search:mobile?'?calm':''},
  matchMedia:()=>({matches:false}),requestAnimationFrame(){},
  addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  document:{addEventListener(){},body:{classList:{add(){},replace(){}}},documentElement:{classList:{toggle(){}}},
    fonts:{load:async()=>{}},createElement:()=>createCanvas(64,64),getElementById:()=>button,querySelector:()=>null},
  clock:0,
  setTimeout(f,t=0){const job={f,at:globalThis.clock+t};timers.add(job);return job},
  clearTimeout(job){timers.delete(job)}
});
globalThis.window=globalThis;
if(!globalThis.navigator) globalThis.navigator={};
const {Game,SAVE,ORDER,TOUR,DREAMS,forget}=await import(pathToFileURL(dest));
const cv=new EventTarget(); cv.style={};
const g=new Game(cv);
const results={};
const record=(id,trace)=>{results[id]=trace;writeFileSync(path+'/'+(mobile?'phone':'desktop')+'.json',JSON.stringify(results,null,2));console.log('PASS',id,trace.join(' '))};
const frame=async()=>{
  globalThis.clock+=1000/30;
  for(const job of timers) if(job.at<=globalThis.clock){timers.delete(job);job.f()}
  g.loop(globalThis.clock);
  assert.ok([g.bed.x,g.bed.y,g.bed.z,...g.gfx.cam.position.toArray()].every(Number.isFinite),'Non-finite position in '+g.id);
  await new Promise(r=>setImmediate(r));
};
const until=async(fn,limit=150)=>{
  for(let i=0;i<limit*30;i++){
    if(fn())return;
    await frame();
  }
  throw Error('Timeout '+[g.id,g.story.beat,g.bed.x,g.bed.z,g.ui.a?.label,g.talking,g.helping].join(' '));
};
assert.equal(ORDER.length,12);
assert.equal(TOUR.reduce((a,s)=>a+s.seconds,0),60);
for(const d of DREAMS) {
  assert(stages.includes(d.id),'Missing stage '+d.id);
  for(const b of d.beats) for(const key of [b.next,...(b.choices??[]).map(c=>c.goto)]) {
    assert(!key||key==='end'||d.beats.some(b=>b.id===key),'Invalid story branch '+d.id+' '+key);
  }
}
await g.enter('opening');
let loaded=false;
g.bedtime(!mobile).then(()=>loaded=true);
await until(()=>loaded,4);
assert.equal(g.bed.who,'asleep');
assert.equal(g.kit.held,false);
const ids=process.argv.slice(2);
for(const id of ids.length?ids:['opening',...ORDER]){
  if(id==='tour') continue;
  const trace=[];
  g.ui.finished=null;
  g.start(id);
  await until(()=> {
    if(g.ui.finished===id || id==='opening'&&g.id==='hub'&&g.story.beat==='choose') return true;
    if(g.story.dream?.id!==id)return false;
    const b=g.story.beat;
    if(b && b!==trace.at(-1))trace.push(b);
    if(g.canHelp())void g.help();
    return false;
  },250);
  assert(SAVE.done.includes(id),'Missing progress '+id);
  record(id,trace);
}
if(!ids.length||ids.includes('tour')){
  void g.tour();
  await until(()=>g.ui.end,75);
  assert.deepEqual(g.ui.stops.map(s=>s[0]),TOUR.map(s=>s.dream));
  record('tour',g.ui.stops.map(([id])=>id));
  g.ui.stops=[];
  void g.tour();
  await until(()=>g.ui.stops.length,5);
  g.ui.takeover();
  await until(()=>!g.driving && g.story.beat==='choose',3);
  assert.equal(g.ui.tour,false);
  record('takeover',['hub']);
}
SAVE.music=true;forget();
assert(!SAVE.done.length && SAVE.wear==='' && SAVE.at===null && SAVE.music);
g.kit.clear();
console.log('Reset preserves sound. Simulation finished.');
