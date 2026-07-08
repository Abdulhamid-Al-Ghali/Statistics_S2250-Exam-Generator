# S2250 Statistics Practice

A complete study app for **S2250 — Probability and Statistics** (Lebanese University, Faculty of Sciences).

Generate exam-style MCQs, practice TD-style problems, and revise every chapter — with step-by-step solutions, "why each wrong answer is wrong" notes, mistake-prevention tips, a full Φ(z) table, a mini normal calculator, revision sheets, score history, streaks and dark mode.

## Features

- **Question Generator** — pick chapters, number of questions (5/10/15/20/custom), difficulty (easy/medium/hard/mixed), mode (practice/exam), solution display and question style (TD / past exam / mixed).
- **Practice Mode** — one question at a time, hints, show formula, mark for review, retry similar, copy question, open tables.
- **Exam Mode** — past-exam format (20 MCQs, A–D), countdown timer, answer table/palette, reset and finish, then a full review with score, percentage, grade feedback, weak-chapter analysis and detailed explanations.
- **Formula & Tables** — Φ(z) table (0.00–3.09), z-lookup, mini normal calculator, continuity-correction reminder and distribution formula table. Also available as a pop-up during practice/exam (never reveals answers).
- **Revision Sheet** — printable per-chapter summaries with formulas, traps and exam tips.
- **43 hand-written seed questions** based on the course TDs and the past final exam, plus **randomized templates** that generate unlimited mathematically-correct variants.
- Progress saved locally in your browser (no backend needed).

## Run locally

Just open `index.html` in any browser — no build step, no dependencies.

## Deploy free on GitHub Pages

1. Create a new repository on GitHub (e.g. `s2250-practice`).
2. Upload **all files in this folder** (`index.html`, `css/`, `js/`, `README.md`) to the repository root. Keep the folder structure.
3. In the repository go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source: Deploy from a branch**, choose branch **main** and folder **/(root)**, then **Save**.
5. Wait ~1 minute. Your site will be live at `https://<your-username>.github.io/s2250-practice/`.

To update the site later, just edit/replace the files in the repository — GitHub Pages redeploys automatically.

## Structure

```
index.html      — app shell (navbar, modal, footer)
css/styles.css  — design system, light/dark themes, print styles
js/util.js      — math helpers (Φ(z), combinatorics, formatting)
js/questions.js — seed question bank + random question templates
js/app.js       — pages, practice/exam engines, review, tables, storage
```

Made by Abdulhamid AlGhali — S2250 Revision Site.
