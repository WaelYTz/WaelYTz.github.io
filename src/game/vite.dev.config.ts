// Only for working on the game by itself: GAME_PORT=5175 npx vite -c src/game/vite.dev.config.ts  ->  http://127.0.0.1:5175/play/
// The real site is built by the vite.config.ts in the root, which needs play/index.html as one of its pages.
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..'), port = Number(process.env.GAME_PORT ?? 5175);

export default defineConfig({
  root,
  base: '/',
  cacheDir: resolve(root, `node_modules/.vite-game-${port}`), // one for each port, so several people can work at the same time
  publicDir: false,
  server: { host: '127.0.0.1', port, strictPort: true },
  preview: { host: '127.0.0.1', port: port + 1, strictPort: true },
  optimizeDeps: { entries: ['play/index.html'] },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    outDir: process.env.GAME_OUT ?? resolve(root, 'node_modules/.game-dist'),
    emptyOutDir: true,
    rollupOptions: { input: { play: resolve(root, 'play/index.html') } },
  },
});
