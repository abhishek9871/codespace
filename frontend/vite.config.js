import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Use VITE_BASE env var to set the base path (useful for GitHub Pages project pages)
const basePath = process.env.VITE_BASE || '/'

export default defineConfig({
  base: basePath,
  plugins: [react()]
})
