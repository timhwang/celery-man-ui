import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/celery-man-ui/',
  plugins: [react()],
  build: { outDir: 'site', rollupOptions: { input: ['index.html', 'cinco/index.html'] } },
})
