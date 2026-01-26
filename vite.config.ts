import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE_ORIGIN = process.env.VITE_SITE_ORIGIN || 'https://wizquiz.link'
const BASE_PATH = (process.env.VITE_BASE_URL || '/').replace(/\/$/, '') || ''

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

const QUIZ_LEVELS = ['short', 'full'] as const

/** Generate one index.html per quiz result + level for Discord/social embeds (og/twitter meta). */
function generateResultEmbedPages() {
  return {
    name: 'generate-result-embed-pages',
    closeBundle() {
      const outDir = join(process.cwd(), 'dist')
      const indexPath = join(outDir, 'index.html')
      const quizzesDir = join(process.cwd(), 'src', 'data', 'quizzes')
      if (!existsSync(indexPath) || !existsSync(quizzesDir)) return

      const indexHtml = readFileSync(indexPath, 'utf-8')
      const jsonFiles = readdirSync(quizzesDir).filter((f) => f.endsWith('.json'))

      for (const file of jsonFiles) {
        const raw = readFileSync(join(quizzesDir, file), 'utf-8')
        let quiz: {
          id: string
          title: string
          description?: string
          results: Record<string, { name: string }>
        }
        try {
          quiz = JSON.parse(raw)
        } catch {
          continue
        }
        const { id: quizId, title: quizTitle, results } = quiz
        if (!quizId || !quizTitle || !results || typeof results !== 'object') continue

        // Quiz index page (level choice / questionnaire) – for crawlers opening /quiz/:id or /quiz/:id?level=short
        const quizOgTitle = `${quizTitle} Quiz | WizQuiz`
        const quizOgDescription =
          typeof quiz.description === 'string' && quiz.description
            ? quiz.description
            : `Take the ${quizTitle} quiz at WizQuiz.`
        const quizPathSegment = `${BASE_PATH}/quiz/${quizId}`.replace(/^\/+/, '/')
        const quizCanonicalUrl = `${SITE_ORIGIN}${quizPathSegment}`
        const quizMeta = [
          '    <!-- Quiz page embed meta -->',
          `    <meta property="og:title" content="${escapeAttr(quizOgTitle)}" />`,
          `    <meta property="og:description" content="${escapeAttr(quizOgDescription)}" />`,
          `    <meta property="og:url" content="${escapeAttr(quizCanonicalUrl)}" />`,
          '    <meta property="og:type" content="website" />',
          '    <meta name="twitter:card" content="summary" />',
          `    <meta name="twitter:title" content="${escapeAttr(quizOgTitle)}" />`,
          `    <meta name="twitter:description" content="${escapeAttr(quizOgDescription)}" />`,
        ].join('\n')
        let quizIndexHtml = indexHtml.replace(
          /<title>[^<]*<\/title>/,
          `<title>${escapeHtml(quizOgTitle)}</title>`
        )
        quizIndexHtml = quizIndexHtml.replace(/\n\s*<meta name="description" content="[^"]*" \/>/g, '')
        quizIndexHtml = quizIndexHtml.replace(/\n\s*<meta (property="og:[^>]+|name="twitter:[^>]+) \/>/g, '')
        quizIndexHtml = quizIndexHtml
          .replace(/[\r\n]\s*<!-- Open Graph -->\s*/g, '\n')
          .replace(/[\r\n]\s*<!-- Twitter Card -->\s*/g, '\n')
        quizIndexHtml = quizIndexHtml.replace('</head>', `${quizMeta}\n  </head>`)
        const quizIndexDir = join(outDir, 'quiz', quizId)
        mkdirSync(quizIndexDir, { recursive: true })
        writeFileSync(join(quizIndexDir, 'index.html'), quizIndexHtml)

        for (const [resultKey, result] of Object.entries(results)) {
          if (!result?.name) continue
          const resultName = result.name

          // Fallback embed at old path (no level) for backward compatibility
          const legacyOgTitle = `I just completed the ${quizTitle} quiz! | WizQuiz`
          const legacyOgDescription = `I got ${resultName} in the ${quizTitle} quiz. What about you? Take the quiz at WizQuiz.`
          const legacyPathSegment = `${BASE_PATH}/quiz/${quizId}/result/${resultKey}`.replace(/^\/+/, '/')
          const legacyCanonicalUrl = `${SITE_ORIGIN}${legacyPathSegment}`
          const legacyMeta = [
            '    <!-- Result embed meta (legacy, no level) -->',
            `    <meta property="og:title" content="${escapeAttr(legacyOgTitle)}" />`,
            `    <meta property="og:description" content="${escapeAttr(legacyOgDescription)}" />`,
            `    <meta property="og:url" content="${escapeAttr(legacyCanonicalUrl)}" />`,
            '    <meta property="og:type" content="website" />',
            '    <meta name="twitter:card" content="summary" />',
            `    <meta name="twitter:title" content="${escapeAttr(legacyOgTitle)}" />`,
            `    <meta name="twitter:description" content="${escapeAttr(legacyOgDescription)}" />`,
          ].join('\n')
          let legacyHtml = indexHtml.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(legacyOgTitle)}</title>`)
          legacyHtml = legacyHtml.replace(/\n\s*<meta name="description" content="[^"]*" \/>/g, '')
          legacyHtml = legacyHtml.replace(/\n\s*<meta (property="og:[^>]+|name="twitter:[^>]+) \/>/g, '')
          legacyHtml = legacyHtml
            .replace(/[\r\n]\s*<!-- Open Graph -->\s*/g, '\n')
            .replace(/[\r\n]\s*<!-- Twitter Card -->\s*/g, '\n')
          legacyHtml = legacyHtml.replace('</head>', `${legacyMeta}\n  </head>`)
          const legacyDir = join(outDir, 'quiz', quizId, 'result', resultKey)
          mkdirSync(legacyDir, { recursive: true })
          writeFileSync(join(legacyDir, 'index.html'), legacyHtml)

          for (const level of QUIZ_LEVELS) {
            const ogTitle = `I just completed the ${level} ${quizTitle} quiz! | WizQuiz`
            const ogDescription = `I got ${resultName} in the ${level} ${quizTitle} quiz. What about you? Take the quiz at WizQuiz.`
            const pathSegment = `${BASE_PATH}/quiz/${quizId}/result/${resultKey}/${level}`.replace(/^\/+/, '/')
            const canonicalUrl = `${SITE_ORIGIN}${pathSegment}`

            const resultMeta = [
              '    <!-- Result embed meta -->',
              `    <meta property="og:title" content="${escapeAttr(ogTitle)}" />`,
              `    <meta property="og:description" content="${escapeAttr(ogDescription)}" />`,
              `    <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
              '    <meta property="og:type" content="website" />',
              '    <meta name="twitter:card" content="summary" />',
              `    <meta name="twitter:title" content="${escapeAttr(ogTitle)}" />`,
              `    <meta name="twitter:description" content="${escapeAttr(ogDescription)}" />`,
            ].join('\n')

            let resultHtml = indexHtml.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(ogTitle)}</title>`)
            resultHtml = resultHtml.replace(/\n\s*<meta name="description" content="[^"]*" \/>/g, '')
            resultHtml = resultHtml.replace(/\n\s*<meta (property="og:[^>]+|name="twitter:[^>]+) \/>/g, '')
            resultHtml = resultHtml
              .replace(/[\r\n]\s*<!-- Open Graph -->\s*/g, '\n')
              .replace(/[\r\n]\s*<!-- Twitter Card -->\s*/g, '\n')
            resultHtml = resultHtml.replace('</head>', `${resultMeta}\n  </head>`)

            const resultDir = join(outDir, 'quiz', quizId, 'result', resultKey, level)
            mkdirSync(resultDir, { recursive: true })
            writeFileSync(join(resultDir, 'index.html'), resultHtml)
          }
        }
      }
    },
  }
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export default defineConfig(() => ({
  plugins: [react(), copyIndexTo404(), generateResultEmbedPages()],
  // Root base for custom domain. Set VITE_BASE_URL=/WizQuiz/ in CI to keep github.io/WizQuiz/ working.
  base: process.env.VITE_BASE_URL || '/',
  build: { outDir: 'dist' },
}))
