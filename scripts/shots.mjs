import {session} from './session.mjs';
// Looks at the built site the way visitors do: pictures of every page at five screen sizes, plus a check for
// sideways scrolling, text that overlaps, small tap targets, broken pictures and console errors.
//   npm run build && npm run shots            pictures go to shots/
import { chromium } from 'playwright-core';
import { chromiumOptions } from './browser-options.mjs';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const SIZES = [[1920, 1080], [1366, 768], [768, 1024], [390, 844], [360, 740]];
const SITE = process.env.SITE ?? 'http://localhost:4173';
const PAGES = { home: '/', cv: '/resume/', lost: '/404.html' };
const out = process.env.SHOTS_OUT ?? 'shots';
mkdirSync(out, { recursive: true });

function inspect() {
  const W = document.documentElement.clientWidth, wide = document.documentElement.scrollWidth - W;
  const seen = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && !e.closest('.sr,.skip,thead') && (!e.closest('details:not([open])') || e.closest('summary')); };
  const texts = [...document.querySelectorAll('h1,h2,h3,p,li,dt,dd,th,td,a,button,figcaption,summary,output,label')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const boxes = texts.map((e) => { const g = document.createRange(); g.selectNodeContents(e); return { e, r: [...g.getClientRects()].filter((q) => q.width > 2) }; });
  const clash = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j];
    if (A.e.contains(B.e) || B.e.contains(A.e) || A.e.closest('.bar') || B.e.closest('.bar')) continue;
    if (A.r.some((a) => B.r.some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .34 * Math.min(a.height, b.height))))
      clash.push(`${A.e.textContent.trim().slice(0, 30)} / ${B.e.textContent.trim().slice(0, 30)}`);
  }
  const cut = texts.filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > W + 1; }).map((e) => e.textContent.trim().slice(0, 40));
  const small = [...document.querySelectorAll('a,button,summary,input[type=range]')].filter((e) => seen(e) && getComputedStyle(e).display !== 'inline' && (e.getBoundingClientRect().height < 43.5)).map((e) => e.textContent.trim());
  const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src);
  return { wide, clash, cut, small, broken, height: document.documentElement.scrollHeight };
}

const server = await fetch(SITE).then(() => null, () => preview({ logLevel: 'error' })); // or the one that already runs
const browser = session.browser ?? await chromium.launch(chromiumOptions({ headless: true }));
let bad = 0;
await Promise.all(SIZES.map(async ([w, h]) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.25, isMobile: w < 500, hasTouch: w < 500, reducedMotion: 'reduce' });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  for (const [name, url] of Object.entries(PAGES)) {
    await page.goto(SITE + url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${out}/${name}-${w}-first.png` });
    for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight); y += h) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(80);
    const r = await page.evaluate(inspect);
    if (name==='home') {
      await page.locator('details.evidence').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
      const expanded=await page.evaluate(inspect);
      for (const key of ['clash','cut','small','broken']) r[key]=[...new Set([...r[key],...expanded[key]])];
      r.wide=Math.max(r.wide,expanded.wide);
      await page.locator('details.evidence').evaluateAll(nodes=>nodes.forEach(n=>n.open=false));
    }
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
    const wrong = Object.entries({ 'scrolls sideways by': r.wide > 0 ? [r.wide + 'px'] : [], 'text overlaps': r.clash, 'text cut off': r.cut, 'small targets': r.small, 'broken pictures': r.broken, errors: errors.splice(0) }).filter(([, v]) => v.length);
    bad += wrong.length;
    console.log(`${name} ${w}x${h}: ${r.height}px tall, ${wrong.length ? wrong.map(([k, v]) => `${k}: ${v.slice(0, 6).join(' | ')}`).join('; ') : 'fine'}`);
  }
  await page.close();
}));
if (!session.browser) await browser.close();
if (server) await new Promise((r) => server.httpServer.close(r));
if (bad) process.exitCode=1;
