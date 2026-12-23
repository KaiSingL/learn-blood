BUILD - Learn Blood: a course site in the spirit of ~/dev/learn-js (owner request, v1)

PROJECT: ~/dev/learn-blood (git repo, branch feat/v1-course already checked out; main has only
.gitignore and this brief). You may read ~/dev/learn-js (the reference project, DO NOT modify it).

OWNER REQUEST: "Like the learn js repo, ask neon to make one for blood, use blood lang org
aesthetic." So: build the first version of a course site that teaches the Blood programming
language, with the same learning design and build setup as ~/dev/learn-js, but skinned to look
like https://blood-lang.org/.

## Sources of truth (read these before writing a single line of lesson copy)
- https://blood-lang.org/ (the official site: the code samples on it are real).
- The Blood repo docs: https://raw.githubusercontent.com/anomalyco/blood/HEAD/docs/guide/<file>.md
  for: language.md, ownership.md, effects.md, concurrency.md, testing.md, traps.md, style.md,
  bytes.md, perf.md, ui.md, packages.md, naming.md; plus docs/blood-style.md, docs/blood-defaults.md,
  docs/targets.md, README.md.
- ~/dev/learn-js: read package.json, vite.config.js, index.html, src/App.jsx, src/data/lessons.js
  (structure + a couple of lessons to see the teaching style), src/lib, src/components/*.jsx,
  tests/. Learn its shape and pedagogy; do NOT copy its content.

RULES FOR CONTENT HONESTY (non negotiable):
- Every Blood code sample must come from blood-lang.org or the docs/guide files above (verbatim or
  minimally trimmed). Do NOT invent syntax, std functions, or features. If something is unclear,
  omit it rather than guess.
- Blood is early pre-alpha (the site says so, cryptography/TLS unaudited). Show a visible status
  banner/line on the Overview page: pre-alpha, not for production, links to blood-lang.org and
  https://github.com/anomalyco/blood.
- There is no in-browser Blood compiler: code blocks are read-only with Copy only (no Run button).
  Say so once (a short note) instead of faking a playground.
- Do not claim browser/OS support beyond what the site says (macOS, Linux, browser UI; Windows
  version "pkg/ui" exists but say nothing beyond the repo).

## The site (v1 scope)
Stack: Bun + Vite + React 18 + Tailwind 3 (same as learn-js), vite-plugin-singlefile emitting one
dist/index.html, lucide-react icons, plain JSX (no TS). Scripts: dev (port 5181), build, preview,
test (bun test). package.json name learn-blood-course.

Aesthetic = blood-lang.org (read its Home.css via curl for the real values):
  ground #0a0a0a (dark only, no light theme), primary accent red #dc1f3a, ink #fff3ec / #fff,
  soft accents pink #ff93ae, yellow #ffe6a3, purple #c5b0ce, panels #2a1626 / #4c1f2e, hairlines
  #e6e6e6 at low alpha. Mono type everywhere (stack: "Open Mono" if you self-host the woff2 from
  blood-lang.org/fonts, else ui-monospace, "IBM Plex Mono", Menlo, monospace); a display wordmark
  in Anton (Google font import is fine) or a heavy condensed system fallback. Layout like learn-js:
  fixed left rail sidebar (~260px) with lesson list + progress, mobile top bar + drawer, main
  column max ~860px, gutter clamp(16px, 4vw, 48px), hairline rule separators, big page titles,
  red accent on the active lesson and key terms.
  Copy rules: plain English, no emoji, no em dashes, short paragraphs.

Pages/features (mirror learn-js's anatomy, adapted):
- Overview/landing (hero: "Learn Blood", one-line pitch adapted from the site's own words, the
  pre-alpha status line, what is different from Rust in 4-5 bullets, lesson grid).
- Lessons: 12 lessons in src/data/lessons.js, each an object with id, title, tagline, hero code,
  sections [{ heading, body, code? }] (body is prose, inline `code` in backticks), a "spot it"
  or "predict" quiz [{ q, choices, answer, why }], and a checklist of takeaways. Order:
  01 Hello, Blood (fn, let, str, printing / the minimal program: take from docs/guide/language.md
     or the site's first sample)
  02 Values, types, mutability (u8/u64/f32/bool/str, numeric suffixes, mut, let)
  03 structs, enums and match (struct literal, match arms, Option<T>, if let/is patterns)
  04 Views: borrowing without lifetimes (fn longer(x: str, y: str) -> view str; the move-while-
     borrowed error from the site; explain what a view is in the docs' terms)
  05 Errors and Option (fails { ... }, try, ?, what a Result/Err looks like in Blood per docs)
  06 Effects: needs and provide (needs { std.sys.Fs, std.sys.Clock }, provide { MemFs,
     Clock.Fixed } in tests, what a typed effect buys you)
  07 Testing: property tests and shrinking (seed + std.Tape sample from the site, the vault
     example, explain shrinking)
  08 Verification: model checking (verify.spec<Airlock, State, Action>, try_explore,
     verify.Proof.Proved from the site, the "both doors open" airlock example)
  09 Refinement types (type Month = u8 where ...; compile time rejection vs runtime .check)
  10 @derive metaprogramming (std.Json, cli.Command, http.Api, std.SoA from the site)
  11 Concurrency: scope, fork, race, cancellation (from the site's concurrency sample; docs/guide/
     concurrency.md for the rules)
  12 Zero unsafe + native UI + Wasm (the std.simd.u8x32 sample with the x86 loop; ui: pkg/ui
     "the same code runs on macOS, Linux and in the browser" plus Window.set_glass if you can
     source it from docs/guide/ui.md; Wasm: "Blood compiles to WebAssembly")
- Cheatsheet page: syntax table (types, effects, views, derives, testing, concurrency) taken
  from the lessons above.
- Search palette (Cmd/Ctrl+K, Kbd component like learn-js) across lessons.
- Rules aside (like learn-js's Rules page): "what is different from Rust" as a readable list
  (borrow views, typed effects, model checking, refinement types, zero unsafe, incremental
  compile, no GC) sourced from the site's own statements.
- Footer: status, links.

## Build / verification (this is what gets reviewed)
- bun install && bun run build (must emit one dist/index.html with the singlefile plugin).
- bun test must pass: content shape tests (all 12 lessons present, every required field non-empty,
  hero/section code strings non-empty, quiz answers index valid, no em dash characters in prose,
  no empty sections), plus a smoke test that index.html exists after build or that App renders
  (use a DOM shim if you add one, keep deps minimal).
- A short README.md (what it is, how to run, where content lives, pre-alpha disclaimer) and
  AGENTS.md (map of files, how to add a lesson, the content-honesty rules above).
- Commit your work in pieces on branch feat/v1-course. Do NOT push. Do NOT deploy. Do NOT edit
  ~/dev/learn-js.
- If bun is missing use `bun --version` to check; it is installed on this Mac.

## Deliverable report (paste with real output)
- bun install, bun run build output (dist size), bun test summary, git log --oneline.
- The 12 lesson titles + their source (site section or docs/guide file) so the parent can spot
  anything invented.
- Anything you could not source and therefore left out.
