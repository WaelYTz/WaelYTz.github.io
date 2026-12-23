// All the script the first page and the CV need. First: put the email address together in the visitor's browser.
import { daytime } from './daylight';
import { portraitLayer } from './scene';
import { localPreview, prefersStill } from '../content/motion';
import { attachBedtime } from './bedtime';
import { emailAddress } from '../content/profile';

const address = emailAddress();
for (const el of document.querySelectorAll<HTMLAnchorElement>('a[data-mail]')) {
  el.href = `mailto:${address}`+(el.dataset.subject?'?subject='+encodeURIComponent('About '+el.dataset.subject):'');
  if ('address' in el.dataset) el.textContent = address;
}

const brief = document.querySelector<HTMLDialogElement>('.brief');
const short = document.querySelector<HTMLButtonElement>('[data-summary]');
if(brief?.showModal && short) {
  short.hidden=false;
  short.onclick=()=>brief.showModal();
  brief.addEventListener('click',e=>{
    if ((e.target as Element).closest('a'))brief.close();
    if(e.target!==brief)return;
    const b=brief.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)brief.close();
  });
}

const hero = document.querySelector<HTMLElement>('.hero');
const motion = document.querySelector<HTMLButtonElement>('[data-motion]');
const paused = () => document.body.classList.contains('motion-off');
if (motion) {
  const preference=localPreview()?'preview.motion':'still';
  let choice:string|null=null;
  try { choice=localStorage.getItem(preference); } catch { /* private browsing */ }
  const change = () => {
    const stop=choice===null ? prefersStill() : choice==='yes';
    document.body.classList.toggle('motion-off',stop);
    document.body.classList.toggle('motion-on',!stop);
    document.documentElement.classList.toggle('smooth', !stop);
    const stillFrame=document.querySelector<HTMLSourceElement>('source[srcset="/art/bed-still.webp"]');
    if(stillFrame)stillFrame.media=stop?'all':'not all';
    motion.setAttribute('aria-pressed', String(stop));
    motion.title = stop ? 'Resume animation' : 'Pause animation';
    motion.setAttribute('aria-label', motion.title);
    motion.querySelector('span')!.textContent = stop ? 'Motion off' : 'Motion on';
    hero?.classList.remove('dozy','asleep');
  };
  motion.hidden = false;
  change();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',change);
  motion.onclick=()=>{
    choice = paused() ? 'no' : 'yes';
    change();
    try { localStorage.setItem(preference,choice); } catch { /* private browsing */ }
  };
}

const menu = document.querySelector<HTMLButtonElement>('.sections');
if (menu) {
  menu.hidden = false;
  const set = (open:boolean) => {
    menu.setAttribute('aria-expanded', String(open));
    menu.closest('.bar')?.classList.toggle('expanded', open);
  };
  menu.onclick = e => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    set(open);
    if (open && e.detail === 0) document.querySelector<HTMLAnchorElement>('#shortcuts a')?.focus();
  };
  addEventListener('click',e=>{ if (!(e.target as Element).closest('.sections')) set(false); });
  addEventListener('keydown',e=>{ if(e.key==='Escape' && menu.getAttribute('aria-expanded') === 'true') { set(false); menu.focus(); } });
  addEventListener('focusin',e=>{ if (!(e.target as Element).closest('.bar')) set(false); });
}

// V4 course ranking, limited to the language, level and format bonus.
const demo = document.querySelector<HTMLElement>('[data-demo]');
if (demo) {
  const topic = demo.querySelector<HTMLInputElement>('#topic')!;
  const match = demo.querySelector<HTMLElement>('[data-match]')!;
  const bonus = demo.querySelector('output')!;
  const bar = demo.querySelector<HTMLElement>('.gauge i')!;
  const update = () => {
    const pct = topic.valueAsNumber;
    // Work in thousandths so half steps like 0.1105 round consistently.
    const weight = 300 + 7 * pct;
    const bonusMills = Math.round((70 + 50 + 50) * weight / 1000);
    match.textContent = pct + '%';
    topic.setAttribute('aria-valuetext', pct + '%');
    bonus.value = '+' + (bonusMills / 1000).toFixed(3);
    bar.style.width = weight / 10 + '%';
  };
  demo.hidden = false;
  topic.addEventListener('input', update);
  update();
}

if (hero) {
  attachBedtime(hero,paused);
  daytime(hero);
  const illustrations = new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle('in-view',e.isIntersecting);
  });
  document.querySelectorAll('.artwork,.duel,.wins,.walk,.nap,.band .in,.more li,.facts3 section,.freelance li,.results tbody tr').forEach(el=>illustrations.observe(el));
  const gauge=()=>document.querySelector('#ooredoo')?.classList.toggle('related',Number(demo?.querySelector('input')?.value)>75);
  demo?.addEventListener('input',gauge);
  gauge();
}

