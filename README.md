# WizQuiz

A modern Harry Potter quiz site. Take the Sorting Hat quiz (and more in the future) to discover your Hogwarts house.

## Features

- **Sorting Hat Quiz** with 15 questions
- **Quick Quiz** (first 10 questions) or **Full Quiz** (all questions)
- Mobile-friendly, dark theme, subtle animations
- Easy to add or edit questions via JSON (see [Contributing](docs/CONTRIBUTING.md))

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

Output is in `dist/`.

## Deploy to GitHub Pages

1. In the repo **Settings → Pages**, set source to **GitHub Actions**.
2. Push to `main`; the workflow will build and deploy.

The site will be available at `https://<username>.github.io/WizQuiz/`.

## Project structure

- `src/data/quizzes/` — Quiz JSON files and registry
- `src/components/` — UI, quiz, layout, and immersive components
- `src/pages/` — Home and Quiz page
- `docs/` — Contributing guide and templates

## Adding questions

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for how to edit questions and add new quizzes.

## License

MIT.
