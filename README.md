# WizQuiz

A modern Harry Potter quiz site. Take personality quizzes to discover your Hogwarts house, your Patronus, your wand and more.

Each quiz offers a **Quick** path (first half of the questions) or a **Full** path (all questions). Results can be shared via a link; some quizzes show an optional score breakdown.

## Features

- **Multiple quizzes** — Personality quizzes (e.g. Sorting Hat, Patronus, Wand); new ones are easy to add via JSON
- **Quick or Full** — Choose shorter or full question set per quiz
- **Share results** — Copy or native share a link that opens your result (and optionally your answers)
- **Score breakdown** — Optional percentage breakdown per result (e.g. 40% Gryffindor, 30% Slytherin) where enabled
- **JSON-driven** — Add or edit quizzes and questions via JSON; no code required for content (see [Contributing](docs/CONTRIBUTING.md))

## Tech stack

- **React 19** + **TypeScript**
- **Vite 7** — dev server and build
- **React Router 7** — `/` (home), `/quiz/:quizId`
- **Tailwind CSS** — styling
- **Framer Motion** — transitions and animations

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) (or the URL Vite prints).

## Build

```bash
npm run build
```

Output is in `dist/`. To preview the production build:

```bash
npm run preview
```

## Deploy to GitHub Pages

1. In the repo **Settings → Pages**, set source to **GitHub Actions**.
2. Push to `main`; the workflow will build and deploy.

The site will be available at `https://<username>.github.io/WizQuiz/` (the build uses the appropriate base path for this).

## Project structure

- `src/data/quizzes/` — Quiz JSON files (auto-discovered; add a new `.json` to add a quiz)
- `src/data/` — Quiz engine, types, question selection and scoring
- `src/components/` — UI, quiz flow, layout, immersive (e.g. particle background)
- `src/pages/` — Home and Quiz page
- `src/hooks/` — Quiz state (e.g. `useQuiz`)
- `src/utils/` — Share URL builder, haptics
- `docs/` — Contributing guide and quiz/question templates

## Adding questions or new quizzes

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for how to edit questions, add new quizzes (using the JSON template), and optional score breakdown.
