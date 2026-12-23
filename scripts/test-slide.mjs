// Check the opening camera and what is actually visible after the checkpoint.
// Completing the story alone misses collisions with invisible collectibles.
import {session} from './session.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
for(const [width,height,calm] of [[1366,768,false],[390,844,true]]){
 const p=await session.browser.newPage({viewport:{width,height},hasTouch:calm,isMobile:calm});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(17000);
 try {
  const base=process.env.SITE;
  await p.goto(base+'/play/?dream=slide'+(calm?'&calm':''));
  await p.waitForFunction(()=>window.ready && game.gfx.fade>.96 && game.cam.dist>40);
  await p.evaluate(()=>{
    window.cloudHit=false;
    const watch=()=>{
      const pos=game.gfx.cam.position;
      // The starting island is centred at (0, 30, 3), with a puffy outer lip.
      if(Math.hypot(pos.x,pos.z-3)<16 && pos.y<32)window.cloudHit=true;
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  for(let press=0;press<6;press++){
    if(await p.evaluate(()=>game.story.beat==='top'))break;
    await p.keyboard.press('Space');
    await p.waitForTimeout(calm?50:180);
  }
  await p.waitForFunction(()=>game.story.beat==='top');
  await p.waitForTimeout(360);
  assert(await p.evaluate(()=>!window.cloudHit && game.cam.dist<30 && game.gfx.cam.position.y>32),
    'The opening camera clipped through the starting cloud');
  await p.screenshot({path:out+'/top-'+width+'.jpg',quality:90});
  console.log('PASS opening camera',width);
  await p.goto(base+'/play/?dream=slide&beat=cut&speed=2'+(calm?'&calm':''));
  await p.waitForFunction(()=>window.ready && game.story.beat==='cut');
  const flag=p.getByRole('button',{name:/Plant the flag/i});
  await flag.waitFor({state:'visible'});
  const count=()=>p.evaluate(()=>{
    const blocks=game.kit.root.children.filter(m=>{
      if(!m.isMesh || m.position.z > -136)return false;
      const attr=m.geometry.getAttribute('aInfo');
      const paint=attr&&Math.round(attr.getX(0)*255);
      return paint>=122 && paint<=132 && paint%2===0;
    });
    return [blocks.length,blocks.filter(m=>m.visible).length];
  });
  const before=await count();
  if(calm)await flag.tap();else await flag.click();
  await p.waitForFunction(()=>game.story.beat==='again' && game.bed.z < -126 && game.bed.z > -134);
  const after=await count();
  console.log(width,'[total, visible] before flag',before,'at restart',after);
  await p.waitForFunction(()=>game.bed.z < -157);
  await p.screenshot({path:out+'/repaired-'+width+'.jpg',quality:91});
  await p.waitForFunction(()=>game.story.beat==='bottom');
  assert.equal(await p.evaluate(()=>game.story.get('letters')),20);
  assert.deepEqual(before,[17,0]);
  assert.deepEqual(after,[17,17]);
  assert.deepEqual(errors,[]);
  console.log('PASS slide',width,'all words visible after repair and reached final dialogue.');
 } finally {await p.close()}
}
