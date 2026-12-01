import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxy = { '/api': 'http://localhost:5000' }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envPrefix: 'REACT_APP_',
  server: { port: 5173, proxy: apiProxy },
  preview: { proxy: apiProxy },
})
