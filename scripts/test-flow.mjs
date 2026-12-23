import {session} from './session.mjs';
// Local navigation, menu, preferences, fallbacks and tour. No accounts or external requests.
import {chromium} from 'playwright-core';
import { chromiumOptions } from './browser-options.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const out = process.env.SHOTS_OUT || 'shots/flow';
mkdirSync(out,{recursive:true});
const root = 'http://127.0.0.1:'+(Number(process.env.GAME_PORT)||4173);
const browser = session.browser ?? await chromium.launch(chromiumOptions({ args:['--enable-gpu','--use-angle=d3d11','--mute-audio'] }));
const errors = [];
// The HTML title can stay visible even when the WebGL canvas is blank.
async function checkBedroom(shot) {
  const img=await loadImage(shot);
  const c=createCanvas(48,36).getContext('2d');
  const x=img.width>img.height ? .63 : .12;
  c.drawImage(img,x*img.width,.38*img.height,(.95-x)*img.width,.36*img.height,0,0,48,36);
  const pixels=c.getImageData(0,0,48,36).data;
  const colors=new Set();
  let white=0;
  for(let i=0;i<pixels.length;i+=4) {
    const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
    colors.add((r>>4)*256+(g>>4)*16+(b>>4));
    if(Math.min(r,g,b)>247)white++;
  }
  assert(white<48*36/2 && colors.size>35,'The bedroom was missing behind the menu');
}
async function open(width,height,motion='no-preference'){
  const phone=width<600;
  const page = await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,reducedMotion:motion});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.route('**/*',route=>route.request().url().startsWith(root+'/')?route.continue():route.abort());
  page.setDefaultTimeout(15000);
  const snap=async id=>page.screenshot({path:out+'/'+width+'-'+id+'.jpg',quality:92});
  const click = selector => page.locator(selector).first().click();
  return {page,snap,click};
}
try {
  for(const [w,h] of [[1366,768],[390,844],[320,568],[844,390]]) {
    const {page:p,snap}=await open(w,h,w===320 ? 'reduce':'no-preference');
    let target=p;
    const click=selector=>target.locator(selector).first().click();
    try {
      await p.goto(root+'/',{waitUntil:'networkidle'});
      if(w===320) {
        // On loopback the owner explicitly opted into motion even with OS reduce.
        assert(await p.locator('body.motion-on').count());
        await click('[data-motion]');
      }
      await snap('home');
      await click('[data-expression]');
      await p.waitForSelector('.reaction:visible');
      await snap('wink');
      assert.match(await p.getAttribute('.reaction','src'),/wink/);
      await click('a[data-bedtime]');
      if(w!==320){
        await p.waitForSelector('.hero[data-pose=walk]');
        assert.equal(await p.locator('.dream-room').evaluate(e=>getComputedStyle(e).opacity),'0');
        await snap('walk');
        if(w===844) await click('.cancel-bedtime');
        else {
          await p.waitForSelector('.hero[data-pose=jump]');
          await p.waitForTimeout(232);
          await snap('hop');
          await p.waitForSelector('.hero[data-pose=sleep]');
          await p.waitForTimeout(175);
          await snap('sleep');
        }
      }
      await p.waitForURL('**/play/**');
      await p.waitForSelector('body.in-room',{state:'attached'});
      target=await (await p.locator('.dream-room').elementHandle()).contentFrame();
      await target.waitForFunction(()=>window.ready || !document.getElementById('nogl').hidden);
      assert(await target.evaluate(()=>window.ready && game.gfx.calls>0 && !game.gfx.r.getContext().isContextLost()),'No rendered bedroom');
      await p.waitForTimeout(1050);
      await checkBedroom(await snap('title'));
      if(w===390) {
        // The portfolio reveals this menu inside an iframe. Neither charm
        // should interfere with portfolio navigation or starting the game.
        for(const pin of ['clock','heart']){
          await target.locator('.tea-'+pin).tap();
          await target.locator('dialog.tea-secret .x').tap();
          await target.waitForFunction(()=>!game.ui.open);
        }
        const simulated=await target.evaluate(()=>{
          window.testLoss=game.gfx.r.getContext().getExtension('WEBGL_lose_context');
          if(!window.testLoss)return false;
          window.testLoss.loseContext();
          return true;
        });
        if(simulated) {
          await target.waitForSelector('#nogl:visible');
          const before=await target.evaluate(()=>game.frames);
          await p.waitForTimeout(230);
          assert.equal(await target.evaluate(()=>game.frames),before);
          await target.evaluate(()=>window.testLoss.restoreContext());
          await target.waitForFunction(n=>game.frames>n+3 && document.getElementById('nogl').hidden,before);
          await checkBedroom(await snap('restored'));
          console.log('Graphics interruption, pause and restored bedroom passed.');
        }
      }
      assert.equal(await target.evaluate(()=>game.bed.who),'asleep');
      assert.equal(await target.locator('#load').isVisible(),false);
      assert.equal(await p.locator('.bedtime').count(),w===320?0:1);
      await click('#quilt');
      await click('[data-dream=sea]');
      assert.equal(await target.locator('.patch').count(),12);
      await snap('map');
      await click('.postit .btn:last-child');
      await click('dialog .x');
      await click('#go');
      await target.waitForFunction(()=>window.game.inp.live && window.game.id==='opening');
      await p.waitForTimeout(800);
      await snap('open');
      if(w>900) await p.keyboard.press('m'); else await click('#bar button');
      await target.waitForSelector('dialog.quilt');
      await click('[data-dream=socks]');
      await click('.postit .gold');
      await target.waitForFunction(()=>window.game.id==='socks' && window.game.story.dream?.id==='socks');
      await p.waitForTimeout(600);
      await click('#stop');
      await p.waitForTimeout(440);
      await snap('pause');
      await click('dialog .foot .gold');
      await click('#low button:nth-child(2)');
      await target.waitForSelector('[data-dialog=result]');
      await click('dialog .foot button:last-child');
      await click('dialog .x');
      await target.waitForFunction(()=>game.id==='hub');
      await p.goBack();
      await p.waitForSelector('iframe.dream-room',{state:'detached'});
      assert.equal(await p.locator('main').evaluate(el=>el.inert),false);
      assert(await p.locator('.wael').isVisible());
      await p.goto(root+'/play/?nogl');
      await p.waitForSelector('#nogl');
      assert.equal(await p.getAttribute('#nogl a','href'),'/');
      console.log(w,'navigation OK');
    } catch(e) {errors.push(w+' '+e.message); await snap('error');console.log(w,e.message.slice(0,250));}
    finally {await p.close();}
  }
  const {page:p,snap}=await open(1240,760);
  await p.goto(root+'/play/?tour&speed=3');
  for(let n=1;n<=7;n++) {
    await p.waitForFunction(n=>document.querySelector('#goal b')?.innerText.includes(n+' / 7'),n);
    await p.waitForTimeout(1860);
    await snap('tour-'+n);
    console.log(n,await p.evaluate(()=>[game.bed.x.toFixed(1),game.bed.z.toFixed(1)]));
  }
  await p.waitForSelector('dialog[aria-label="Contact"]');
  await p.close();
  assert.deepEqual(errors,[]);
  console.log('Tour and all entry flows passed.');
} finally {
  if (!session.browser) await browser.close();
  if(errors.length){console.error(errors);process.exitCode=1}
}
