import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const localWorker = 'http://127.0.0.1:8787';
/** One version for all pictures and sounds: they keep their names, so the URL has
 * to change before a phone can be told to hold on to them (public/_headers). */
function escapeFiles() {
  const hash = createHash('sha256');
  for (const kind of ['art', 'audio']) for (const file of readdirSync(`public/escape/${kind}`).sort())
    hash.update(file).update(readFileSync(`public/escape/${kind}/${file}`));
  return hash.digest('hex').slice(0, 10);
}
export default defineConfig({
  define: { 'import.meta.env.VITE_ESCAPE_FILES': JSON.stringify(escapeFiles()) },
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: localWorker,
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', (upstream, request) => {
            // Vite is the development page's origin. Rewrite only verified
            // same-origin requests for the separate local Worker process.
            // Cross-site or missing origins remain rejected by the Worker.
            if (request.headers.origin === `http://${request.headers.host}`) {
              upstream.setHeader('Origin', localWorker);
            }
          });
        },
      },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
});
