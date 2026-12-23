import { defineConfig, type Plugin } from 'vite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDF, jsonLd, llmsTxt, profileJson, renderHome, sitemap, type Site } from './src/site/render';
import { renderCv } from './src/resume/render';

const at = (p: string) => resolve(__dirname, p);
const PLAY = at('play/index.html');

// Parts of the page that only show once the thing they point to is there.
// SITE_GAME=0 or 1 overrides the first one, to see the page with and without the game.
const site: Site = {
  game: process.env.SITE_GAME ? process.env.SITE_GAME === '1' : existsSync(PLAY),
  wael: existsSync(at('public/art/wael.webp')),
  pdf: existsSync(at(`public${PDF}`)),
};

const FILES: Record<string, () => string> = {
  'llms.txt': () => llmsTxt(site),
  'profile.json': profileJson,
  'sitemap.xml': () => sitemap(site),
};

/** Writes the pages and the files for machines from src/content/*. */
function contentPages(): Plugin {
  return {
    name: 'content-pages',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace('<!--HOME-->', () => renderHome(site))
          .replace('<!--CV-->', () => renderCv(site))
          .replace('<!--JSONLD-->', () => jsonLd()),
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(FILES)) this.emitFile({ type: 'asset', fileName, source: source() });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = FILES[(req.url ?? '').slice(1)];
        if (f) res.end(f());
        else next();
      });
    },
  };
}

export default defineConfig({
  base: '/',
  appType: 'mpa',
  plugins: [contentPages()],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        main: at('index.html'),
        resume: at('resume/index.html'),
        notfound: at('404.html'),
        // the game is its own page: the first page never loads any of it
        ...(existsSync(PLAY) ? { play: PLAY } : {}),
      },
    },
  },
});
