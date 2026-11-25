import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// в режиме разработки запросы /api идут на backend
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
  test: { environment: 'node' },
})
