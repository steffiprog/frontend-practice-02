import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['macbook-air-stefanie.tail95b1c6.ts.net'],
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
    // После настройки Tailscale добавим сюда точный домен *.ts.net.
    // Не используйте allowedHosts: true.
  },
});
