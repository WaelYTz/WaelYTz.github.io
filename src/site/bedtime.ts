// The visitor stays on the portfolio until Wael is asleep. The room renders out
// of sight, so even an uncached game can take its time without a loading cut.
type Images = {steps: HTMLImageElement; sleep: HTMLImageElement};
type Room = Window & { ready?: number };
const mobile = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
const smooth = (x:number) => { const u=Math.min(1,Math.max(0,x)); return u*u*(3-2*u); };
const preload = async (file:string) => {
  const img = new Image();
  img.src = '/art/'+file+'.webp';
  await img.decode();
  return img;
};
const wait = (ms:number) => new Promise<void>(resolve=>setTimeout(resolve,ms));

function playOnStage(hero:HTMLElement,images:Images,signal:AbortSignal,skip:()=>boolean,landed:()=>void) {
  const scene=hero.querySelector<HTMLElement>('.scene')!;
  const actor=scene.querySelector<HTMLElement>('.wael')!;
  const bed=scene.querySelector<HTMLElement>('.bob .body')!;
  const V=scene.getBoundingClientRect(), a=actor.getBoundingClientRect(), b=bed.getBoundingClientRect();
  const x0=a.left+a.width*.5-V.left, y0=a.top+.5*a.height-V.top;
  const w=b.width, pillowX=b.left+.249*w-V.left, pillowY=b.top+.26*w-V.top;
  const h=a.height*1.72/1.63;
  const direction=pillowX>x0?1:-1;
  const run=Math.min(h*.23,Math.abs(pillowX-x0)*.55)*direction;
  const endX=pillowX+.112*w, endY=pillowY+.087*w;
  const floor=y0+.434*h;
  const duration=1710, landing=duration+720;
  const lift=Math.min(.265*h,.53*w);
  const layer=document.createElement('div'), sprite=document.createElement('div'), shade=document.createElement('div');
  layer.className='bedtime';
  layer.setAttribute('aria-hidden','true');
  sprite.className='footsteps';
  shade.className='foot-shadow';
  sprite.append(images.steps);
  layer.append(shade,sprite);
  scene.append(layer);

  // Let the compositor move a clipped sprite while the browser prepares WebGL.
  // Only the source cell is stepped. Position, scale and shadow stay continuous.
  const path:Keyframe[]=[], cells:Keyframe[]=[], shadows:Keyframe[]=[];
  for(let i=0;i<=40;i++){
    const n=Math.min(i,39), stride=smooth((n-6)/13), jump=Math.max(0,(n-23)/16);
    const x=x0+run*stride+(endX-x0-run)*jump;
    const y=y0+(endY-y0)*jump-4*lift*jump*(1-jump);
    const size=h+(.79*w-h)*smooth(jump);
    path.push({transform:`translate3d(${x-192}px,${y-192}px,0) scale(${size/384})`});
    cells.push({transform:`translate3d(${-(n%8)*384}px,${-Math.floor(n/8)*384}px,0)`,easing:'steps(1,end)'});
    shadows.push({transform:`translate3d(${x-194}px,${floor-32}px,0) scale(${(1-jump)*h/1000})`});
  }
  const options={duration,endDelay:landing-duration,fill:'both'} as const;
  const move=sprite.animate(path,options);
  const change=images.steps.animate(cells,options);
  const shadow=shade.animate(shadows,options);
  const animations=[move,change,shadow];
  hero.classList.add('on-stage');
  hero.dataset.pose='turn';

  // A small canvas around the bed is enough for the brief landing effect.
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')!;
  const ratio=Math.min(2,window.devicePixelRatio||1), side=w*1.1;
  const left=pillowX-side*.5,top=pillowY-side*.5;
  canvas.style.cssText=`position:absolute;left:${left}px;top:${top}px;width:${side}px;height:${side}px`;
  canvas.width=canvas.height=Math.ceil(side*ratio);
  ctx.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);
  ctx.imageSmoothingQuality='high';
  function settle(t:number) {
    ctx.clearRect(left,top,side,side);
    const u=(t-duration)/1000;
    const bounce=Math.sin(u*17)*Math.exp(-u*5)*w*.047;
    const size=w*.81;
    ctx.drawImage(images.sleep,pillowX-.51*size,pillowY-.411*size+bounce,size,size);
    // A ring of hand-drawn stars and feathers lifts from the duvet on impact.
    const p=Math.min(1,u/.62);
    if(p<1)for(let i=0;i<13;i++){
      const theta=2*Math.PI*i/13;
      const r=w*(.11+.27*(1-(1-p)**2))*(1+.17*Math.sin(i*13));
      ctx.save();ctx.translate(endX+r*Math.cos(theta),endY+r*.72*Math.sin(theta)-.12*w*p);
      ctx.rotate(theta+p*2);
      const k=w*(.017+.007*Math.cos(i*17))*(1-p);
      ctx.fillStyle=['#ffe385','#fff8e8','#ffc0d0'][i%3];ctx.strokeStyle='#351854';ctx.lineWidth=k*.2;
      ctx.beginPath();
      for(let j=0;j<8;j++) {
        const rad=j%2?.32:1;
        ctx.lineTo(k*Math.cos(j*Math.PI/4)*rad,k*Math.sin(j*Math.PI/4)*rad*1.45);
      }
      ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
  }
  return new Promise<void>(resolve=>{
    let frame=0, released=false;
    const stop=()=>{
      cancelAnimationFrame(frame);
      animations.forEach(a=>a.cancel());
      images.steps.remove();
      signal.removeEventListener('abort',stop);
      resolve();
    };
    signal.addEventListener('abort',stop,{once:true});
    const tick=()=>{
      // A finished animation can report 2429.9999999999995 for a 2430ms end.
      const t=skip()||move.playState==='finished'?landing:Math.min(landing,Number(move.currentTime??0));
      if(t<duration) {
        const n=t/duration*40;
        const pose=n<6?'turn':n<20?'walk':n<24?'crouch':'jump';
        if(hero.dataset.pose!==pose)hero.dataset.pose=pose;
      } else {
        if(!canvas.isConnected){
          sprite.hidden=shade.hidden=true;
          layer.append(canvas);
          hero.classList.add('tucked');
          hero.dataset.pose='sleep';
        }
        settle(t);
        // Let the bounce and the main spray of stars paint before the
        // bedroom's first GPU upload, which can stall slower drivers.
        if (!released && t >= duration + 390) { released=true; landed(); }
      }
      if(t>=landing)stop();else frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  });
}

export function attachBedtime(hero:HTMLElement,paused:()=>boolean) {
  const links=[...document.querySelectorAll<HTMLAnchorElement>('[data-bedtime]')];
  if(!links.length)return;
  const title=document.title;
  const page=[...document.querySelectorAll<HTMLElement>('body > header, body > main, body > footer, body > .skip')];
  let art:Promise<Images|null>|undefined, direction='';
  function prepare() {
    const dir=mobile.matches?'left':'right';
    if(!art||dir!==direction) {
      direction=dir;
      art=Promise.all([preload('step-'+dir),preload('snuggle')])
        .then(([steps,sleep])=>({steps,sleep})).catch(()=>null);
    }
    return art;
  }
  let session:AbortController|undefined, from:HTMLElement|undefined, originY=0;
  const restore=()=>{
    if(!session)return;
    session.abort();session=undefined;
    document.querySelectorAll('.bedtime,.dream-room,.cancel-bedtime,.room-error').forEach(e=>e.remove());
    document.body.classList.remove('leaving','in-room');
    hero.classList.remove('on-stage','tucked');
    delete hero.dataset.pose;
    page.forEach(el=>el.inert=false);
    document.title=title;
    scrollTo({top:originY,behavior:'instant'});
    from?.focus({preventScroll:true});
    hero.dispatchEvent(new Event('wake'));
  };
  async function show(link:HTMLAnchorElement,forward=false) {
    if(session)return;
    session=new AbortController();
    const signal=session.signal;
    from=link;originY=scrollY;
    let skip=forward||paused();
    const steps=skip?null:prepare();
    const frame=document.createElement('iframe');
    frame.className='dream-room';frame.title='Don’t Wake Wael';
    frame.dataset.standby=skip?'sleep':'walking';
    const landed=()=>{
      frame.dataset.standby='sleep';
      frame.dispatchEvent(new Event('tucked'));
    };
    frame.setAttribute('aria-hidden','true'); frame.inert=true;
    frame.allowFullscreen=true;
    frame.src='/play/?title';
    const shortcut=document.createElement('button');
    shortcut.className='btn small cancel-bedtime';shortcut.type='button';
    shortcut.textContent='Skip intro';
    shortcut.addEventListener('click',()=>{ if(skip)restore();else{skip=true;shortcut.textContent='Cancel';} });
    document.body.append(frame,shortcut);
    if(skip)shortcut.hidden=true;
    else shortcut.focus({preventScroll:true});
    const ready=new Promise<boolean>(resolve=>{
      const check=window.setInterval(()=>{
        const room=frame.contentWindow as Room|null;
        if(room?.ready || frame.contentDocument?.querySelector('#nogl:not([hidden])'))finish(true);
      },60);
      const fail=window.setTimeout(()=>finish(false),25000);
      function finish(ok:boolean){clearInterval(check);clearTimeout(fail);resolve(ok);}
      signal.addEventListener('abort',()=>finish(false),{once:true});
    });
    addEventListener('keydown',e=>{
      if(document.body.classList.contains('in-room'))return;
      if(e.key==='Escape'){e.preventDefault();restore();}
      if(e.code==='Space'&&document.activeElement!==shortcut){e.preventDefault();skip=true;}
    },{signal});
    if(!skip){
      const box=hero.getBoundingClientRect();
      const y=Math.max(0,box.top+scrollY-64,box.bottom+scrollY-innerHeight);
      if(Math.abs(scrollY-y)>26) {
        scrollTo({top:y,behavior:'smooth'});
        await wait(780);
        if(signal.aborted)return;
      }
    }
    document.body.classList.add('leaving');
    const images=await steps;
    if(signal.aborted)return;
    if(!skip&&images)await playOnStage(hero,images,signal,()=>skip||paused(),landed);
    else landed();
    if(signal.aborted)return;
    shortcut.textContent='Cancel';
    shortcut.hidden=false;
    skip=true;
    const loaded=await ready;
    if(signal.aborted)return;
    if(!loaded){
      restore();
      const retry=document.createElement('a');
      retry.textContent='Open game directly';retry.href='/play/?title';retry.className='btn room-error';
      link.after(retry);
      return;
    }
    shortcut.remove();
    const child=frame.contentDocument!;
    child.addEventListener('click',e=>{
      const a=(e.target as Element).closest<HTMLAnchorElement>('a[href]');
      if(!a||a.origin!==location.origin||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      if(a.pathname==='/'){
        e.preventDefault();
        if(a.hash==='#sunrise') { originY=0; from=links[0]; hero.dataset.homecoming='true'; }
        history.back();
      }
      else a.target='_top';
    },{signal});
    const b=hero.querySelector('.bob .body')!.getBoundingClientRect();
    const center=(b.left+b.width*.25)+'px '+(b.top+b.width*.26)+'px';
    if(!forward)history.pushState({night:true},'',link.href);
    document.title=child.title;
    page.forEach(el=>el.inert=true);
    document.body.classList.add('in-room');
    delete frame.dataset.standby;
    frame.inert=false;frame.removeAttribute('aria-hidden');
    if(hero.classList.contains('tucked')&&!paused()) {
      const reveal=frame.animate([{clipPath:'circle(0px at '+center+')'},{clipPath:'circle(148vmax at '+center+')'}],
        {duration:720,easing:'cubic-bezier(.54,.01,.22,1)'});
      await reveal.finished.catch(()=>{});
    }
    if(!signal.aborted)frame.contentWindow?.focus();
  }
  for(const link of links) {
    link.addEventListener('pointerenter',()=>{if(!paused())void prepare();},{passive:true});
    link.addEventListener('focus',()=>{if(!paused())void prepare();});
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
      e.preventDefault();
      void show(link);
    });
  }
  addEventListener('popstate',e=>{ if(e.state?.night)void show(links[0],true);else restore(); });
  addEventListener('pageshow',e=>{if(e.persisted&&!history.state?.night)restore();});
}
