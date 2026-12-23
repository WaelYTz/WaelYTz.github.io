// Render the user's existing profile privately. No GitHub requests or account actions.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {session} from './session.mjs';
import {chromium} from 'playwright-core';
import {chromiumOptions} from './browser-options.mjs';
const root='profile-draft/';
if(!existsSync(root+'README.md'))throw Error('Missing private README draft');
const readme=readFileSync(root+'README.md','utf8');
assert.equal((readme.match(/issues\/new\?title=encounter%7C/g)||[]).length,4);
const badges=JSON.parse(readFileSync(root+'snapshot/links.json','utf8'));
const contents=execFileSync('uv',['run','--python','3.11','--with','markdown','python','-X','utf8','-c',
  "from pathlib import Path; import markdown;print(markdown.markdown(Path('profile-draft/README.md').read_text(encoding='utf-8'),extensions=['fenced_code','tables']))"
],{windowsHide:true,encoding:'utf8'});
const style=`
*{box-sizing:border-box}
body{background:#0d1117;color:#e6edf3;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;margin:0 auto;padding:13px 16px;max-width:960px}
article{padding:20px 24px;border:1px solid #3d444d;border-radius:7px}
header{font:12px/1.5 Consolas,monospace;margin-bottom:16px}header span{color:#9198a1}
img{max-width:100%;height:auto;vertical-align:middle;background:#0d1117}
a{color:#4493f8;text-decoration:underline;text-underline-offset:.2em}
p,pre{margin:0 0 16px}
pre{border-radius:6px;padding:16px;background:#151b23;overflow:auto}
code,pre{font:13.6px/1.45 Consolas,"Liberation Mono",monospace}
sub{font-size:75%}
details{margin:12px 0 16px}summary{cursor:pointer}details[open] summary{margin-bottom:12px}
article>p:last-child{margin-bottom:0}
a[data-choice]:focus-visible{outline:2px solid #ff8c1a;outline-offset:3px}
aside{text-align:center;font-size:12px;margin:-4px 0 16px;color:#9198a1}
#reply{background:#000;border:3px solid #fff;color:#fff;font:17px/1.6 Consolas,monospace;text-align:left;padding:12px 24px;white-space:pre-wrap;margin:0 0 8px}
@media(max-width:620px){body{padding:4px}article{padding:12px 10px}body{font-size:15px}pre{padding:10px}}
@media(prefers-color-scheme:light){body{color:#1f2328;background:white}a{color:#0969da}article{border-color:#d0d7de}header span,aside{color:#59636e}pre{background:#f6f8fa}}
`;
// Use saved badge and output-branch graphics. Skip the hit counter entirely.
const local=contents
  .replace(/<img src="https:\/\/komarev\.com\/[^>]+>/g,'')
  .replace(/src="([^"]+)"/g,(_,raw)=>{
    const src=raw.replaceAll('&amp;','&');
    let file;
    if(/^assets\/[a-z0-9-]+\.svg$/i.test(src))file=src;
    else if(src.startsWith('https://raw.githubusercontent.com/WaelYTz/WaelYTz/output/'))file='snapshot/'+src.split('/').pop();
    else if(src.startsWith('https://readme-typing-svg.demolab.com'))file='snapshot/typing.svg';
    else if(badges[src])file='snapshot/'+badges[src];
    assert(file&&/^(assets|snapshot)\/[a-zA-Z0-9_-]+\.svg$/.test(file),'Missing expected profile graphic');
    return 'src="data:image/svg+xml;base64,'+readFileSync(root+file).toString('base64')+'"';
  })
  .replace(/href="https:\/\/waelytz\.github\.io(?=[/"])/gi,'href="http://127.0.0.1:4173')
  .replace(/href="https:\/\/github\.com\/WaelYTz\/WaelYTz\/issues\/new\?title=encounter%7C(fight|act|item|mercy)[^"]+"/g,'href="#reply" data-choice="$1"')
  .replace(/(data-choice="mercy"[^]*?<\/p>)/,'$1<div id="reply" hidden aria-live="polite"></div><aside>Local preview · The four buttons show replies here. Votes and visitor counts stay unchanged.</aside>');
assert(!local.includes('/issues/new'));
const script=`
const replies={
 fight:"* You attacked WAEL.\\n* ...\\n* But WAEL's SOUL refused to shatter.\\n\\nTechnoblade never dies.",
 act:"* You checked WAEL.\\n* WAEL - AT 99 DF 99\\n* Trains ML models. Builds AI agents. Stays determined.",
 item:"* You offered WAEL a cup of coffee.\\n* WAEL's productivity went up!",
 mercy:"* You spared WAEL. ❤\\n* WAEL won't forget your kindness."
};
const reply=document.getElementById('reply');
document.querySelectorAll('[data-choice]').forEach(el=>el.addEventListener('click',event=>{
 event.preventDefault();
 reply.hidden=false;
 reply.textContent=replies[el.dataset.choice];
 reply.scrollIntoView({block:'nearest'});
}));`;
const html='<!DOCTYPE html><html lang="en"><head><title>WaelYTz · Local GitHub preview</title><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+style+'</style></head><body><article><header>WaelYTz <span>/ README.md</span></header>'+local+'</article><script>'+script+'</script></body></html>';
writeFileSync(root+'index.html',html);
const browser=session.browser??await chromium.launch(chromiumOptions({headless:true}));
try {
 for(const [width,scheme,file] of [[928,'dark','preview'],[390,'light','phone'],[320,'dark','narrow']]) {
   const p=await browser.newPage({viewport:{width,height:width===928?1000:844},colorScheme:scheme,reducedMotion:'reduce'});
   const attempts=[];
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route(/^https?:/,route=>{attempts.push(new URL(route.request().url()).host);return route.abort()});
   await p.goto(pathToFileURL(resolve(root+'index.html')).href);
   const broken=await p.evaluate(()=>Promise.all([...document.images].map(async img=>{
     try{await img.decode();return null}catch{return img.alt||'unnamed'}
   })));
   assert.deepEqual(broken.filter(Boolean),[]);
   await p.waitForTimeout(1540);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await p.locator('details').count(),1);
   assert.equal(await p.locator('a[data-choice]').count(),4);
   assert.equal(await p.locator('img[alt*="ooredoo-training-recommender"]').count(),1);
   assert(await p.evaluate(()=>[...document.images].every(img=>img.src.startsWith('data:image/svg+xml;base64,'))));
   assert(await p.evaluate(()=>[...document.links].every(a=>a.protocol==='https:'||a.origin==='http://127.0.0.1:4173'||a.hash==='#reply')));
   await p.screenshot({path:root+file+'.png'});
   if(width===928)await p.screenshot({path:root+'full.png',fullPage:true});
   for(const [choice,part] of Object.entries({fight:'shatter',act:'AT 99',item:'coffee',mercy:'kindness'})){
     await p.locator('[data-choice="'+choice+'"]').click();
     assert((await p.locator('#reply').innerText()).includes(part));
   }
   await p.locator('summary').click();
   assert.equal(await p.locator('details[open]').count(),1);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(attempts,[]);assert.deepEqual(errors,[]);
   console.log(width,scheme,broken.length,'images loaded. All four local replies and the checkpoint passed with zero network requests.');
   await p.close();
 }
} finally { if(!session.browser)await browser.close(); }
