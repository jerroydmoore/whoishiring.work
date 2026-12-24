import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Emit an HTML file for every route, so that any static file server can answer
// /jobPostings/?month=... directly, without a rewrite rule. Unknown paths get
// 404.html, which renders the "Not Found" page.
const emitRouteHtml = () => ({
  name: 'emit-route-html',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const fileName of ['jobPostings/index.html', '404.html']) {
      this.emitFile({ type: 'asset', fileName, source: bundle['index.html'].source });
    }
  },
});

export default defineConfig({
  plugins: [react(), emitRouteHtml()],
  server: { port: 8000, strictPort: true },
  preview: { port: 8000, strictPort: true },
});
