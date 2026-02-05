import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    watch: {
      // Obrigatório no Docker: volume montado não dispara inotify; polling detecta mudanças
      usePolling: true,
      interval: 500,
    },
    hmr: {
      // Usa o mesmo host da página (funciona com localhost ou IP na rede)
      clientPort: 5173,
    },
  },
})
