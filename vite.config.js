import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3006,
    host: true
  },
  define: {
    'process.env.VITE_MAP_STYLE': JSON.stringify(process.env.VITE_MAP_STYLE || 'https://demotiles.maplibre.org/style.json')
  }
});