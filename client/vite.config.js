import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration.
// The proxy forwards every request starting with /api to the Express server,
// so the React code can simply call fetch('/api/...') without CORS problems.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
