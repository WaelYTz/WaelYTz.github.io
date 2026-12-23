// Ink details sit in the coordinate system of each illustration. All decoration
// is optional. The artwork, facts and controls still work with motion turned off.
const ink='#211445';
const star=(x:number,y:number,k:number,d:number) => `
  <g transform="translate(${x} ${y}) scale(${k})">
    <path class="glint" style="--lag:${d}s" fill="#fff4aa" stroke="${ink}" stroke-width="2"
      d="M0 -25 Q4 -4 20 0 Q3 3 0 24 Q-3 3 -20 0 Q-4 -4 0 -25Z"/>
  </g>`;

const bird = `
  <g transform="translate(1258 141)" stroke="${ink}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
    <g class="bird">
      <path d="M-11 -31L-12 -1h9M11 -31l4 31h10"/>
      <path fill="#6b64cf" d="M-24 -21Q-59 -14 -73 -46Q-69 -51 -50 -44Q-76 -64 -65 -66L-25 -55Z"/>
      <path fill="#8edbff" d="M-46 -49Q-47 -92 -9 -99Q33 -106 43 -68Q59 -9 2 -14Q-44 -9 -46 -49Z"/>
      <path fill="#fffcdb" stroke="none" d="M-8 -30Q15 -62 43 -53Q47 -15 3 -17Z"/>
      <path fill="#ffbc32" d="M40 -69l27 9 -25 9Z"/>
      <path fill="none" d="M-15 -96q-20 -24 2 -14l10 9q1 -22 10 -10l2 10"/>
      <circle cx="19" cy="-72" r="6.8" fill="${ink}" stroke="none"/>
      <circle cx="21" cy="-74" r="2.5" fill="#fff" stroke="none"/>
      <ellipse cx="8" cy="-56" rx="10" ry="5" stroke="none" fill="#fa8ea0"/>
      <path class="wing" fill="#689ae0" d="M-11 -52Q-35 -67 -53 -41Q-47 -16 -20 -27Q-4 -31 -11 -52Z"/>
    </g>
  </g>
  <g transform="translate(1460 189)">
    <path class="little-love" fill="#fb6885" stroke="${ink}" stroke-linejoin="round" stroke-width="5"
      d="M0 26Q-46 -4 -27 -23Q-13 -35 0 -15Q14 -35 29 -20Q45 -1 0 26Z"/>
  </g>
  ${star(1056,255,1.2,-.42)}${star(1451,296,.78,-1.1)}${star(1392,77,.7,-2.4)}`;

const guardian=`
  <g class="guard-blink" fill="#51c9be" stroke="${ink}" stroke-width="3.7">
    <path d="M267 389Q269 267 373 280Q450 288 429 383Q430 457 385 463Q274 478 267 389Z"/>
    <path d="M534 369Q536 266 618 278Q699 292 693 385Q682 468 591 460Q531 458 534 369Z"/>
    <path stroke-width="7" stroke-linecap="round" fill="none" d="M291 399Q340 449 411 402M555 396Q606 450 670 406"/>
  </g>
  ${star(857,411,1.65,-1)}${star(914,462,.96,-1.35)}${star(569,900,1.1,-2.75)}`;

const slide=`
  <g class="falling">
    <path fill="#ffcc31" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" d="M0 -25L7 -9L24 -7L12 6L15 23L0 15L-15 23L-12 6L-24 -7L-7 -9Z"/>
    <path fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" d="M-6 -3v4M7 -3v4M-3 6q3 3 6 0"/>
  </g>
  ${star(432,415,1.16,-1.3)}${star(508,451,.77,-1.1)}${star(779,642,.69,-2)}`;

const traffic=`
  <g transform="translate(2434 69)">
    <circle r="24" fill="#443663" class="signal-stop"/>
    <circle cy="61" r="22" fill="#ffd353" class="signal-wait"/>
    <circle cy="125" r="22" fill="#6dfbb6" class="signal-go"/>
    <path class="signal-go" stroke="#159a76" stroke-width="8" stroke-linecap="round" d="M-75 105l-30 -11M-78 129h-40M-76 152l-29 14M82 112l30 -11M81 141l33 8"/>
  </g>
  ${[2114,1770,1438,735,384].map((x,i)=>`<g transform="translate(${x} ${310+i%2*20})" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="7">
    <path class="snore" style="--lag:${-.7*i}s" d="M0 0l26 -4 -22 28 29 -4"/>
    <path class="snore" style="--lag:${-.7*i-.45}s" d="M35 -48l36 -5 -31 37 38 -5"/>
  </g>`).join('')}`;

const drawings:Record<string,string> = {ooredoo:bird, oasis:guardian, gpt:slide, tfb:traffic};
export const illustration = (id:string,w:number,h:number) =>
  `<svg class="ink-details" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${drawings[id] ?? ''}</svg>`;

export const nightSky = `
  <div class="sky-activity" aria-hidden="true">
    <svg class="shooting-star" viewBox="0 0 182 60" fill="none">
      <path d="M24 28Q66 19 181 1Q98 23 28 34Z" fill="#fff1a8"/>
      <path d="M61 33L118 20M88 17L142 7" stroke="#fff6dc" stroke-linecap="round" stroke-width="2"/>
      <path d="M24 11L31 24L47 26L36 36L38 51L24 44L10 51L13 36L2 26L18 24Z" fill="#ffcd59" stroke="#402169" stroke-linejoin="round" stroke-width="3.6"/>
    </svg>
    ${Array.from({length:11},(_,i)=>`<i style="--i:${i};left:${(i*47+17)%96}%;top:${(i*19+7)%77}%"></i>`).join('')}
  </div>`;
