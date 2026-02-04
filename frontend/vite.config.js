import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    watch: {
      // Necessário no Docker: alterações no volume são detectadas por polling
      usePolling: true,
    },
    hmr: {
      // HMR no Docker: o browser conecta em localhost:5173 (porta mapeada)
      host: 'localhost',
      port: 5173,
      clientPort: 5173,
    },
  },
})
