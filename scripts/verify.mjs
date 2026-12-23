// Checks the interactions that are not covered by the assisted story playback.
import {session} from './session.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const base=process.env.SITE;
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const browser=session.browser;
const errors=[];
async function view(w,h,script=true) {
  const page=await browser.newPage({viewport:{width:w,height:h},javaScriptEnabled:script,hasTouch:w<500,isMobile:w<500});
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url())});
  await page.route('**/*',route=>route.request().url().startsWith(base+'/') ? route.continue() : route.abort());
  return page;
}
const p=await view(1366,768);
await p.goto(base,{waitUntil:'networkidle'});
assert.match((await p.locator('.hero .open').innerText()).replace(/\s+/g,' '),/AI\/ML job.*internships.*remote freelance/i);
assert.equal(await p.locator('a[data-subject]').count(),11);
assert(await p.locator('a[data-subject]').evaluateAll(items=>items.every(a=>
  a.protocol==='mailto:'&&new URL(a.href).searchParams.get('subject')==='About '+a.dataset.subject)));
for (const [width,height] of [[1366,768],[390,844],[320,568]]) {
  await p.setViewportSize({width,height});
  await p.locator('[data-summary]').click();
  await p.waitForTimeout(400);
  assert.equal(await p.locator('dialog.brief:visible').count(),1);
  assert(await p.locator('dialog.brief').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await p.screenshot({path:out+'/brief-'+width+'.jpg',quality:91});
  await p.keyboard.press('Escape');
  await p.locator('dialog.brief').waitFor({state:'hidden'});
}
await p.setViewportSize({width:1366,height:768});
console.log('Job priority, 11 project email subjects and overview at three widths passed.');
const broken=await p.evaluate(()=>Array.from(document.links).filter(l=>l.getAttribute('href')?.startsWith('#')&&!document.getElementById(l.hash.slice(1))).map(l=>l.hash));
assert.deepEqual(broken,[]);
const links=await p.locator('a[href*="?dream="]').evaluateAll(items=>Array.from(new Set(items.map(i=>i.href))));
assert.equal(links.length,10);
assert.equal(await p.locator('article.band').first().getAttribute('id'),'ooredoo');
assert.equal(await p.locator('a.internship').getAttribute('href'),'#ooredoo');
assert(await p.locator('header.bar .pdf[download]').count());
assert.equal(await p.locator('details.evidence').count(),4);
for (const d of await p.locator('details.evidence').all()) {
  await d.locator('summary').click();
  assert(await d.locator('a').isVisible());
  assert.match(await d.locator('a').getAttribute('href'),/^https:\/\/github.com\//);
  await d.locator('summary').click();
}
for (const [level,expected] of [[0,'+0.051'],[50,'+0.111'],[100,'+0.170']]) {
  await p.locator('#topic').fill(String(level));
  assert.equal(await p.locator('.bonus output').innerText(),expected);
}
const levelsOK = await p.evaluate(()=>{
  const slider=document.querySelector('#topic');
  const value=document.querySelector('.bonus output');
  return Array.from({length:101},(_,i)=>{
    slider.value=String(i);
    slider.dispatchEvent(new Event('input'));
    return value.value==='+'+(Math.round((5100+119*i)/100)/1000).toFixed(3);
  }).every(Boolean);
});
assert(levelsOK);
await p.locator('#topic').press('Home');
assert.equal(await p.locator('.bonus output').innerText(),'+0.051');
await p.locator('#topic').press('End');
assert.equal(await p.locator('.bonus output').innerText(),'+0.170');
await p.setViewportSize({width:1366,height:880});
await p.evaluate(()=>document.querySelector('#ooredoo header').scrollIntoView({block:'start',behavior:'instant'}));
await p.waitForTimeout(260);
await p.screenshot({path:out+'/ranking.jpg',quality:92});
await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
await p.setViewportSize({width:1366,height:768});
console.log('Ooredoo leads, four technical notes open, scoring example checked at 0%, 50% and 100%.');
const internal=await p.evaluate(()=>Array.from(new Set([...document.links].filter(l=>l.origin===location.origin).map(l=>l.href))));
for(const href of internal) {
  const res=await fetch(href);
  assert.equal(res.status,200);
  await res.arrayBuffer();
}
console.log(internal.length,'local link destinations loaded');
await p.locator('[data-motion]').click();
assert(await p.locator('body.motion-off').count());
await p.reload({waitUntil:'networkidle'});
assert(await p.locator('body.motion-off').count());
for(const expression of ['wink','grin','rascal','pout','laugh','smile']){
  await p.locator('[data-expression]').click();
  await p.waitForFunction(name=>{
    const img=document.querySelector('.reaction');
    return name==='smile'?img.hidden:!img.hidden && img.naturalWidth && new URL(img.src).pathname.endsWith(name+'.webp');
  },expression);
}
console.log('Six reactions, persistent motion controls, ten direct dream links.');
await p.locator('[data-motion]').click();
for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(180);
  const row=await p.evaluate(()=>{
    const c=document.documentElement;
    const items=[...document.querySelectorAll('.bar a,.bar button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
    const overlap=items.some((a,i)=>items.some((b,j)=>j>i&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1));
    return {wide:c.scrollWidth-c.clientWidth,overlap,cut:items.some(b=>b.right>c.clientWidth+1||b.left<0)};
  });
  assert.deepEqual(row,{wide:0,overlap:false,cut:false},'header at '+width+' '+JSON.stringify(row));
  if(width===390){
    await p.locator('.sections').press('Enter');
    assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#work');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#results');
    await p.keyboard.press('Escape');
    assert(await p.locator('.sections:focus').count());
    await p.locator('.sections').click();await p.locator('#shortcuts a').first().click();
    assert.equal(await p.locator('.sections').getAttribute('aria-expanded'),'false');
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  }
}
console.log('Header checks passed at eight widths, including 320px.');
await p.setViewportSize({width:1250,height:750});
await p.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  window.musicTracks=new Set();
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
    writeText:async val=>{if(window.blockClipboard) throw new Error('Unavailable');window.copiedLink=val;}
  }});
  HTMLMediaElement.prototype.play=function(){
    if(this instanceof HTMLAudioElement)window.musicTracks.add(this);
    return play.call(this);
  };
});
await p.goto(base+'/play/?dream=opening');
await p.waitForFunction(()=>window.ready);
await p.locator('#low button').first().click();
await p.waitForFunction(()=>JSON.parse(localStorage.getItem('dont-wake-wael.1')).music===true);
await p.waitForFunction(()=>Array.from(musicTracks).some(t=>t.currentTime>1.55&&!t.paused&&t.volume>.01));
const at=await p.evaluate(()=>[...musicTracks][0].currentTime);
await p.waitForFunction(t=>[...musicTracks][0].currentTime>t+.2,at);
await p.evaluate(()=>{[...musicTracks][0].currentTime=50.53;});
await p.waitForFunction(()=>[...musicTracks][0].currentTime>=1.35&&[...musicTracks][0].currentTime<3);
console.log('Opening music advanced and looped to its trimmed start.');
await p.locator('#stop').click();
await p.waitForFunction(()=>Array.from(musicTracks).every(t=>t.paused));
const held=await p.evaluate(()=>[...musicTracks][0].currentTime);
await p.getByRole('slider',{name:'Music volume'}).fill('32');
await p.getByRole('slider',{name:'Effects volume'}).fill('45');
await p.waitForTimeout(250);
assert.equal(await p.evaluate(()=>[...musicTracks][0].currentTime),held);
await p.screenshot({path:out+'/mixer.jpg',quality:90});
await p.locator('dialog .foot .gold').click();
await p.waitForFunction(t=>Array.from(musicTracks).some(a=>!a.paused&&a.currentTime>t+.25&&a.volume>0&&a.volume<=.32),held);
console.log('Audio playback time advanced, stopped on pause and resumed.');
const focusAfterPause=await p.evaluate(()=>document.activeElement.id || document.activeElement.tagName);
assert.notEqual(focusAfterPause,'stop','Space would reopen the pause menu after a pointer click.');
for(let i=0;i<10;i++) {
  if(await p.evaluate(()=>game.story.beat==='stand'))break;
  await p.keyboard.press('Space');await p.waitForTimeout(130);
}
await p.waitForFunction(()=>game.story.beat==='stand');
console.log('Reached first action by keyboard.');
await p.keyboard.press('Escape');
await p.getByRole('button',{name:'Let the bed help with this step'}).click();
await p.waitForFunction(()=>game.story.beat==='door');
await p.keyboard.press('Escape');
await p.locator('dialog .sw button').nth(2).click();
await p.getByRole('button',{name:'Reset progress'}).click();
await p.getByRole('button',{name:'Clear and restart'}).click();
const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('dont-wake-wael.1')));
assert(after.music&&after.calm&&after.done.length===0&&!after.wear);
assert.equal(after.musicGain,.32);
assert.equal(after.effectsGain,.45);
console.log('Keyboard, sound, help and reset passed.');
await p.goto(base+'/play/#oasis');
await p.waitForFunction(()=>window.ready && game.id==='monster');
await p.locator('#low button:nth-child(2)').click();
await p.getByRole('dialog').getByRole('button',{name:'All dreams'}).click();
await p.locator('dialog .list li').nth(2).getByRole('button',{name:'Facts'}).click();
await p.keyboard.press('Escape');
await p.waitForFunction(()=>game.id==='hub' && game.story.beat==='choose');
console.log('Legacy link and nested modal exit passed.');
await p.evaluate(()=>localStorage.setItem('dont-wake-wael.1', JSON.stringify({at:{dream:'socks',beat:'chair'},done:['opening','monster'],calm:true,musicGain:6,effectsGain:-3})));
await p.setViewportSize({width:320,height:568});
await p.goto(base+'/play/?title');
await p.waitForFunction(()=>window.ready);
assert.equal(await p.locator('#go').innerText(),'Restart Socks');
await p.locator('#quilt').click();
assert(await p.locator('[data-dream=socks][aria-pressed=true]').count());
await p.locator('.postit').getByRole('button',{name:'Copy link'}).click();
assert.equal(await p.evaluate(()=>window.copiedLink),base+'/play/?dream=socks');
await p.evaluate(()=>{window.blockClipboard=true});
await p.locator('[data-dream=sun]').click();
await p.locator('.postit').getByRole('button',{name:'Copy link'}).click();
assert.equal(await p.locator('.dream-url').inputValue(),base+'/play/?dream=sun');
await p.keyboard.press('Escape');
await p.locator('#go').click();
await p.waitForFunction(()=>window.game.id==='socks' && window.game.story.dream?.id==='socks');
await p.locator('#low button').first().click();
const clamped=await p.evaluate(()=>JSON.parse(localStorage.getItem('dont-wake-wael.1')));
assert.equal(clamped.musicGain,1);
assert.equal(clamped.effectsGain,0);
console.log('Last dream on a small screen, link copying, manual copy fallback and saved volume limits passed.');
await p.setViewportSize({width:1250,height:750});
await p.goto(base+'/play/?tour');
await p.waitForSelector('.trip');
await p.getByRole('button',{name:'Take over'}).click();
await p.waitForFunction(()=>game.story.beat==='choose'&&!game.ui.tour);
await p.evaluate(()=>localStorage.setItem('dont-wake-wael.1',JSON.stringify({
  done:['opening','morning','monster','exam','socks','slide','traffic','crossing','road','sea','robots','sun','hill'],wear:'stripes',calm:true
})));
await p.goto(base+'/play/?dream=hub');
await p.waitForFunction(()=>window.ready);
await p.keyboard.press('m');
assert.match(await p.locator('.counter').innerText(),/11 \/ 11/);
assert.equal(await p.locator('.patch b').count(),12);
await p.waitForTimeout(150);
await p.screenshot({path:out+'/full-quilt.jpg',quality:92});
assert.equal(await p.evaluate(()=>game.kept.children.length),11);
await p.close();
console.log('Tour takeover, saved rewards and correct count of eleven passed.');
const read=await view(390,844,false);
await read.goto(base);
assert.equal(await read.locator('h1').count(),1);
assert.equal(await read.locator('article.band').count(),4);
await read.locator('#ooredoo summary').click();
assert(await read.locator('#ooredoo .evidence a').isVisible());
assert(await read.locator('#bonus-scope').isVisible());
assert(!await read.locator('#topic').isVisible());
await read.goto(base+'/resume/');
assert(await read.locator('a[href$=".pdf"]').count());
await read.close();
console.log('No-script home and CV passed.');
assert.deepEqual(errors,[]);
