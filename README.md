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
- `src/components/`: page views (`Overview`, `Rules`, `Lessons`, `LessonCard`, `Cheatsheet`, `SearchPalette`, `Sidebar`, `MobileNav`, `CodeBlock`, `Quiz`, `Footer`).
- `tests/`: Bun unit and smoke tests (`content.test.js`, `smoke.test.jsx`).

## No in-browser compiler

There is no in-browser Blood compiler. All code blocks are read-only with a Copy button so you can
paste snippets into a local Blood project (`blood new hello && cd hello && blood test`).
