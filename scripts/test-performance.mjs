// Local performance measurement without video encoding, bots or external requests.
// Run from review.mjs with REVIEW=test-performance. Keep the machine load comparable.
import {session} from './session.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {SITE:base,SHOTS_OUT:out}=process.env;
mkdirSync(out,{recursive:true});
const width=Number(process.env.VIEW_W)||1920,height=Number(process.env.VIEW_H)||960;
const p=await session.browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
p.setDefaultTimeout(24000);
await p.addInitScript(()=>{
 const m=window.perf={frames:[],tasks:[],phases:[],click:null,steps:[],marks:[]};
 const add=(key,t=performance.now())=>m.marks.push([key,Math.round(t)]);
 const time=()=>{const g=window.game?.gfx;return [g?.q,g?.calls,g?.tris,window.game?.frames]};
 new PerformanceObserver(list=>{for(const e of list.getEntries())m.tasks.push([Math.round(e.startTime),Math.round(e.duration),e.name]);}).observe({entryTypes:['longtask']});
 m.sample=async(label,ms)=>{const t0=performance.now(),a=m.frames.length,l=m.tasks.length,start=time();
  await new Promise(r=>setTimeout(r,ms));
  const dt=m.frames.slice(a).map(f=>f[1]).filter(x=>x>0).sort((a,b)=>a-b);
  const pct=k=>Number((dt[Math.floor((dt.length-1)*k)]||0).toFixed(1));
  return {label,fps:Math.round(1000*dt.length/(performance.now()-t0)),p50:pct(.5),p95:pct(.95),max:pct(1),over33:dt.filter(d=>d>34).length,tasks:m.tasks.slice(l),start,end:time()};
 };
 let prev=0, last='', motion=null;
 const frame=t=>{
   if(prev)m.frames.push([Math.round(t),+(t-prev).toFixed(2)]);prev=t;
   if(top===window){
     const pose=document.querySelector('.hero')?.dataset.pose;
     if(pose && pose!=='sleep'){
       motion??=document.querySelector('.footsteps')?.getAnimations()[0];
       if(motion){
         const i=Math.min(39,Math.floor(40*Number(motion.currentTime)/motion.effect.getTiming().duration));
         if(i!==m.steps.at(-1)?.[0])m.steps.push([i,Math.round(performance.now()-m.click)]);
       }
     }
     const next=document.body?.classList.contains('in-room')?'room':pose;
     if(next && next!==last){last=next;add(next,t)}
   }else if(window.ready&&!m.ready){m.ready=1;add('ready');}
   requestAnimationFrame(frame);
 };requestAnimationFrame(frame);
 if(top===window){
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-bedtime]')){m.click=performance.now();add('click')}
  },true);
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
  proto.drawImage=function(pic,...a){
    if(this.canvas.className==='bedtime'&&a.length===8){
     const i=a[0]/384+a[1]/384*8;
     if(i!==m.steps.at(-1)?.[0])m.steps.push([i,Math.round(performance.now()-m.click)]);
    }
    return draw.call(this,pic,...a);
  };
 }
});
const run={width,height,samples:[]};
const report=s=>{run.samples.push(s);console.log(JSON.stringify(s));writeFileSync(out+'/report.json',JSON.stringify(run,null,2))};
const sample=(frame,label,ms=2400)=>frame.evaluate(([name,ms])=>window.perf.sample(name,ms),[label,ms]).then(report);
try{
 await p.goto(base,{waitUntil:'networkidle'});
 await p.waitForTimeout(300);
 await sample(p,'portfolio',1600);
 await p.evaluate(()=>{
  const start=performance.now();
  const cursor=t=>{
    const d=t-start;
    window.dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth*(.5+Math.sin(d*.01)*.4),clientY:200+Math.cos(d*.008)*150}));
    if(d<2000)requestAnimationFrame(cursor);
  };requestAnimationFrame(cursor);
 });
 await sample(p,'pointer',2000);
 await p.evaluate(()=>{const start=performance.now();const scroll=t=>{
    const k=Math.min((t-start)/2400,1);
    scrollTo({top:Math.sin(Math.PI*k)**2*(document.body.offsetHeight-innerHeight),behavior:'instant'});if(k<1)requestAnimationFrame(scroll)
 };requestAnimationFrame(scroll)});
 await sample(p,'scroll',2550);
 await p.waitForTimeout(300);
 const play=p.locator('.hero [data-bedtime]');
 await play.click();
 await p.waitForSelector('body.in-room',{state:'attached'});
 await p.waitForTimeout(900);
 const room=await (await p.locator('.dream-room').elementHandle()).contentFrame();
 const scene=await room.evaluate(()=>{
   const gl=game.gfx.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
   return {origin:performance.timeOrigin,ready:perf.marks,tasks:perf.tasks,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null};
 });
 const landing=await p.evaluate(()=>{
   const {frames,marks,tasks,steps,click}=perf;
   const intervals=frames.filter(f=>f[0]>click).map(f=>f[1]).sort((a,b)=>a-b);
   return {start:performance.timeOrigin+click,marks:marks.map(([k,t])=>[k,Math.round(t-click)]),steps,
     max:intervals.at(-1),over33:intervals.filter(x=>x>34).length,p95:intervals[Math.floor(intervals.length*.95)],
     tasks:tasks.filter(e=>e[0]>click-10).map(([t,ms,u])=>[Math.round(t-click),ms,u])};
 });
 run.transition={...landing,scene};
 const {steps,...info}=landing;
 console.log('Play',JSON.stringify({...info,frames:steps.length,first:steps[0],worstGap:Math.max(...steps.slice(1).map((e,i)=>e[1]-steps[i][1])),scene}));
 await sample(room,'menu',2800);
 if(!process.env.QUICK){
   await room.locator('#go').click();
   await room.waitForTimeout(650);
   await sample(room,'opening');
   for(const id of ['hub','traffic','socks']){
     const start=Date.now();
     await room.evaluate(id=>game.enter(id),id);
     console.log('enter',id,Date.now()-start);
     await room.waitForTimeout(660);
     await sample(room,id);
   }
 }
 assert.deepEqual(errors,[]);
}finally{await p.close()}
