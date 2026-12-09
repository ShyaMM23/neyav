import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleMedia } from './server/mediaProxy.js';

// Dev + preview: serve /api/media/<key> exactly like the production function does,
// reading MEDIA_MAP from .env.local (server-side only — it is NOT prefixed VITE_, so never bundled).
const mediaProxy = (mode) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const mw = (req, res, next) => {
    const m = /^\/api\/media\/([^/?#]+)/.exec(req.url || '');
    if (!m) return next();
    handleMedia(req, res, decodeURIComponent(m[1]), env);
  };
  return {
    name: 'neya-private-media',
    configureServer(s) { s.middlewares.use(mw); },
    configurePreviewServer(s) { s.middlewares.use(mw); },
  };
};

export default defineConfig(({ mode }) => ({
  plugins: [react(), mediaProxy(mode)],
  build: { sourcemap: false },
  base: '/neyav/',
}));
