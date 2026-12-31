import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import App from "../src/App.jsx";
import Cheatsheet from "../src/components/Cheatsheet.jsx";
import Lessons from "../src/components/Lessons.jsx";
import Rules from "../src/components/Rules.jsx";
import { LESSONS } from "../src/data/lessons.js";
import { countDone, parseProgress, serializeProgress } from "../src/lib/progress.js";
import { parseHash } from "../src/lib/router.js";

const NOOP_PROGRESS = {
  completed: [],
  isDone: function () {
    return false;
  },
  toggle: function () {},
  reset: function () {},
};

describe("app smoke tests", function () {
  test("App renders Overview with pre-alpha banner, official links, and all 12 lessons", function () {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("Learn");
    expect(html).toContain("Blood");
    expect(html).toContain("Early pre-alpha: not for production.");
    expect(html).toContain("https://blood-lang.org/");
    expect(html).toContain("https://github.com/anomalyco/blood");
    expect(html).toContain("no in-browser Blood compiler");
    for (let i = 0; i < LESSONS.length; i += 1) {
      expect(html).toContain(LESSONS[i].title);
    }
  });

  test("Lessons, Rules, and Cheatsheet pages render cleanly", function () {
    const lessonHtml = renderToStaticMarkup(
      <Lessons
        route={{ path: "/lesson", param: "6" }}
        progress={NOOP_PROGRESS}
        onNavigate={function () {}}
      />
    );
    expect(lessonHtml).toContain("Lesson 6 of 12");
    expect(lessonHtml).toContain("Step 1 of 10: Mystery");
    expect(lessonHtml).toContain("Mystery first: predict before you read");
    expect(lessonHtml).toContain("Next: Usage first");
    expect(lessonHtml).toContain("Back: Lesson 5");
    expect(lessonHtml).not.toContain("Blood, step by step");

    const rulesHtml = renderToStaticMarkup(<Rules />);
    expect(rulesHtml).toContain("Blood vs Rust");
    expect(rulesHtml).toContain("Borrow views without lifetime annotations");

    const cheatHtml = renderToStaticMarkup(<Cheatsheet />);
    expect(cheatHtml).toContain("Syntax reference");
    expect(cheatHtml).toContain("std.simd.u8x32");
  });

  test("router and progress helpers handle valid and invalid inputs", function () {
    expect(parseHash("#/")).toEqual({ path: "/", param: null });
    expect(parseHash("#/lesson/4")).toEqual({ path: "/lesson", param: "4" });
    expect(parseHash("#/lesson/abc")).toEqual({ path: "/lessons", param: null });
    expect(parseHash("#/unknown")).toEqual({ path: "/", param: null });

    const raw = serializeProgress(["1", "4", "4"]);
    const parsed = parseProgress(raw);
    expect(parsed).toEqual(["1", "4"]);
    expect(countDone(parsed, [1, 2, 3, 4])).toBe(2);
    expect(parseProgress("not json")).toEqual([]);
  });

  test("source index.html exists and single-file dist/index.html is valid when built", function () {
    const rootHtml = resolve(import.meta.dir, "..", "index.html");
    expect(existsSync(rootHtml)).toBe(true);

    const distHtml = resolve(import.meta.dir, "..", "dist", "index.html");
    if (existsSync(distHtml)) {
      const contents = readFileSync(distHtml, "utf8");
      expect(contents).toContain("<div id=\"root\"></div>");
      expect(contents).toContain("<script type=\"module\"");
      expect(contents.length).toBeGreaterThan(50000);
    }
  });
});
