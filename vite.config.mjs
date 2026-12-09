import { defineConfig } from 'vite';
import { createApi } from './server/api.mjs';

function attach({ middlewares, httpServer }) {
  const api = createApi();
  middlewares.use(api.middleware);
  httpServer?.once('close', () => { void api.dispose(); });
}

export default defineConfig({
  plugins: [{ name: 'launchiq-local-backend', configureServer: attach, configurePreviewServer: attach }],
});
