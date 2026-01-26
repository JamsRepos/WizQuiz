import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

/** Copy index.html to 404.html so GitHub Pages serves the SPA for client routes. */
function copyIndexTo404() {
  return {
    name: 'copy-index-to-404',
    closeBundle() {
      const outDir = join(process.cwd(), 'dist')
      const index = join(outDir, 'index.html')
      const notFound = join(outDir, '404.html')
      if (existsSync(index)) {
        copyFileSync(index, notFound)
      }
    },
  }
}

export default defineConfig(() => ({
  plugins: [react(), copyIndexTo404()],
  // Root base for custom domain. Set VITE_BASE_URL=/WizQuiz/ in CI to keep github.io/WizQuiz/ working.
  base: process.env.VITE_BASE_URL || '/',
  build: { outDir: 'dist' },
}))
