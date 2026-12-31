# Learn Blood

A self-contained, 12-lesson course site teaching the [Blood](https://blood-lang.org/) programming
language, built with Bun, Vite, React 18, and Tailwind CSS, styled after `blood-lang.org`.

> **Pre-alpha notice:** Blood is in early pre-alpha with no backward compatibility before 1.0.
> Cryptography and TLS in Blood are unaudited. Do not use Blood in production. Follow official
> releases at [blood-lang.org](https://blood-lang.org/) and
> [github.com/anomalyco/blood](https://github.com/anomalyco/blood).

## Running locally

```sh
bun install
bun run dev      # starts Vite dev server on http://localhost:5181
bun run build    # emits a single self-contained dist/index.html
bun run preview  # previews the built dist/index.html
bun test         # runs content-shape and render smoke tests
```

## Where content lives

- `src/data/lessons.js`: all 12 lessons (`hero`, `sections`, `quiz`, `checklist`, and source citations).
- `src/data/cheatsheet.js`: filterable syntax table derived from the 12 lessons.
- `src/data/rules.js`: "What is different from Rust" comparisons and overview bullets.
- `src/components/`: page views (`Overview`, `Rules`, `Lessons`, `LessonCard`, `LearningLoop`, `Diagram`, `Cheatsheet`, `SearchPalette`, `Sidebar`, `MobileNav`, `CodeBlock`, `Quiz`, `Footer`).
- `src/data/learning.js` and `src/data/diagrams.js`: per-lesson mystery, inline checks, exercise prompts, and Mermaid diagrams, derived only from the sourced lesson content.
- `tests/`: Bun unit and smoke tests (`content.test.js`, `smoke.test.jsx`, `learningLoop.test.js`, `quizShuffle.test.js`, `diagrams.test.js`).

## No in-browser compiler

There is no in-browser Blood compiler. Reference code blocks are read-only with a Copy button so
you can paste snippets into a local Blood project (`blood new hello && cd hello && blood test`).
The Exercise step embeds an editor prefilled with the sourced sample so you can start coding in
place, with the self-check criteria and reference beside it. Tab indents in that editor and
Escape leaves it; Reset asks first and offers undo. There is deliberately no Run button:
checking is a self-check only, so you copy your code out, run it locally, and tick criteria
honestly.

Each lesson is one focused page: Mystery, Usage first, one Concept per step, Exercise, Rules,
Check, and My model. Missed questions and saved models return for spaced review after 1, 3, 7, 14,
and 30 days, and the Overview shows due review as your next two minutes.
