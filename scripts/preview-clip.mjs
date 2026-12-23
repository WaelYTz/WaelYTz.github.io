// Optional private recording of the real portfolio and 3D hand-off. Runs inside review.mjs.
import {session} from './session.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const phone=!!process.env.PHONE;
const viewport=phone ? {width:390,height:844} : {width:1366,height:768};
const page=await session.browser.newPage({
  viewport,isMobile:phone,hasTouch:phone,reducedMotion:'no-preference',recordVideo:{dir:out,size:viewport}
});
const clip=page.video();
const base=process.env.SITE;
await page.route('**/*',r=>r.request().url().startsWith(base+'/') ? r.continue():r.abort());
page.setDefaultTimeout(20000);
async function tourProjects() {
  await page.waitForTimeout(2000);
  await page.locator('.internship').click();
  await page.waitForTimeout(1100);
  await page.evaluate(()=>document.querySelector('#ooredoo header').scrollIntoView({block:'start',behavior:'smooth'}));
  await page.waitForTimeout(1700);
  const slider=await page.locator('#topic').boundingBox();
  assert(slider);
  const y=slider.y+slider.height/2;
  await page.mouse.move(slider.x+slider.width/2,y);
  await page.mouse.down();
  await page.mouse.move(slider.x+3,y,{steps:22});
  await page.waitForTimeout(850);
  await page.mouse.move(slider.x+slider.width-2,y,{steps:45});
  await page.mouse.up();
  await page.waitForTimeout(1200);
  await page.locator('.home').click();
  await page.waitForTimeout(1350);
  await page.locator('[data-expression]').click();
  await page.waitForTimeout(700);
}
try {
  await page.goto(base,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready.then(()=>{}));
  if(phone)await page.waitForTimeout(1100);
  else await tourProjects();
  const play=page.locator('[data-bedtime]').first();
  if(phone)await play.tap();
  else await play.click();
  await page.waitForSelector('.hero[data-pose=walk]');
  await page.waitForSelector('.hero[data-pose=sleep]');
  assert.equal(new URL(page.url()).pathname,'/');
  await page.waitForURL('**/play/**');
  await page.waitForSelector('body.in-room',{state:'attached'});
  const room=await (await page.locator('.dream-room').elementHandle()).contentFrame();
  await room.waitForFunction(()=>window.ready && game.bed.who==='asleep');
  await page.waitForTimeout(1750);
  if(!phone){
    await room.locator('#quilt').click();
    await page.waitForTimeout(800);
    await room.locator('[data-dream=socks]').click();
    await page.waitForTimeout(1700);
    await room.locator('.postit .gold').click();
    await room.waitForFunction(()=>game.id==='socks'&&game.story.dream?.id==='socks');
    await page.waitForTimeout(2700);
  }
} finally {
  await page.close();
}
const path=out+(phone?'/wael-phone.webm':'/wael.webm');
await clip.saveAs(path);
await clip.delete();
console.log('Saved the local silent walkthrough to',path);
