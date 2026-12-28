import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Supports root deployments (Vercel/Netlify: '/') and GitHub Pages subpaths
// (set via VITE_BASE=/fzsneakerzone/ during the GitHub Pages workflow build).
const base = process.env.VITE_BASE || '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
})
