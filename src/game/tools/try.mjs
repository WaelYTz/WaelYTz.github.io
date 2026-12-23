// Opens a dream in a headless browser, takes pictures at the seconds you name, puts them on ONE sheet, and prints the beats and every error.
// node src/game/tools/try.mjs --port 5181 --dream hub --at 2,5 --out C:/some/folder/sheet.png
//   --beat <id>     start at this beat            --bot           the dream plays itself with the real controls
//   --speed 3       game time runs faster         --size 390x844  window (default 1120x630), a phone when narrow
//   --do "js"       run this after loading; `game` is the game, e.g. "game.bed.put(0,-9,Math.PI,game.kit.world)"
//   --stats         show the box with frame time and triangles in the pictures
//   --at end        with --bot: wait for the result card (at most --max 55 seconds), then take the last picture
//   --igpu          use the Intel chip and print the frame time       --cols 3   pictures side by side
import { chromium } from 'playwright-core';
import { chromiumOptions } from '../../../scripts/browser-options.mjs';
import { resolve } from 'node:path';
const A = Object.fromEntries(process.argv.slice(2).join('\u0001').split(/(?:^|\u0001)--/).filter(Boolean).map((s) => { const [k, ...v] = s.split('\u0001'); return [k, v.join(' ') || '1']; }));
const [W, H] = (A.size ?? '1120x630').split('x').map(Number), phone = W < 600, port = A.port ?? process.env.GAME_PORT ?? 5175, out = resolve(A.out ?? 'sheet.png');
const q = new URLSearchParams({ dream: A.dream ?? 'hub', stats: '1', dpr: A.dpr ?? '1' }); for (const k of ['beat', 'speed']) if (A[k]) q.set(k, A[k]); for (const k of ['bot', 'igpu', 'calm']) if (A[k]) q.set(k, '1');
const b = await chromium.launch(chromiumOptions({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] }));
const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone }), p = await c.newPage(), errs = [];
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|preload/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 700)); }); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); }); p.on('pageerror', (e) => errs.push('page: ' + (e.stack ?? e.message).slice(0, 700)));
if (A.save) await p.addInitScript((s) => localStorage.setItem('dont-wake-wael.1', s), A.save);
await p.goto(`http://127.0.0.1:${port}/play/?${q}${A.title ? '&title' : ''}`, { waitUntil: 'load' }); const t0 = Date.now(), log = []; let last = '';
try { await p.waitForFunction('window.ready', null, { timeout: 30000 }); } catch { errs.push('the game did not start'); }
if (!A.stats) await p.addStyleTag({ content: '#stats{display:none}' });
if (A.do) await p.evaluate((s) => (0, eval)(`(async()=>{${s}})()`), A.do).catch((e) => errs.push('do: ' + e.message));
const start = Date.now(), shots = [], snap = async () => shots.push((await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
const peek = async () => { const s = await p.evaluate(() => { const g = window.game; return g ? `${g.id}.${g.story?.beat}` : '-'; }).catch(() => '?'); if (s !== last) { last = s; log.push(`${((Date.now() - start) / 1000).toFixed(1)}s ${s}`); } };
const until = async (ms) => { while (Date.now() - start < ms) { await peek(); await p.waitForTimeout(Math.min(150, Math.max(10, ms - (Date.now() - start)))); } };
for (const s of (A.at ?? '3').split(',')) { if (s === 'end') { const m = Number(A.max ?? 55) * 1000; while (Date.now() - start < m && !(await p.evaluate(() => !!document.querySelector('.result, [data-dialog=result]')))) { await peek(); await p.waitForTimeout(150); } await p.waitForTimeout(500); } else await until(Number(s) * 1000); await snap(); }
const st = await p.evaluate(() => { const g = window.game; return g ? { gpu: g.gfx.name ?? '', ms: +g.gfx.ms.toFixed(1), gpuMs: +g.gfx.gpu.toFixed(1), tris: g.gfx.tris, calls: g.gfx.calls, q: +g.gfx.q.toFixed(2), done: JSON.parse(localStorage.getItem('dont-wake-wael.1') ?? '{}').done } : null; }).catch(() => null);
const n = shots.length, cols = Number(A.cols ?? (phone ? Math.min(n, 5) : Math.min(n, n > 4 ? 3 : 2))), cw = Math.min(W, Math.floor(1680 / cols)), sheet = await (await b.newContext({ viewport: { width: cw * cols, height: Math.ceil((n / cols)) * Math.round((cw * H) / W) } })).newPage();
await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;background:#222">${shots.map((s) => `<img style="width:${cw}px;display:block" src="data:image/jpeg;base64,${s}">`).join('')}`); await sheet.waitForTimeout(200); await sheet.screenshot({ path: out });
console.log(`loaded in ${((start - t0) / 1000).toFixed(1)}s`, JSON.stringify(st)); console.log(log.join('\n')); console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'no errors'); console.log('sheet: ' + out); await b.close();
