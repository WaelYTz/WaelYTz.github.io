import {session} from './session.mjs';
// Makes the two files that are printed from the built site: the CV as a PDF and the picture for shared links.
//   npm run build && npm run assets && npm run build      (the second build shows the PDF buttons)
import { chromium } from 'playwright-core';
import { chromiumOptions } from './browser-options.mjs';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const SITE = process.env.SITE ?? 'http://localhost:4173';
mkdirSync('public/cv', { recursive: true });

// a preview that is already running on the port is used as it is
const server = await fetch(SITE).then(() => null, () => preview({ logLevel: 'error' }));
const browser = session.browser ?? await chromium.launch(chromiumOptions({ headless: true }));
try {
  const cv = await browser.newPage();
  await cv.goto(`${SITE}/resume/`, { waitUntil: 'networkidle' });
  await cv.evaluate(() => document.fonts.ready.then(() => undefined));
  await cv.pdf({ path: 'public/cv/Zitouni-Ouail-Imad-Eddine-CV.pdf', preferCSSPageSize: true, printBackground: true, tagged: true });

  // the first screen itself, without the buttons
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await og.goto(SITE, { waitUntil: 'networkidle' });
  await og.addStyleTag({ content: `
    .bar, .wins, .go, .me, .who, .internship, .pocket-wins, .skip { display: none !important; }
    .first, .hero { min-height: 630px !important; }
    .hero { align-items: center !important; }
    .intro { padding: 0 0 0 60px !important; max-width: none !important; }
    h1 { font-size: 84px !important; } .or { font-size: 38px !important; top: -.3em !important; } .stage { right: -36px !important; }
    .open span { display: block; }
    .open span + span::before { content: none; }
    .does { font-size: 33px !important; max-width: 14em !important; } .open { font-size: 28px !important; max-width: 17em !important; }` });
  await og.evaluate(() => document.fonts.ready.then(() => undefined));
  await og.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 90 });
  await cv.close(); await og.close();
} finally {
  if (!session.browser) await browser.close();
  if (server) await new Promise((r) => server.httpServer.close(r));
}
