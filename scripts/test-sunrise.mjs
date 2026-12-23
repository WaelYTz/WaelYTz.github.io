import { session } from './session.mjs';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.env.SHOTS_OUT;
mkdirSync(out,{recursive:true});
const root=process.env.SITE;
const all='monster exam socks slide traffic crossing road sea robots sun hill'.split(' ');
const KEY='dont-wake-wael.1';
for(const early of [false,true]){
  const width=early?390:1366;
  const p=await session.browser.newPage({viewport:{width,height:early?844:768},hasTouch:early,isMobile:early});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort());
  p.setDefaultTimeout(35000);
  try {
    await p.goto(root);
    const done=all.slice(0,-1);
    if(early){done.reverse();done.unshift('morning');}
    await p.evaluate(({KEY,done})=>localStorage.setItem(KEY,JSON.stringify({done})),{KEY,done});
    await p.goto(root+'/play/?dream=hill&speed=5&bot');
    await p.waitForSelector('dialog[data-dialog=result]');
    if(!early){
      assert(!await p.locator('.sunrise-end').count());
      await p.getByRole('button',{name:'Wake Wael'}).click();
    }
    await p.waitForSelector('.sunrise-end');
    await p.waitForTimeout(2350);
    await p.screenshot({path:out+'/'+width+'-ending.jpg',quality:92});
    const finish=await p.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)),KEY);
    assert(all.every(id=>finish.done.includes(id))&&finish.done.includes('morning'));
    assert.equal(await p.locator('.sunrise-art .flag').count(),11);
    const get=p.waitForEvent('download');
    await p.locator('a.keepsake').click();
    const card=await get;
    const file=out+'/'+width+'-card.svg';
    await card.saveAs(file);
    const svg=readFileSync(file,'utf8');
    assert.equal((svg.match(/class="flag"/g)||[]).length,11);
    assert(!svg.includes('<script')&&!svg.includes('<style'));
    assert(await p.evaluate(async svg=>{
      const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(svg);
      await img.decode();return img.naturalWidth===960;
    },svg));
    await p.getByRole('button',{name:'Dream map',exact:true}).click();
    await p.getByRole('button',{name:'See the ending'}).click();
    await p.getByText('Portfolio at sunrise',{exact:true}).click();
    await p.waitForURL('**/#sunrise');
    await p.waitForSelector('.hero.daylight');
    await p.waitForTimeout(950);
    await p.screenshot({path:out+'/'+width+'-return.jpg',quality:92});
    assert.deepEqual(issues,[]);
    console.log('PASS',width,early?'Morning first, hill last':'All dreams then morning','postcard, replay, return');
  } finally {await p.close();}
}
