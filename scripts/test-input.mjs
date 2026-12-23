// Play the opening through real key presses or touch events, with no assist or story shortcuts.
import {session} from './session.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const base=process.env.SITE;
for(const touch of [false,true]){
  const label=touch?'touch':'keyboard';
  const viewport=touch?{width:390,height:844}:{width:1366,height:768};
  const p=await session.browser.newPage({viewport,hasTouch:touch,isMobile:touch});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const state=()=>p.evaluate(()=>({
    dream:game.id,step:game.story.beat,talking:game.talking,legs:game.story.get('legs'),
    action:!document.querySelector('#act').hidden,bubble:!document.querySelector('#bub').hidden,
    x:+game.bed.x.toFixed(2),z:+game.bed.z.toFixed(2),target:document.activeElement.id
  }));
  async function advance(s) {
    if(!touch) await p.keyboard.press('Space');
    else if(s.bubble) await p.locator('#bub .next').tap();
    await p.waitForTimeout(165);
  }
  try {
    await p.goto(base+'/play/?dream=opening');
    await p.waitForFunction(()=>window.ready);
    for(let n=0;n<16;n++) {
      const s=await state();
      if(s.step==='stand') break;
      await advance(s);
    }
    await p.waitForSelector('#act:visible');
    for(let leg=1;leg<=4;leg++) {
      if(touch) await p.locator('#act').tap();
      else await p.keyboard.press('Space');
      await p.waitForFunction(n=>game.story.get('legs')===n,leg);
      await p.waitForTimeout(280);
    }
    await p.waitForFunction(()=>game.story.beat==='door');
    await p.waitForTimeout(500);
    if(!touch){
      await p.keyboard.down('a');
      await p.waitForFunction(()=>game.bed.x<-.2);
      await p.keyboard.up('a');
      // Correct the heading with a second key while moving towards the doorway.
      const pressed=new Set();
      for(let i=0;i<72;i++){
        const keys=await p.evaluate(()=>{
          if(game.story.beat!=='door')return null;
          const x=-5.6-game.bed.x,z=-game.bed.z,l=Math.max(.01,Math.hypot(x,z));
          const right=game.cam.right(),ahead=game.cam.ahead();
          const side=(x*right.x+z*right.z)/l,forward=(x*ahead.x+z*ahead.z)/l;
          return [side<-.4?'a':side>.4?'d':'',forward<-.4?'s':forward>.4?'w':''].filter(Boolean);
        });
        if(!keys)break;
        for(const k of pressed)if(!keys.includes(k)){await p.keyboard.up(k);pressed.delete(k);}
        for(const k of keys)if(!pressed.has(k)){await p.keyboard.down(k);pressed.add(k);}
        await p.waitForTimeout(90);
      }
      for(const k of pressed)await p.keyboard.up(k);
    } else {
      for(let n=0;n<6;n++) {
        const pt=await p.evaluate(()=>{
          if(game.story.beat!=='door')return null;
          const p=game.gfx.cam.position.clone();
          const dx=-5.6-game.bed.x,dz=-game.bed.z;
          for(let f=1;f>.1;f-=.08){
            const spot=game.screen(p.set(game.bed.x+dx*f,.03,game.bed.z+dz*f));
            if(spot && spot.x>12 && spot.y>70 && spot.x<innerWidth-12 && spot.y<innerHeight-90 && document.elementFromPoint(spot.x,spot.y)?.id==='c')return spot;
          }
          return false;
        });
        if(pt===null)break;
        assert(pt,'No visible floor in the direction of the door');
        await p.touchscreen.tap(pt.x,pt.y);
        await p.waitForTimeout(850);
      }
    }
    await p.waitForFunction(()=>game.story.beat==='outside');
    for(let n=0;n<30;n++) {
      const s=await state();
      if(s.dream==='hub'&&s.step==='choose')break;
      if(s.talking && s.bubble)await advance(s);
      else await p.waitForTimeout(250);
    }
    await p.waitForFunction(()=>game.id==='hub'&&game.story.beat==='choose');
    assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('dont-wake-wael.1')).done.includes('opening')));
    assert.deepEqual(errors,[]);
    console.log('PASS',label,'intro, four legs, walk through door, quilt, saved opening');
  } catch(e) {
    console.error(label,await state());
    await p.screenshot({path:out+'/'+label+'-error.jpg'});
    throw e;
  } finally { await p.close(); }
}
