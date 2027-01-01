import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { applyTabIndent } from "../src/lib/editorKeys.js";

function source(path) {
  return readFileSync(resolve(import.meta.dir, "..", path), "utf8");
}

describe("mobile chrome budget and safe areas", function () {
  test("top header is h-11 plus the safe-area inset, not compressed by it", function () {
    const nav = source("src/components/MobileNav.jsx");
    expect(nav).toContain('height: "calc(2.75rem + var(--safe-top))"');
    expect(nav).toContain('paddingTop: "var(--safe-top)"');
    expect(nav).toContain('paddingBottom: "calc(2.5rem + var(--safe-bottom))"');
    expect(nav).not.toContain("h-14");
  });

  test("lesson fills the height left under the header with no mobile page padding", function () {
    const app = source("src/App.jsx");
    expect(app).toContain("h-[calc(100dvh_-_2.75rem_-_var(--safe-top))]");
    expect(app).toContain("px-0 py-0");
    const lessons = source("src/components/Lessons.jsx");
    // No hidden-on-mobile course strip above the card any more.
    expect(lessons).not.toContain("hidden shrink-0");
    expect(lessons).not.toContain("sm:flex");
  });

  test("course progress merged into title header, no separate Lesson x/y row", function () {
    const card = source("src/components/LessonCard.jsx");
    const lessons = source("src/components/Lessons.jsx");
    // The separate Lesson x/y progress layer above the card is gone; the
    // counts are passed into the card header instead.
    expect(lessons).not.toContain("Lesson {lesson.id} of {LESSONS.length}");
    expect(lessons).not.toContain("ProgressBar");
    expect(lessons).not.toContain("mb-3 hidden");
    expect(lessons).toContain("courseDone={done}");
    expect(lessons).toContain("courseTotal={LESSONS.length}");
    // Tagline and done badge are desktop-only chrome.
    expect(card).toContain("hidden max-w-prose");
    expect(card).toContain("sm:block");
    expect(card).toContain("hidden items-center gap-1");
    expect(card).toContain("sm:inline-flex");
    // Compact completed/total plus bar in the title row, visible on mobile
    // too, with the position kept for screen readers and the bar keeping
    // progressbar semantics through ProgressBar.
    expect(card).toContain("{courseDone}/{courseTotal}");
    expect(card).toContain("Lessons completed: {courseDone} of {courseTotal}. Lesson {lesson.id} of");
    expect(card).toContain('<ProgressBar value={courseDone} total={courseTotal} label="Lessons completed" />');
    expect(card).toContain("w-10 shrink-0 sm:w-20");
    const header = source("src/components/PageHeader.jsx");
    expect(header).toContain('role="progressbar"');
    expect(header).toContain("aria-valuenow={value}");
    expect(header).toContain("aria-valuemax={total}");
    // Segmented step row on top is the only visible step progress; the
    // bottom bar is Back/Next only, no duplicate label/count line, with
    // the step position kept as a screen-reader-only live status.
    expect(card).toContain('aria-label="Lesson steps"');
    expect(card).not.toContain("Left and right arrows move");
    expect(card).not.toContain("mb-1.5 flex items-center justify-between");
    expect(card).toContain('<span className="sr-only" aria-live="polite">');
    expect(card).toContain("Step {stepIndex + 1} of {steps.length}: {step.label}");
    expect(card).toContain("lesson-bottom-bar shrink-0 border-t border-hairline px-4 pt-2");
    expect(card).not.toContain("sm:pt-3");
    expect(card).not.toContain("grid-cols-[1fr_auto_1fr]");
    expect(card).toContain("grid grid-cols-2");
    expect(card).toContain("flex h-9 min-w-0");
    const css = source("src/index.css");
    expect(css).toContain("--safe-bottom: env(safe-area-inset-bottom, 0px)");
    expect(css).toContain("padding-bottom: calc(0.5rem + var(--safe-bottom))");
  });
});

describe("exercise editor keyboard and reset safety", function () {
  test("Tab indents, Shift+Tab outdents, selections survive", function () {
    expect(applyTabIndent("let x = 1", 0, 0, false)).toEqual({
      code: "    let x = 1",
      start: 4,
      end: 4,
    });
    expect(applyTabIndent("    let x = 1", 6, 6, true)).toEqual({
      code: "let x = 1",
      start: 2,
      end: 2,
    });
    const selected = applyTabIndent("one\ntwo", 0, 7, false);
    expect(selected.code).toBe("    one\n    two");
    expect(applyTabIndent("let x = 1", 3, 3, true)).toBeNull();
  });

  test("Escape leaves the editor, a hint says so, Reset confirms and can undo", function () {
    const card = source("src/components/LessonCard.jsx");
    expect(card).toContain('event.key === "Escape"');
    expect(card).toContain("Tab indents, Shift+Tab outdents. Press Escape to leave the editor.");
    expect(card).toContain("aria-describedby");
    expect(card).toContain("Replace your draft?");
    expect(card).toContain("Confirm reset");
    expect(card).toContain("Undo reset");
  });
});

describe("read-only copy names reference blocks, with the editor exception", function () {
  test("Overview, lessons, learning checks, and AGENTS agree", function () {
    const overview = source("src/components/Overview.jsx");
    const lessons = source("src/data/lessons.js");
    const learning = source("src/data/learning.js");
    const agents = source("AGENTS.md");
    for (const text of [overview, lessons, learning, agents]) {
      expect(text.toLowerCase()).toContain("reference code blocks are read-only");
      expect(text.toLowerCase()).not.toContain("every code block is read-only");
    }
    expect(agents).toContain("The one editor exception is the Exercise step draft editor");
  });
});
