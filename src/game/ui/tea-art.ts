// Two little charms hang from the title screen. The cup has an ink and a pixel
// version, with the same gold foot, loop handle and pink cheeks in both.
const heart = `<path fill="#ff4768" stroke="#260f39" stroke-width="1.3" stroke-linejoin="round"
  d="M0 3h2V1h5v2h2v2h1V3h2V1h5v2h2v6h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V9H0z"/>
  <path fill="#ffb4b0" d="M2 4h2V3h2v2H4v2H2z"/>
  <path fill="#c72960" d="M17 5h1v3h-2v2h-2v2h-2v2h-2v2H9v-2H8v-1h2v-2h2V9h2V7h3z"/>`;
export const pendants = {
  heart: `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(5 10) scale(2)">${heart}</g></svg>`,
  clock: `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#271247" stroke-width="2.5" stroke-linejoin="round">
    <circle cx="24" cy="7" r="5" fill="#ffc958"/><circle cx="24" cy="7" r="1" fill="#421977"/>
    <circle cx="24" cy="27" r="19" fill="#ffc559"/><circle cx="24" cy="27" r="15" fill="#5a3aa9"/>
    <path d="M24 14v4m0 18v4M11 27h4m18 0h4" stroke="#ffdf86"/>
    <path d="M24 27l7 2" stroke="#fff9dc" stroke-linecap="round"/>
    <path class="tea-hand" d="M24 27l6-9" stroke="#fff9dc" stroke-linecap="round"/>
    <circle cx="24" cy="27" r="2.6" fill="#ffde86" stroke="none"/></svg>`
};

const star = '<path d="M0 -7Q1 -1 5 0Q1 1 0 7Q-1 1 -5 0Q-1 -1 0 -7" fill="#ffe599"/>';
const sparks = [[30,76,1],[52,30,.7],[366,64,1.2],[86,78,.55],[295,32,.6],[321,101,.65],[76,127,1],[346,136,.7]]
  .map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${star}</g>`).join('');

function dial() {
  return `<g transform="translate(164 81)" fill="none" stroke="#e4c189">
    <circle r="78" stroke-dasharray="1 4"/><circle r="72" fill="#2c1d55" stroke-width="2"/>
    <circle r="68"/><circle r="49" stroke="#795ba0"/><circle r="46" stroke="#795ba0"/>
    ${Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6})" d="M0 -67v${i%5?3:6}" stroke-width="${i%5?1:2}"/>`).join('')}
    <g fill="#ffe6b0" stroke="none" font-family="Georgia,serif" font-size="12" text-anchor="middle">
      <text y="-51">XII</text><text x="-56" y="4">IX</text><text x="56" y="4">III</text><text y="59">VI</text>
    </g>
    <path d="M-6 -1L35 4" stroke-width="4" stroke-linecap="round"/>
    <g class="tea-minute"><path d="M-9 3L48 -16" stroke-width="2.5"/><path d="M41 -16l9 -1 -8 5z" fill="#ffe6b0"/></g>
    <circle r="4" fill="#ffe6b0"/>${star}
  </g>`;
}

const china = `<g fill="#fff3db" stroke="#25123e" stroke-width="3" stroke-linejoin="round">
  <ellipse cy="1" rx="56" ry="9" fill="#d5b7ef"/><ellipse cy="-2" rx="58" ry="8"/>
  <g class="tea-cup">
  <path d="M-19 -10v7q20 6 38 0v-7z" fill="#ffbe57"/>
  <path d="M34 -49C76 -63 64 -15 26 -16l1 -8C56 -23 60 -51 35 -40Z"/>
  <path d="M-41 -48Q-39 1 0 -7Q39 1 41 -48Z"/>
  <path fill="#ddc6ef" d="M-37 -38Q-27 -12 11 -12Q-32 1 -37 -38" stroke="none"/>
  <path d="M-40 -41Q0 -28 40 -41" stroke="#d8983c"/>
  <ellipse cy="-48" rx="41" ry="9"/><ellipse cy="-46" rx="34" ry="5" fill="#d98341" stroke-width="2"/>
  <path d="M-16 -29q4 5 8 0m16 0q4 5 8 0m-18 4q2 2 4 0" fill="none" stroke-linecap="round"/>
  <path d="M-21 -23h5m32 0h5" stroke-linecap="round" stroke="#ff9fae"/>
  <g class="tea-steam" stroke="#ffe5ee" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M-9 -66c11 -15 -15 -16 1 -33M7 -62c14 -14 -8 -17 5 -26"/>
  </g>
