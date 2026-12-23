// Each square is sewn from the same colours as its thread in the quilt world.
const stitches: Record<string,[name:string, cloth:string, drawing:string]> = {
  monster: ['Monster','#ffacc5','<path fill="#9968ea" d="M13 17 8 6l13 7Q32 7 43 13L56 6l-6 14q12 28-18 28T13 17Z"/><circle fill="white" cx="32" cy="25" r="10"/><circle fill="currentColor" cx="34" cy="25" r="4"/><path d="M25 39q7 5 14 0"/>'],
  exam: ['Exams','#ffe199','<g transform="rotate(-9 30 28)"><rect fill="#fffaf2" x="12" y="6" width="38" height="44" rx="4"/><path d="M20 36h20m-20 6h14"/><path stroke="#d33955" stroke-width="4" d="m19 28 6-15 7 15m-10-5h8m5-6h9m-4-4v9"/></g>'],
  socks: ['Socks','#9cdfff','<path fill="#faf3ff" d="M25 6h23v29q-1 7-10 10L18 50Q0 46 12 34l13-7Z"/><path fill="#fb83af" d="M24 6h25v9H24zM37 31l11-3q2 11-9 16ZM12 34l7-4 8 17-10 3q-16-5-5-16Z"/>'],
  slide: ['Words','#ffbcd6','<path fill="#f8dc92" d="m9 14 30-8 15 8v30l-31 7-14-8Z"/><path fill="#fff7df" d="m9 14 14 7 31-7-15-8Z"/><path d="M23 21v30m7-9 7-16 8 13m-12-3 10-2"/>'],
  traffic: ['Traffic','#a1eccd','<path fill="#ff666f" d="m5 32 6-5 6-14q14-4 27-1l9 14 6 3v13H5Z"/><path fill="white" d="m18 26 4-10h17l7 10Z"/><path d="M31 17v9"/><g fill="#8972cb"><circle cx="18" cy="42" r="7"/><circle cx="47" cy="42" r="7"/></g>'],
  crossing: ['Crossing','#d8c3ff','<rect x="18" y="5" width="28" height="46" rx="9" fill="#534880"/><circle cx="32" cy="18" r="7" fill="#ff7581"/><circle cx="32" cy="37" r="7" fill="#94f4c7"/>'],
  road: ['Roads','#b1eee5','<path d="M5 48Q4 18 28 17Q53 19 47 6" stroke-width="14"/><path d="M5 48Q4 18 28 17Q53 19 47 6" stroke="white" stroke-dasharray="4 7"/><path fill="#fff8df" d="m30 37 14-12 14 12v13H30Z"/><path d="M41 50v-8h6v8"/>'],
  sea: ['The sea','#99cbff','<path fill="#deecff" d="M54 26q-9-21-32-9Q13 19 6 16q1 13 11 13 4 18 25 15 17-2 12-18Z"/><path d="M45 31h1M38 8v-3m-5 6-5-4m16 3 4-4M6 48q6-6 13 0t13 0 13 0 13 0"/>'],
  robots: ['Robots','#ffc688','<rect x="9" y="15" width="46" height="34" rx="12" fill="#9686e8"/><rect x="15" y="21" width="34" height="18" rx="8" fill="white"/><path d="M25 28v4m14-4v4M32 15V9m-4 35h8"/><circle cx="32" cy="7" r="4" fill="#ff789a"/>'],
  sun: ['Sunshine','#ffe68c','<circle cx="32" cy="28" r="18" fill="#ffae44"/><path d="M25 26v2m14-2v2m-11 6q5 4 9 0M32 2v3m0 46v3M7 28H3m58 0h-4M14 11l-4-4m44 0-4 4M14 45l-4 4m44 0-4-4"/>'],
  hill: ['Hill','#e6dafa','<path fill="#90dfac" d="M4 49Q32 9 60 49Z"/><path d="M32 32V15"/><path fill="#ffb1be" d="M19 16Q12 4 28 10q6-13 10 0 17-4 8 8 6 12-9 6-6 8-11-1-11 5-7-7Z"/><circle fill="#ffc93c" cx="32" cy="16" r="5"/>'],
  morning: ['Morning','#ffbadc','<path fill="#ff617d" d="M15 49V8l33-3 1 44Z"/><path fill="#fff6d8" d="M15 49V8l24 7v34Z"/><path d="M8 50h48"/><circle fill="#ffcf52" cx="32" cy="32" r="3"/>']
};

export function patchArt(id:string) {
  const [name,cloth,drawing] = stitches[id];
  const svg = '<svg viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawing+'</svg>';
  return {name,cloth,svg};
}
