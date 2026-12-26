import { createApi } from '../backend/src/routes/api.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function mountApi(server) {
  server.middlewares.use('/api', createApi())
}

export default defineConfig({
  server: { fs: { allow: ['.', '../node_modules', '../datasets/demo.csv'] } },
  plugins: [react(), tailwindcss(), {
    name: 'cipherpulse-api',
    configureServer: mountApi,
    configurePreviewServer: mountApi,
  }],
})