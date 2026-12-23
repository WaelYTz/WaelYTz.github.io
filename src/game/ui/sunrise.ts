import { NIGHT } from '../../content/night';
import { patchArt } from './patches';

// The order of the embroidered patches is the order in which this visitor played.
// The downloadable card contains no scripts, identifiers or network references.
export function sunriseCard(done: string[], animate = false) {
  const order = [...new Set(done)].filter(id=>NIGHT.includes(id));
  const repeat = (n:number, f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const town = repeat(24,i=>{
    const h=18+(i*53)%67;
    const x=i*40-8;
    return `<g transform="translate(${x} ${284-h})"><path d="M0 ${h}V0h43v${h}" fill="${['#986693','#805492','#a87597','#9e6e9c'][i%4]}"/>
    ${i%4===0?'<path d="M5 0Q20-28 35 0Z" fill="#916393"/><path d="M20-14v-10"/>':''}
    ${repeat(3,j=>'<path d="M'+(j*12+6)+' 10v8" stroke="'+(j===1?'#ffec9c':'#593773')+'" stroke-width="5"/>')}</g>`;
  });
  const flags=order.map((id,i)=>{
    const art=patchArt(id),x=50+i*86;
    const y=33+41*(1-((x-480)/480)**2);
    const patch=art.svg.replace('viewBox','x="-25" y="10" width="50" height="45" viewBox');
    return `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${(5-i)*1.75})">
      <g class="flag" style="animation-delay:${(i*.087).toFixed(3)}s">
      <rect x="-33" y="1" width="66" height="64" rx="9" fill="${art.cloth}" stroke-width="3"/>
      <rect x="-28" y="6" width="56" height="54" rx="7" stroke-dasharray="4 4" stroke-width="1.4" fill="none"/>
      ${patch}<path fill="#ffcd39" d="m0-12 3 7 8 1-6 5 2 9-7-4-7 4 2-9-6-5 8-1Z"/></g></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 406" width="960" height="406" color="#2d1c50" role="img" aria-label="A souvenir of all eleven dreams in the order you finished them. A crowned pig carries a letter home over Algiers.">
  <defs>
    <linearGradient id="daybreak" x2="0" y2="1"><stop stop-color="#6b55ba"/><stop offset=".45" stop-color="#fca6a1"/><stop offset=".72" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffbd9c"/></linearGradient>
    <linearGradient id="tide" x2="0" y2="1"><stop stop-color="#7d7ac4"/><stop offset="1" stop-color="#373271"/></linearGradient>
  </defs>
  ${animate?`<style>
    @keyframes hoist {from { transform:translateY(-168px) rotate(-22deg) } 72%{ transform:translateY(7px) rotate(6deg) } to{transform:translateY(0)}}
    @keyframes dawn {from{transform:translateY(134px)}to{transform:translateY(0)}}
    @keyframes arrive {from{transform:translate(320px,-23px) rotate(10deg)}to{transform:translate(0)}}
    @keyframes wave {50%{transform:translate(9px,1px)}}
    .flag{animation:hoist .76s both}.sunrise{animation:dawn 2.2s ease-out both}.deliver{animation:arrive 1.5s .27s cubic-bezier(.12,.8,.16,1) both}.wake{animation:wave 3s ease-in-out infinite}
  </style>`:''}
  <rect width="960" height="406" fill="url(#daybreak)"/>
  <g fill="#fff2cd">${repeat(34,i=>`<circle cx="${(i*167)%960}" cy="${(i*37)%150}" r="${i%3+1}"/>`)}</g>
  <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
  <g class="sunrise"><circle cx="465" cy="262" r="102" fill="#ffdc69" stroke="#ffe999" stroke-width="16"/>
    <path d="M422 213q10-18 20 0m45 0q10-18 20 0m-54 4q12 15 24 0" fill="none"/>
    <path d="M411 227h14m77 0h14" stroke="#ff9a72" stroke-width="9"/></g>
  <path d="M0 249Q61 113 211 202T503 239T770 210T970 169V328H0" fill="#b989a9" stroke="none"/>
  <g stroke-width="2">${town}</g>
  <path d="M104 227q41-46 41-105l6 3-4 53 10 46h-10l-8-22-14 25Zm56-2-7-49 3-46q4 68 29 94Z" fill="#ffd3aa" stroke-width="3"/>
  <path d="M0 279Q132 260 333 283T688 276T960 256V406H0Z" fill="url(#tide)"/>
  <g class="wake" stroke="#ffcaad" stroke-width="3">${repeat(35,i=>`<path d="M${i*119%930} ${291+i*43%91}h${i*7%48+9}"/>`)}</g>
  <path d="M0 33Q480 115 960 33" fill="none"/>${flags}
  <g transform="translate(760 221) rotate(-9)"><g class="deliver">
    <path d="M-52 8Q-138-40-163-28Q-165-10-145 0Q-162 10-132 21Q-138 44-50 35M52 8Q138-40 163-28Q165-10 145 0Q162 10 132 21Q138 44 50 35" fill="#fff9ea"/>
    <path d="M-57-45q-21-51 29-19q26-12 55 0q52-31 29 19q25 77-56 76t-57-76" fill="#ff9ab5"/>
    <path d="M-32-64-39-97-14-84 1-111 16-84 40-95 30-64Z" fill="#ffcd39"/>
    <path d="M-42-28q10 11 19 0 M22-28q10 11 19 0" fill="none"/>
    <ellipse cy="-8" rx="22" ry="14" fill="#fa7590"/><path d="M-7-11v5m14-5v5"/>
    <rect x="-84" y="9" width="168" height="91" rx="8" fill="#fff6dc"/>
    <path d="M-81 95 0 42 81 95M-81 13 0 68 81 13" fill="#ffdfb2"/>
    <circle cy="61" r="14" fill="#ff5b76"/><path d="m0 51 3 7h7l-5 5 1 8-6-4-6 4 1-8-5-5h7Z" stroke="none" fill="#ffe279"/>
    <path d="M-61 0q-18 30 4 29t17-23M61 0q18 30-4 29T40 6" fill="#ff9ab5"/>
  </g></g>
  <g fill="#fff8df" stroke-width="9" paint-order="stroke" font-family="Trebuchet MS, sans-serif" font-weight="bold">
    <text x="34" y="341" font-size="43">All eleven dreams.</text>
    <text x="37" y="378" font-size="24">Algiers · 07:58 · Don’t Wake Wael</text>
  </g>
  </g></svg>`;
}
