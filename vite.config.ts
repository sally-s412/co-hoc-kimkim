import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
  preview: { proxy: { '/api': 'http://localhost:8787' } },
  build: { chunkSizeWarningLimit: 900, target: ['es2019', 'safari14', 'chrome87'], cssTarget: ['safari14'] },
})
