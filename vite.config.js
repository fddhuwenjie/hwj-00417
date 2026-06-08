import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 3417,
    host: true,
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
