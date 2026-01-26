import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

declare const process: { env: Record<string, string | undefined> }

export default defineConfig(() => ({
  plugins: [react()],
  // Root base for custom domain. Set VITE_BASE_URL=/WizQuiz/ in CI to keep github.io/WizQuiz/ working.
  base: process.env.VITE_BASE_URL || '/',
  build: { outDir: 'dist' },
}))
