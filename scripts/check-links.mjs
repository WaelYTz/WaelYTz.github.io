// Optional public evidence review. GET only. No authentication or tracking pixels.
import { readFileSync,writeFileSync,existsSync,mkdirSync } from 'node:fs';
const pages=[['home','dist/index.html'],['cv','dist/resume/index.html'],['profile','profile-draft/README.md']];
const sources=new Map();
function add(url,what){
  const u=new URL(url.replaceAll('&amp;','&'));
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Expected a public HTTPS link');
  if(u.host==='waelytz.github.io'&&!u.pathname.startsWith('/vec-leaderboard-insights'))return;
  const found=sources.get(u.href)??new Set();
  found.add(what);sources.set(u.href,found);
}
for(const [type,path] of pages){
  if(!existsSync(path))continue;
  const body=readFileSync(path,'utf8');
  for(const [,url] of body.matchAll(/(?:href="|\]\()(https:\/\/[^"\s)<>]+)/g))add(url,type);
}
if(existsSync('shots/check/pdf-urls.json')){
  for(const link of JSON.parse(readFileSync('shots/check/pdf-urls.json','utf8')))add(link,'pdf');
}
const unique=[...new Set([...sources.keys()].map(u=>u.split('#')[0]))];
const report=[];
let next=0;
async function check(){
  while(next<unique.length){
    const url=unique[next++];
    const u=new URL(url);
    let status=0, body='',target='';
    for(let retry=0;retry<2;retry++){
      try{
        const res=await fetch(url,{signal:AbortSignal.timeout(14000),headers:{accept:'text/html, application/pdf;q=0.9'}});
        status=res.status;
        if(res.headers.get('content-type')?.includes('text/html'))body=await res.text();
        else await res.body?.cancel();
        target=new URL(res.url).hostname;
        if(status<500)break;
      }catch{status=0;}
    }
    for(const [link,refs] of sources.entries()){
      if(url!==link.split('#')[0])continue;
      const anchor=new URL(link).hash.slice(1);
      const fragment=anchor&&u.host==='github.com'?body.includes('id="'+anchor+'"')||body.includes('id="user-content-'+anchor+'"'):null;
      report.push({link,status,target,fragment,sources:[...refs]});
    }
  }
}
await Promise.all([check(),check(),check()]);
report.sort((a,b)=>a.link.localeCompare(b.link));
mkdirSync('shots/check',{recursive:true});
writeFileSync('shots/check/links.json',JSON.stringify(report,null,2));
console.log(report.length,'unique links,',report.filter(r=>r.status===200).length,'HTTP 200',report.filter(r=>r.fragment===true).length,'GitHub fragments confirmed');
for(const r of report)if(r.status!==200||r.fragment===false)console.log(r.status,r.fragment===false?'section unclear':'',r.link);