const said = document.querySelector('[data-said]');
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  b.hidden = false;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      b.textContent = 'Copied';
    } catch {
      const mail = document.querySelector<HTMLElement>('.mail [data-address]');
      const selection = getSelection();
      if (mail && selection) {
        selection.selectAllChildren(mail);
        b.textContent = 'Address selected';
      } else b.textContent = 'Select it by hand';
    }
    if (said) said.textContent = b.textContent;
    setTimeout(() => (b.textContent = 'Copy'), 2500);
  });
}

// The first screen: Wael looks at the pointer, the layers follow it a little, and when nobody moves he nods off.

// One touch at a time. Download only the reactions someone actually requests.
const avatar = hero?.querySelector<HTMLElement>('.wael');
const tease = hero?.querySelector<HTMLButtonElement>('[data-expression]');
const reaction = hero?.querySelector<HTMLImageElement>('.reaction');
const mood = hero?.querySelector<HTMLElement>('[data-mood]');
if(tease && reaction && mood && hero) {
  const faces = [['wink','Wael winks.'],['grin','Wael grins.'],['rascal','Wael sticks his tongue out.'],
    ['pout','Wael pouts.'],['laugh','Wael laughs.'],['','Wael smiles.']];
  let step=0, reset=0;
  tease.hidden=false;
  const smile=()=>{
    reaction.hidden=true;
    hero.classList.remove('teasing');
  };
  tease.addEventListener('click',async ()=>{
    clearTimeout(reset);
    const id=step++, [face,description]=faces[id % faces.length];
    if(!face){smile();mood.textContent=description;return;}
    const src=portraitLayer(face);
    const pic=new Image();
    pic.src=src;
    try { await pic.decode(); } catch { smile(); return; }
    if (id+1!==step || document.body.classList.contains('leaving')) return;
    reaction.src=src; reaction.hidden=false;
    mood.textContent=description;
    hero.querySelector<HTMLElement>('.quip')!.textContent=['Hey, you!','Top of the class?','Catch me first!','Five more epochs.','You woke the pig!'][id%faces.length];
    hero.classList.remove('dozy','asleep');
    hero.classList.add('teasing');
    if(!paused()) reset=window.setTimeout(smile,3200);
  });
}
if (hero && avatar) {
  const stage = hero.querySelector<HTMLElement>('.stage')!;
  const names = ['--px', '--py', '--gx', '--gy'];
  const now = [0, 0, 0, 0];
  const goal = [0, 0, 0, 0];
  let pointer: PointerEvent | null = null;
  let frame = 0;
  let last = performance.now();
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const step = () => {
    frame = 0;
    if (document.body.matches('.motion-off,.leaving') || hero.classList.contains('away')) {
      pointer = null;
      return;
    }
    // Coalesce high-rate pointer events into a single geometry read before
    // any writes. Both halves of the head share one pivot and gaze direction.
    if (pointer) {
      const {clientX:x,clientY:y}=pointer, r=avatar.getBoundingClientRect();
      pointer = null;
      goal[0] = clamp((x / innerWidth) * 2 - 1);
      goal[1] = clamp((y / innerHeight) * 2 - 1);
      goal[2] = clamp((x - r.left - r.width / 2) / (innerWidth * 0.3));
      goal[3] = clamp((y - r.top - r.height * 0.32) / (innerHeight * 0.4));
    }
    let far = 0;
    names.forEach((n, i) => {
      const d = goal[i] - now[i];
      if (Math.abs(d)<0.001) return;
      now[i] += d * (i > 1 ? 0.15 : 0.07);
      far = Math.max(far, Math.abs(d));
      (i>1 ? avatar : stage).style.setProperty(n, now[i].toFixed(3));
    });
    frame = far > 0.004 ? requestAnimationFrame(step) : 0;
  };
  const aim = (...to: number[]) => {
    to.forEach((v, i) => (goal[i] = clamp(v)));
    frame ||= requestAnimationFrame(step);
  };
  const wake = () => {
    if (document.body.classList.contains('leaving')) return;
    last = performance.now();
    hero.classList.remove('dozy', 'asleep');
  };
  addEventListener('pointermove', (e) => {
    wake();
    if (document.body.classList.contains('motion-off') || document.body.classList.contains('leaving')) return;
    if (e.pointerType === 'touch' || scrollY > innerHeight) return;
    pointer = e;
    frame ||= requestAnimationFrame(step);
  }, { passive: true });
  for (const e of ['scroll', 'keydown', 'pointerdown']) addEventListener(e, wake, { passive: true });
  // no pointer to look at: he looks around by himself now and then
  setInterval(() => {
    if (document.body.matches('.motion-off,.leaving') || hero.classList.contains('away')) return;
    const idle = performance.now() - last;
    hero.classList.toggle('dozy', idle > 15000);
    hero.classList.toggle('asleep', idle > 19000);
    if (idle > 3500 && idle < 15000 && Math.random() < 0.4) aim(now[0], now[1], Math.random() < 0.4 ? 0 : Math.random() * 1.8 - 0.9, Math.random() * 0.9 - 0.3);
  }, 1200);
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);
}
