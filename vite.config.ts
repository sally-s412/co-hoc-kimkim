import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900, target: ['es2019', 'safari14', 'chrome87'], cssTarget: ['safari14'] },
})
