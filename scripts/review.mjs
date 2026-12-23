// Run all chosen checks serially in one isolated session. Start a local preview first.
import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import {chromiumOptions} from './browser-options.mjs';
import {session} from './session.mjs';
const stages = (process.env.REVIEW ?? 'assets,profile,shots,verify,test-art,test-input,test-flow,test-switch,test-sunrise,test-slide,test-teatime,test-game').split(',');
const out = process.env.SHOTS_OUT ?? 'shots/review';
process.env.SITE = 'http://127.0.0.1:'+(Number(process.env.GAME_PORT) || 4173);
const options = chromiumOptions({headless:true,args:['--enable-gpu','--use-angle=d3d11','--mute-audio']});
if (process.platform === 'win32' && !/brave\.exe$/i.test(options.executablePath)) throw Error('Expected the Brave test executable');
session.browser = await chromium.launch(options);
try {
  for(const stage of stages) {
    if(!['assets','shots','test-flow','test-game','test-sunrise','test-switch','profile','verify','preview-clip','test-input','test-art','test-performance','test-slide','test-teatime'].includes(stage)) throw Error('Unknown review stage');
    if(stage==='profile' && !existsSync('profile-draft/README.md')){
      console.log('Skipping the optional profile preview. This checkout has no local profile draft.');
      continue;
    }
    console.log('Starting',stage);
    process.env.SHOTS_OUT = out+'/'+stage;
    try { await import('./'+stage+'.mjs'); }
    catch(e){console.error(stage,e.message.slice(0,500),e.stack?.split('\n').find(l=>l.includes(stage+'.mjs:')) ?? ''); process.exitCode=1;}
    finally { for(const ctx of session.browser.contexts()) await ctx.close(); }
  }
} finally { await session.browser.close(); }
