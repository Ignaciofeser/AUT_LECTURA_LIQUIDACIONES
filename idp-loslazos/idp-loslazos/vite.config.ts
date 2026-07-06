import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/webhook-test': {
        target: 'http://localhost:5679',
        changeOrigin: true,
        secure: false,
      },
      '/webhook': {
        target: 'http://localhost:5679',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
