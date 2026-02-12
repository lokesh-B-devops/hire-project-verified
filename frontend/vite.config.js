import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://localhost:8000',
      '/employer': 'http://localhost:8000',
      '/job': 'http://localhost:8000',
      '/interview': 'http://localhost:8000',
      '/resume': 'http://localhost:8000',
      '/scanner': 'http://localhost:8000',
    }
  }
})
