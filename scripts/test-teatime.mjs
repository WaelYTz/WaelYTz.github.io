import { session } from './session.mjs';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const out=process.env.SHOTS_OUT;
const url=process.env.SITE+'/play/?title';
const key='dont-wake-wael.1';
mkdirSync(out,{recursive:true});
for(const [width,height] of [[1366,768],[390,844],[320,568],[844,390]]){
  const phone=width<900, calm=width===320;
  const page=await session.browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7000);
  const dialog=page.locator('dialog.tea-secret[open]');
  const control=name=>dialog.getByRole('button',{name,exact:true});
  const press=async loc=>phone ? loc.tap() : loc.click();
  const pick=async name=>press(control(name));
  const pin=async id=>press(page.locator('.tea-'+id));
  const snap=async name=>{
    await page.waitForTimeout(calm?40:390);
    await page.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:92});
    const overflow=await page.evaluate(()=>{
      const dlg=document.querySelector('dialog.tea-secret[open]');
      const items=dlg?dlg.querySelectorAll('button'):document.querySelectorAll('.tea-pin');
      return [...items].filter(b=>{
        const r=b.getBoundingClientRect();
        return r.top<0 || r.bottom>innerHeight || r.left<0 || r.right>innerWidth ||
          (b.textContent && b.scrollWidth>b.clientWidth+1);
      }).map(b=>b.textContent||b.title);
    });
    assert.deepEqual(overflow,[],width+' '+name+' controls outside view '+overflow);
  };
  const stored=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const start=async()=>{await page.waitForFunction(()=>window.ready && game.gfx.fade>.97);};
  try {
    await page.goto(url+(calm?'&calm':''));
    await start();
    // Use a real in-progress night to catch accidental changes to existing saves.
    await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({
      done:['socks','robots'],at:{dream:'slide',beat:'cut'},seen:['old'],wear:'stripes',
      music:false,sound:false
    })),key);
    await page.reload();
    await start();
    await snap('title');
    await pin('clock');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!game.ui.open);
    assert.deepEqual((await stored()).seen,['old']);
    for(const id of phone?['heart','clock']:['clock','heart']){
      await pin(id);
      await snap(id);
      if(id==='clock'){
        await pick('Catch it');
        await snap('rewind');
        if(!phone)await pick('Try again');
        await pick('Warn Wael');
        await snap('taboo');
        await pick('Move the cup');
      } else {
        if(!phone){
          await page.keyboard.press('ArrowRight');
          assert(await control('Act').evaluate(b=>b===document.activeElement),'Arrow selection failed');
        }
        await pick('Check');
        await pick('Spare');
        assert.match(await dialog.innerText(),/soothe/);
        await pick('Act');
        await pick('Joke');
        await pick('Act');
        await pick('Hum');
        await snap('hum');
        await pick('Spare');
      }
      await snap(id+'-won');
      const save=await stored();
      assert(save.seen.includes('tea:'+id));
      assert.deepEqual(save.done,['socks','robots']);
      assert.deepEqual(save.at,{dream:'slide',beat:'cut'});
      assert.equal(save.wear,'stripes');
      if(save.seen.length===2){
        await pick('Back to bed');
        await page.reload();
        await start();
        assert.equal(await page.locator('.tea-pin.found').count(),1);
      } else {
        await pick('Tea for two');
        await snap('both');
        if(calm)assert.equal(await dialog.locator('.tea-scene').evaluate(s=>s.getAnimations({subtree:true}).length),0);
        await pick('Keep it warm');
        await page.waitForFunction(()=>!game.ui.open);
      }
    }
    assert.equal(await page.locator('.tea-pin.found').count(),2);
    await press(page.locator('#go'));
    await page.waitForFunction(()=>game.id==='slide' && !game.ui.open);
    assert(!await page.locator('.tea-charms').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS charms',width,'loop, encounter, saved progress, shared ending, restart');
  }finally{await page.close();}
}
