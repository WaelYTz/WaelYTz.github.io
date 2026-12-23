// Verify the HTML scene, a slow game response and returning to the CV without a page load.
import {session} from './session.mjs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const base=process.env.SITE;
const p=await session.browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
p.setDefaultTimeout(16000);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
let rooms=0;
await p.route('**/*',async route=>{
  const url=route.request().url();
  if(!url.startsWith(base+'/'))return route.abort();
  if(url===base+'/play/?title' && ++rooms===1) await new Promise(r=>setTimeout(r,3400));
  return route.continue();
});
await p.goto(base,{waitUntil:'networkidle'});
const snap=key=>p.screenshot({path:out+'/'+key+'.jpg',quality:92});
// The original 3D render has a strip of skin in the V of the collar. When
// the back hair was flattened into the face it covered this entire area.
async function checkCollar(name) {
  const img=await loadImage(await p.locator('.wael').screenshot({path:out+'/'+name+'.png'}));
  const ctx=createCanvas(img.width,img.height).getContext('2d');
  ctx.drawImage(img,0,0);
  const skin=ctx.getImageData(Math.round(img.width*.50),Math.round(img.height*.43),
    Math.round(img.width*.035),Math.round(img.height*.012)).data;
  let visible=0;
  for(let i=0;i<skin.length;i+=4)if(skin[i]>185 && skin[i+1]>125 && skin[i]>skin[i+2]+18)visible++;
  assert(visible>skin.length/4*.40,name+' has no visible neck above the collar');
}
assert.equal(rooms,0);
assert.equal(await p.locator('.ink-details').count(),4);
await p.waitForTimeout(650);
await snap('home');
await checkCollar('standing');
await p.locator('.sky-switch').click();
await p.waitForSelector('.hero.daylight');
await p.waitForTimeout(910);
await snap('sun');
await p.locator('.sky-switch').click();
await p.locator('[data-expression]').click();
await p.waitForSelector('.quip:visible');
await p.waitForTimeout(710);
await snap('quip');
await p.locator('[data-expression]').click();
await p.waitForSelector('.reaction[src*="wael-grin.webp"]:visible');
await checkCollar('grin');
assert(!await p.locator('.hero.daylight').count());
console.log('Day, night and tap reactions passed.');
for(const id of ['ooredoo','oasis','gpt','tfb']) {
  const scene=p.locator('#'+id+' .artwork');
  await scene.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForTimeout(450);
  await scene.locator('img').evaluate(e=>e.decode());
  await p.waitForFunction(id=>document.querySelector('#'+id+' .artwork').classList.contains('in-view'),id);
  const names=await scene.evaluate(e=>e.getAnimations({subtree:true}).map(a=>a.animationName));
  assert(names.length>0,id+' missing animations');
  await snap(id);
}
await p.locator('[data-motion]').click();
assert.equal(await p.locator('.ink-details:visible').count(),0);
await p.locator('[data-motion]').click();
assert.equal(await p.locator('.ink-details:visible').count(),4);
console.log('Playful art present for all four projects, paused on demand. No game loaded while reading.');
await p.locator('a[data-bedtime]').last().click();
await p.waitForSelector('[data-pose="sleep"]');
assert.equal(await p.locator('.dream-room').evaluate(e=>getComputedStyle(e).opacity),'0');
assert.equal(p.url(),base+'/');
await snap('asleep');
await p.waitForSelector('body.in-room',{state:'attached'});
await p.waitForTimeout(850);
await p.frameLocator('.dream-room').locator('.back-site').click();
await p.waitForSelector('.dream-room',{state:'detached'});
assert(await p.locator('main').evaluate(e=>!e.inert));
console.log('Footer Play, delayed game response and the portfolio return link passed.');
await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
await p.locator('a[data-bedtime]').first().click();
await p.waitForSelector('[data-pose=walk]');
await p.keyboard.press('Escape');
await p.waitForSelector('.dream-room',{state:'detached'});
assert.equal(p.url(),base+'/');
assert(await p.locator('.wael').isVisible());
assert.deepEqual(errors,[]);
console.log('Escape during the walk restored the page.');
const returns=Number(process.env.REOPEN||0);
if(returns){
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:390,height:844});
  if(await p.locator('body.motion-on').count())await p.locator('[data-motion]').click();
  for(let i=1;i<=returns;i++){
    await p.locator('a[data-bedtime]').first().click();
    await p.waitForSelector('body.in-room',{state:'attached'});
    const room=await (await p.locator('.dream-room').elementHandle()).contentFrame();
    assert(await room.evaluate(()=>window.ready && game.gfx.calls>0 &&
      !game.gfx.r.getContext().isContextLost() && document.getElementById('nogl').hidden),
      'Lost the bedroom on visit '+i);
    if(i===returns){
      await p.waitForTimeout(500);
      await snap('repeat');
    }
    await room.locator('.back-site').click();
    await p.waitForSelector('.dream-room',{state:'detached'});
    assert.equal(p.url(),base+'/');
    if(i%5===0 || i===returns)console.log(i,'repeated visits passed.');
  }
  assert.deepEqual(errors,[]);
}
await p.close();
