import {session} from './session.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const root=process.env.SITE;
for(const interrupt of [false,true]) {
  const p=await session.browser.newPage({viewport:{width:1910,height:906}});
  const errors=[];
  let fromHub=false,requested=0;
  p.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  await p.route('**/*',r=>{
    if(!r.request().url().startsWith(root+'/'))return r.abort();
    if(fromHub&&r.request().resourceType()==='script'){
      requested++;
      if(interrupt)return r.fulfill({status:404,contentType:'text/plain',body:'Previous build'});
    }
    return r.continue();
  });
  try {
    await p.goto(root+'/play/?dream=hub');
    await p.waitForFunction(()=>window.ready&&game.gfx.fade===1);
    await p.locator('#low button').first().click();
    await p.getByRole('button',{name:'All dreams',exact:true}).click();
    const morning=p.locator('dialog .list li').filter({hasText:'Why Is the Bed Outside?'});
    fromHub=true;
    await morning.locator('.gold').click();
    await p.waitForFunction(()=>game.id==='morning' && game.gfx.fade===1 && game.story.dream?.id==='morning',null,{timeout:6500}).catch(()=>{});
    const state=await p.evaluate(()=>({stage:game.id,fade:game.gfx.fade,paused:game.paused,beat:game.story.beat,draws:game.gfx.calls}));
    console.log(interrupt?'Retired asset test':'Normal navigation',state,requested,errors);
    await p.screenshot({path:out+(interrupt?'/old-tab':'/fresh')+'.jpg',quality:88});
    assert.equal(state.stage,'morning');
    assert.equal(state.fade,1);
    assert.equal(requested,0);
    assert.deepEqual(errors,[]);
  } finally {await p.close()}
}
