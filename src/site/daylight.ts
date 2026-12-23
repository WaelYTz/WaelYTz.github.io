import { hasGarland, hasSunrise, SAVE_KEY } from '../content/night';

export const garland = `<svg class="eleven" aria-hidden="true" viewBox="0 0 560 100" fill="none" stroke="#2d1954" stroke-width="3" stroke-linejoin="round">
  <path d="M-8 4Q280 101 568 4"/>${Array.from({length:11},(_,i)=>{
    const x=26+i*51, y=5+184*x/560*(1-x/560);
    return `<g transform="translate(${x} ${y})"><path d="M0 0v17"/><path class="charm" style="--i:${i}" fill="${['#ffcd40','#fff4b0','#ff94b6'][i%3]}" d="M0 9 5 22 18 23 8 32 11 46 0 39-12 45-9 32-18 23-5 21Z"/></g>`;
  }).join('')}</svg>`;

export const sunrise = `<svg class="sun" viewBox="-30 -30 300 300" aria-hidden="true" stroke="#392058" stroke-linecap="round" stroke-width="4" stroke-linejoin="round">
  <g class="rays" fill="#ffc440">${Array.from({length:15},(_,i)=>`<path transform="rotate(${i*24} 120 120)" d="M104 20Q117 -55 136 20Z"/>`).join('')}</g>
  <circle cx="120" cy="120" r="109" fill="#ffda68"/><circle cx="116" cy="115" r="100" fill="#ffe98b" stroke="none"/>
  <path d="M48 90Q61 53 92 46M107 40l7-2" stroke="#fff9e6" fill="none" stroke-width="13"/>
  <path d="M63 128Q77 102 92 126M144 125Q159 101 174 126M104 137Q118 146 132 137Q117 169 104 137Z" fill="none" stroke-width="6"/>
  <path d="M54 143l19 1m87-1h20" stroke-width="14" stroke="#ff9981"/>
</svg>`;

export const plane = `<svg class="letter-flight" viewBox="0 0 450 134" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path class="flight-path" d="M5 121C88 134 200 41 129 47C52 53 159 176 377 26" stroke="#ffe7ac" stroke-width="3.5" stroke-dasharray="6 11"/>
  <g class="mail-plane" stroke="#291650" stroke-width="3"><path d="M0-13L65 0 0 18 13 1Z" fill="#fff5ed"/><path fill="#ffadce" d="M13 1 3 11 65 0Z"/><path d="m14 1 51-1"/></g>
</svg>`;

export const line = `<svg class="swoop" aria-hidden="true" viewBox="0 0 506 26" preserveAspectRatio="none"><path fill="none" d="M6 19Q180 2 497 11Q292 7 243 20" stroke="#ffc4df" stroke-width="6.3" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>`;

export function pin(i:number) {
  const color=['#ffc738','#bcb2ff','#fa88b3','#5dd5c5','#ffad6e'][i];
  return `<svg viewBox="0 0 64 72" aria-hidden="true" class="pin" stroke="#301955" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${i===0?'#fc719b':'#9381e3'}" d="m17 32-10 33 13-6 6 10 7-24 6 24 7-10 12 5-10-34Z"/>
    <path fill="${color}" d="M31 2 39 6 49 6 52 15 59 21 57 30 58 39 51 45 47 53 38 53 31 58 23 53 14 53 10 44 4 39 6 29 3 21 10 15 14 6 24 6Z"/>
    <circle cx="31" cy="29" r="19" fill="#fff3d9" stroke-width="2.5"/>
    <path fill="${color}" d="M31 15 35 24 45 26 37 33 39 43 31 37 22 42 24 32 17 25 27 24Z" stroke-width="2.5"/>
  </svg>`;
}

export const icons = {
  cv:'<path d="M5 2h10l5 5v15H5zM15 2v6h5M9 12h7m-7 5h5"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  play:'<path d="M7 3Q4 1 4 6v13q0 4 4 2l13-9q1-1-1-2Z" fill="#ffce54"/>',
};
export const icon=(id:keyof typeof icons)=>`<svg class="mini" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" fill="none">${icons[id]}</svg>`;

// Earned changes are purely decorative. Visitor choices never overwrite game progress.
export function daytime(hero:HTMLElement) {
  const switcher=hero.querySelector<HTMLButtonElement>('.sky-switch')!;
  const tag=switcher.querySelector('span')!;
  const paint=(day:boolean)=>{
    hero.classList.toggle('daylight',day);
    switcher.setAttribute('aria-pressed',String(day));
    switcher.setAttribute('aria-label',day?'Show the moon':'Wake the sun');
    switcher.title=day?'Show the moon':'Wake the sun';
    tag.textContent=day?'lights out':'wake the sun';
  };
  const refresh=()=>{
    let done:string[]=[];
    try {
      const saved=JSON.parse(localStorage.getItem(SAVE_KEY)??'{}')?.done;
      if(Array.isArray(saved)) done=saved;
    } catch { /* no save available */ }
    const morning=hasSunrise(done);
    hero.classList.toggle('garland',hasGarland(done));
    if (morning && (hero.dataset.homecoming || location.hash==='#sunrise'|| !hero.dataset.arrived)) {
      paint(true);
      hero.dataset.arrived='yes';
    }
    if (!morning && hero.dataset.arrived) {paint(false);delete hero.dataset.arrived;}
    delete hero.dataset.homecoming;
  };
  switcher.hidden=false;
  paint(false);
  refresh();
  switcher.onclick=()=>paint(!hero.classList.contains('daylight'));
  hero.addEventListener('wake',refresh);
  addEventListener('pageshow',refresh);
  addEventListener('storage',e=>{ if(e.key===SAVE_KEY)refresh(); });
  const track=document.querySelector<HTMLElement>('.reading')!;
  const nav=[...document.querySelectorAll<HTMLAnchorElement>('#shortcuts a')].map(a=>[a,document.getElementById(a.hash.slice(1))!] as const);
  let ticking=false;
  function progress() {
    ticking=false;
    const length=document.documentElement.scrollHeight-innerHeight;
    track.style.setProperty('--read',String(Math.max(0,Math.min(1,scrollY/Math.max(1,length)))));
    const current=nav.filter(([,section])=>section.getBoundingClientRect().top<innerHeight*.38).pop();
    for(const [a] of nav)if(current?.[0]===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  }
  const queue=()=>{ if(!ticking){ ticking=true; requestAnimationFrame(progress); } };
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
  new ResizeObserver(queue).observe(document.body);
  progress();
}
