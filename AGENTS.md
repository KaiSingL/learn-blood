# AGENTS.md - learn-blood

Working guide for maintaining and extending the Learn Blood course site.

## Repository map

- `index.html`: document head, favicon, Google Fonts (`Anton` + `IBM Plex Mono`), root mount.
- `vite.config.js`: Vite + React + `vite-plugin-singlefile` (outputs one `dist/index.html`, dev port `5181`).
- `tailwind.config.js` & `src/index.css`: `blood-lang.org` dark palette (`#0a0a0a` ground, `#dc1f3a` red, `#fff3ec` ink, `#ff93ae` pink, `#ffe6a3` yellow, `#c5b0ce` purple, `#2a1626` / `#4c1f2e` panels, low-alpha `#e6e6e6` hairlines) and Blood syntax token classes (`.tk-*`).
- `src/App.jsx`: top-level shell, hash routing, keyboard shortcuts (`Cmd/Ctrl+K`, `/`), progress state.
- `src/data/lessons.js`: the 12 lessons (`id`, `title`, `tagline`, `source`, `hero`, `sections`, `quiz`, `checklist`).
- `src/data/cheatsheet.js`: syntax reference rows linked back to lessons.
- `src/data/rules.js`: "What is different from Rust" items and overview summary bullets.
- `src/data/nav.js`: sidebar and mobile navigation groups.
- `src/data/learning.js`: one mystery, four inline checks, and one exercise prompt per lesson, derived only from facts already taught in `lessons.js`. Never invent Blood syntax or APIs here.
- `src/data/diagrams.js`: one Mermaid flowchart per lesson, rendered by Pele from CDN with source fallback.
- `src/lib/`:
  - `router.js`: hash router (`#/` , `#/rules`, `#/lessons`, `#/lesson/:id`, `#/cheatsheet`).
  - `progress.js` & `useProgress.js`: localStorage lesson completion state.
  - `quizStorage.js`: localStorage persistence for quiz answers. Picks live under a `-shuffled-v1` id because choices are deterministically shuffled (`quizShuffle.js`); pre-shuffle indices must never be reused.
  - `learningLoop.js`: My model storage plus spaced review queue (1, 3, 7, 14, 30 days) for missed questions and saved models.
  - `stepStorage.js`: per-lesson focused-step position, exercise self-check ticks, and the embedded exercise code draft (starts from the sourced hero sample, persists per lesson, never compiled or graded here).
  - `editorKeys.js`: exercise editor Tab indent and Shift+Tab outdent that preserve selections; Escape leaves the editor.
  - `scrollbars.js`: reveals scrollbars only during active scrolling (scroll, wheel, touch, keyboard) via `.is-scrolling`; CSS covers hover and focus. Page, textareas, sidebar, drawer, search, lesson body and diagram modal all auto-hide when idle.
  - `prose.jsx`: renders inline backtick code spans inside prose strings.
  - `highlight.jsx`: lightweight Blood and x86-64 assembly syntax highlighter.
- `src/components/`: UI views and reusable blocks (`Overview`, `Rules`, `Lessons`, `LessonCard`, `LearningLoop`, `Diagram`, `Cheatsheet`, `SearchPalette`, `Sidebar`, `MobileNav`, `CodeBlock`, `Quiz`, `Kbd`, `PageHeader`, `Footer`). Lessons are one per page with focused steps (Mystery, Usage first, Concepts, Exercise, Rules, Check, My model), fixed viewport with internal scroll, course progress (completed/total plus a compact bar) merged into the lesson title header with no separate Lesson x/y row above the card, segmented step progress as the only visible step progress, and a bottom bar with named Back/Next only (no duplicate progress label or count; step position is a screen-reader-only live status). The Exercise step embeds the code editor, self-check criteria and reference sample in place so coding starts immediately; there is no Run button because there is no Blood compiler. Footer renders on the home page only and has no Home link.
- `tests/`:
  - `content.test.js`: verifies all 12 lessons, required fields, non-empty code strings, valid quiz indices, learning-loop content, and absence of em dashes.
  - `smoke.test.jsx`: server-renders `App` and major pages, verifies router/progress helpers, and checks `dist/index.html` when built.
  - `learningLoop.test.js`, `quizShuffle.test.js`, `diagrams.test.js`, `chrome.test.js`: review scheduling, deterministic shuffle spread, Pele diagrams, auto-hide scrollbars on every scrollable area, mobile chrome and safe-area budget, editor Tab/Escape and Reset safety, and read-only copy consistency.

## Content-honesty rules (non-negotiable)

1. **Source every snippet.** Every Blood code sample must come from `https://blood-lang.org/` (including its checked `*.blood.txt` examples) or `https://github.com/anomalyco/blood` (`docs/guide/*.md`, `docs/blood-style.md`, `docs/blood-defaults.md`, `docs/targets.md`, `README.md`), verbatim or minimally trimmed. Never invent Blood syntax, standard library functions, or APIs. If an API cannot be sourced, omit it.
2. **Keep the pre-alpha status clear.** Blood is early pre-alpha with unaudited cryptography/TLS and no backward compatibility before 1.0. Keep the disclaimer visible on the Overview page with links to `blood-lang.org` and `github.com/anomalyco/blood`.
3. **Never fake a compiler or playground.** Reference code blocks are read-only with a Copy button only. The one editor exception is the Exercise step draft editor: it is editable and persists locally, Tab indents with Escape to leave, Reset asks first and offers undo, and it is never compiled or graded here. Do not add a Run button unless a real Blood compiler target is wired in. Exercise checking is a truthful self-check only: criteria ticks are self-reported and nothing grades Blood code.
4. **Stay accurate on platform support.** Do not claim OS or browser support beyond what `blood-lang.org` and `docs/targets.md` state (macOS Apple Silicon, Linux, browser WebAssembly / `ui.web`).
5. **Copy style.** Plain English, short paragraphs, no emoji, and no em dashes (`\u2014`). Use inline backticks for code inside prose strings.

## How to add or update a lesson

1. Verify every Blood snippet against `blood-lang.org` or `anomalyco/blood/docs/guide/`.
2. Add or edit the lesson object in `src/data/lessons.js` with `id`, `title`, `tagline`, `source`, `hero`, `sections` (`{ heading, body, code?, lang? }`), `quiz` (`{ q, choices, answer, why }`), and `checklist`.
3. Update `src/data/cheatsheet.js` if the lesson introduces new syntax rows, and update `tests/content.test.js` if the lesson count changes.
4. Run `bun run build && bun test` before committing.

## UI/UX standards

Follow the `leon_uiux_taste` skill: one focused step at a time, fixed viewport with internal content scroll, always-visible progress with named Back/Next, flattened same-background surfaces, mobile full width, idle-hidden scrollbars in every scrollable area (sidebar, mobile drawer, search results, lesson body, diagrams) revealed on hover/focus/active, continuous selection across inline code, readable line height, and Mermaid/Pele diagrams with a centered full-screen zoom modal (portal, keyboard and wheel zoom, source fallback). Budget mobile chrome so the scrollable lesson content keeps at least about 65 to 70 percent of the viewport height: hide the tagline and done badge below `sm`, merge course progress into the title header row (compact completed/total and bar, visible on mobile at no extra height) instead of a separate Lesson x/y layer, keep the segmented row at the top as the only visible step progress and the bottom bar as compact Back/Next only with no duplicate progress label or count, and add safe-area insets to the top header and bottom bar instead of compressing them.