</g></g>`;

const spill = `<g class="tea-drops" fill="#ffc261" stroke="#623346" stroke-width="1.5">
  <path d="M339 134Q354 134 361 145Q349 139 339 134Z"/>
  <path d="M352 145q12 6 7 11q-6 3-7-11M366 143q11 3 7 7q-4 3-7-7Z"/>
  <circle cx="347" cy="160" r="2.6"/>
</g>`;
const shadow = `<g class="tea-shadow">
  <g transform="translate(164 81)"><g class="tea-pulse">
    <path fill="#ff87ac" stroke="#2c133b" stroke-width="3" d="M0 18C-41 -11 -12 -28 0 -12C12 -28 41 -11 0 18"/>
  </g></g>
  <g fill="#160e31" stroke="#94599d" stroke-width="1.2">
    <path d="M0 134Q43 110 64 91T156 63Q102 74 97 92Q135 73 153 84Q128 83 105 110T66 127Q35 129 0 134Z"/>
    <path d="M315 29Q261 25 233 61T170 75Q203 81 215 68Q203 96 162 100Q205 114 245 77T315 29Z"/>
  </g>
</g>`;

// Draw on a 40 × 36 grid. All coordinates are integral so a small sprite
// stays readable, even in the illustration at the end.
function pixelCup(happy:boolean) {
  const eyes = happy ? 'M8 21v-2h2v-1h2v1h2v2h-2v-1h-2v1zm12 0v-2h2v-1h2v1h2v2h-2v-1h-2v1z'
    : 'M10 18h3v4h-3zm11 0h3v4h-3z';
  return `<g shape-rendering="crispEdges">
    <path fill="#695888" d="M4 32h26v1H4zM8 33h18v1H8z"/>
    <path fill="#ffce68" d="M8 28h18v3H8zM31 13h6v2h2v6h-2v2h-3v2h-6v-3h5v-2h3v-4h-5z"/>
    <path fill="#fef4df" d="M2 12h30v8h-1v4h-2v2h-2v2H7v-2H5v-2H3v-4H2z"/>
    <path fill="#b9b0e5" d="M2 16h2v4h1v3h2v2h3v1h18v1h-1v1H7v-2H5v-2H3v-4H2z"/>
    <path fill="#eb9759" d="M5 11h24v2H5z"/><path fill="#ffc663" d="M3 14h28v1H3z"/>
    <path fill="#24192f" d="${eyes}M15 22h4v1h-4z"/>
    <path fill="#ff849e" d="M6 22h4v1H6zm18 0h4v1h-4z"/>
    <path fill="#ffeedf" d="M0 29h6v1h22v-1h6v2h-4v1H4v-1H0z"/>
    <path class="tea-steam" fill="#c1b4f8" d="M12 9V7h-2V4h2V2h2v3h-2v1h2v3zm8 0V6h2V5h-2V2h2v2h2v3h-2v2z"/>
  </g>`;
}

export function pixelScene(happy:boolean) {
  return `<svg aria-hidden="true" viewBox="0 0 112 40">
    <g fill="#ffdd80" shape-rendering="crispEdges">
    <path d="M19 11h1v3h2v1h-2v3h-1v-3h-2v-1h2zM86 22h1v3h2v1h-2v3h-1v-3h-2v-1h2zM26 28h2v2h-2zm52 -20h2v2h-2z"/></g>
    <g transform="translate(39 3)"><g class="pixel-cup">${pixelCup(happy)}</g></g>
    ${happy?`<g class="tea-love" transform="translate(60 0) scale(.53)">${heart}</g>`:''}
  </svg>`;
}

export function midnightScene(scene:string) {
  return `<svg aria-hidden="true" viewBox="0 0 400 172">
    ${sparks}
    <path d="M13 156Q195 137 387 156Q196 174 13 156" fill="#1c123f"/>
    ${scene === 'together' ? `<g transform="translate(120 148)"><g class="tea-cheers">${china}</g></g>
      <g transform="translate(225 49) scale(3.1)"><g class="tea-reply">${pixelCup(true)}</g></g>
      <g transform="translate(190 31)"><g class="tea-love">${heart}</g></g>` :
      `${dial()}${scene==='taboo'?shadow:''}<g transform="translate(263 147)">${china}</g>${scene==='rewind'?spill:''}`}
  </svg>`;
}
