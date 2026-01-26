# Contributing to WizQuiz

Thank you for your interest in contributing! This guide will help you add or edit quiz questions.

## Adding or Editing Questions

Questions are stored in JSON files. No code changes are needed.

### 1. Find the quiz file

- Sorting Hat: `src/data/quizzes/sorting-hat.json`

### 2. Edit the `questions` array

Each question has:

- **id**: Unique identifier (e.g. `q1`, `q2`). Use the next number in sequence.
- **text**: The question text.
- **answers**: Array of answer options. Each answer has:
  - **text**: The answer text.
  - **points**: Object mapping result keys to points (e.g. `{ "gryffindor": 2, "ravenclaw": 1 }`).

### 3. Question order

- The **first 10 questions** are used for the "Quick Quiz".
- Put the most important or representative questions first.
- Add more questions for the "Full Quiz"; they will be included automatically.

### 4. Point system

- Use values between 1 and 3. Higher = stronger alignment to that result.
- You can award points to multiple results per answer (e.g. 2 to Gryffindor, 1 to Hufflepuff).

### Example question

```json
{
  "id": "q1",
  "text": "What do you value most?",
  "answers": [
    { "text": "Bravery", "points": { "gryffindor": 3 } },
    { "text": "Loyalty", "points": { "hufflepuff": 3 } },
    { "text": "Wisdom", "points": { "ravenclaw": 3 } },
    { "text": "Ambition", "points": { "slytherin": 3 } }
  ]
}
```

### 5. Test locally

- Run `npm run dev` and take the quiz to confirm everything works.

### 6. Submit a pull request

- Fork the repo, make your changes, and open a PR. We’ll review and merge.

## Optional: score breakdown on results

You can show a "score breakdown" on the results page (percent of points per result, e.g. 40% Gryffindor, 30% Slytherin). Add **`showScoreBreakdown`: true** to your quiz JSON. If omitted or false, the breakdown is not shown.

## Adding a new quiz

1. Copy `docs/quiz-template.json` to `src/data/quizzes/your-quiz-id.json`.
2. Fill in `id`, `title`, `description`, `icon`, `questions`, and `results`. Optionally set `showScoreBreakdown` to `true` (see above).
3. Register the quiz in `src/data/quizzes/index.ts`:

   ```ts
   'your-quiz-id': () => import('./your-quiz-id.json'),
   ```

4. The new quiz will appear on the home page automatically.

Thanks for contributing!
