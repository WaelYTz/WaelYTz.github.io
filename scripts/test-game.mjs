import {session} from './session.mjs';
// Local browser smoke tests for the real build. The bot uses the same assist path as the player.
import { chromium, firefox, webkit } from 'playwright-core';
import { chromiumOptions } from './browser-options.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const root = 'http://127.0.0.1:' + (Number(process.env.GAME_PORT) || 4173);
const defaultEngine = process.platform === 'win32' ? 'brave' : 'chromium';
const engine = !process.env.ENGINE || process.env.ENGINE === 'edge' ? defaultEngine : process.env.ENGINE;
const phone = !!process.env.PHONE;
const out = process.env.SHOTS_OUT ?? 'shots/game-' + engine + (phone ? '-phone' : '');
const browser = session.browser ?? await ({brave:chromium,chromium,firefox,webkit})[engine].launch(engine === 'brave' || engine === 'chromium' ?
  chromiumOptions({ args: ['--use-angle=d3d11','--enable-gpu','--mute-audio'] }) :
  engine === 'firefox' ? { firefoxUserPrefs:{'webgl.force-enabled':true} } : {});
const ctx = await browser.newContext({
  viewport: phone ? { width:390,height:844 } : { width:1180,height:690 },
  hasTouch:phone, isMobile:phone && engine !== 'firefox', deviceScaleFactor:1
});
mkdirSync(out, { recursive:true });
const results = [];
const sequence = process.argv.length > 2 ? process.argv.slice(2) :
  'opening monster exam socks slide traffic crossing road sea robots sun hill morning'.split(' ');
let bad=0;
try {
  for (const [i,dream] of sequence.entries()) {
    const page = await ctx.newPage();
    const errors = [], trace = [], snapshots = new Set();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    page.on('console', m => { if (m.type()==='error') errors.push(m.text().slice(0,600)); });
    page.on('response', r => { if(r.status() >= 400) errors.push(r.status()+' '+r.url()); });
    const snap = name => page.screenshot({path:out+'/'+dream+'-'+name+'.jpg',quality:88,timeout:5000});
    let completed=false, state;
    const start=Date.now();
    try {
      const flags = new URLSearchParams({dream,speed:process.env.SPEED ?? '4',dpr:'1',stats:'1'});
      if (process.env.CALM) flags.set('calm','');
      if (process.env.IGPU) flags.set('igpu','');
      await page.goto(root+'/play/?'+flags, {timeout:20000});
      await page.waitForFunction(()=>window.ready || !document.querySelector('#nogl').hidden,null,{timeout:20000});
      if (!(await page.evaluate(()=>window.ready))) {
        await snap('fallback');
        throw Error('WebGL not available');
      }
      await page.addStyleTag({content:'#stats{display:none}'});
      const sound = page.locator('#low button').first();
      if (await sound.getAttribute('aria-pressed') === 'false') await sound.click();
      else await page.keyboard.press('Space');
      await page.evaluate(()=>{void window.game.bot()});
      let previous='';
      while (Date.now()-start < (Number(process.env.TIMEOUT)||52000)) {
        await page.waitForTimeout(150);
        state = await page.evaluate(() => {
          const g=window.game;
          if (!g) return {};
          const {x,z}=g.bed;
          const dlg=document.querySelector('dialog[open]'), save=JSON.parse(localStorage.getItem('dont-wake-wael.1') || '{}');
          return {id:g.id, beat:g.story.beat, choosing:g.ui.choosing, talking:g.talking, help:g.helping,
            dialog:dlg?.dataset.dialog, done:save.done, x:+x.toFixed(2), z:+z.toFixed(2), target:g.to && [g.to.x,g.to.z],
            triangles:g.gfx.tris,calls:g.gfx.calls,preview:document.querySelector('#bub .a')?.textContent?.slice(0,45),
            action:!document.querySelector('#act').hidden && document.querySelector('#act').textContent, t:Math.floor(g.t)};
        });
        const key = [state.id,state.beat,state.dialog].filter(Boolean).join('-');
        if (key!==previous) {
          trace.push(key); previous=key;
          if (state.beat && !snapshots.has(key) && !process.env.FAST) { snapshots.add(key); await snap(key); }
        }
        if (dream==='opening' ? state.id==='hub' && state.beat==='choose' : state.dialog==='result') {
          await page.waitForTimeout(470); await snap('end'); completed=state.done?.includes(dream);
          if(!completed) errors.push('Reached the end without saving the dream');
          break;
        }
      }
    } catch(e) { errors.push(e.message.slice(0,300)); }
    if(!completed) await snap('fail').catch(()=>{});
    const ok = completed && !errors.length;
    if (!ok) bad++;
    const seconds=+((Date.now()-start)/1000).toFixed(2);
    console.log(ok?'PASS':'FAIL', dream, seconds, trace.join(' '), ok ? '' : JSON.stringify({state,errors:errors.slice(0,2)}));
    results.push({dream,ok,seconds,state,trace,errors});
    writeFileSync(out+'/results.json', JSON.stringify(results,null,2));
    await page.close();
    if (errors.includes('WebGL not available') && !i) break;
  }
} finally { await ctx.close(); if (!session.browser) await browser.close(); }
if (bad) process.exitCode=1;
