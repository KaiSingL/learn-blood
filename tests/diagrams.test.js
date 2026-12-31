import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { DIAGRAMS, getDiagram } from "../src/data/diagrams.js";
import { LESSONS } from "../src/data/lessons.js";

describe("lesson diagrams", function () {
  test("every lesson has one Mermaid flowchart rendered by Pele", function () {
    const component = readFileSync(
      new URL("../src/components/Diagram.jsx", import.meta.url),
      "utf8"
    );
    expect(Object.keys(DIAGRAMS).length).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      const diagram = getDiagram(lesson.id);
      expect(diagram).not.toBeNull();
      expect(diagram.source.startsWith("flowchart ")).toBe(true);
      expect(diagram.source).toContain("-->");
      expect(diagram.caption.length).toBeGreaterThan(20);
      expect(diagram.caption.indexOf("\u2014")).toBe(-1);
    }
    expect(component).toContain("pele@1/dist/pele.global.js");
    expect(component).toContain("pele.mount(containerRef.current, diagram.source)");
    expect(component).toContain("createPortal");
    expect(component).toContain("document.body");
    expect(component).toContain('"--pele-bg": "#0a0a0a"');
    expect(component).toContain('"--pele-accent": "#dc1f3a"');
    expect(component).toContain("diagram.source");
    expect(component).toContain("items-center justify-center");
    expect(component).toContain("Escape");
    expect(component).toContain("wheel");
    // Real-size zoom with a spacer, drag to pan, no transform clipping.
    expect(component).toContain("baseWidth * zoom");
    expect(component).toContain("min-h-full w-max min-w-full");
    expect(component).not.toContain("scale(");
    expect(component).toContain("onPointerDown");
    expect(component).toContain("setPointerCapture");
    // Focus trap, restore, stable callbacks, retryable CDN load, and the
    // source fallback inside the modal as well as inline.
    expect(component).toContain('event.key === "Tab"');
    expect(component).toContain("triggerRef.current");
    expect(component).toContain("useCallback");
    expect(component).toContain("peleLoadPromise = null");
    expect(component.split("sourceFallback").length).toBeGreaterThan(2);
  });

  test("every scrollable area auto-hides its scrollbar", function () {
    // Scan every component and the app shell, not a hand-picked list, so a
    // new scroll area cannot slip in without the auto-hide treatment.
    const componentDir = new URL("../src/components/", import.meta.url);
    const files = readdirSync(componentDir).filter(function (file) {
      return file.endsWith(".jsx");
    });
    files.push("../App.jsx");
    let scrollAreaCount = 0;
    for (const file of files) {
      const source = readFileSync(new URL(file, componentDir), "utf8");
      const classStrings = source.match(/"[^"]*overflow-(?:y-|x-)?(?:auto|scroll)[^"]*"/g) || [];
      for (const area of classStrings) {
        scrollAreaCount += 1;
        expect(area).toContain("scrollbar-auto-hide");
      }
      // Every textarea scrolls, so every textarea carries the class too.
      const textareas = source.match(/<textarea[\s\S]*?\/>/g) || [];
      for (const area of textareas) {
        expect(area).toContain("scrollbar-auto-hide");
      }
    }
    expect(scrollAreaCount).toBeGreaterThan(5);

    const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
    expect(css).toContain(".scrollbar-auto-hide:hover");
    expect(css).toContain(".scrollbar-auto-hide:focus-within");
    expect(css).toContain(".scrollbar-auto-hide:active");
    expect(css).toContain("scrollbar-color: transparent transparent");
    // Page scrollbar and textareas are covered in CSS itself, and active
    // scrolling reveals every bar via .is-scrolling.
    expect(css).toContain("html.is-scrolling");
    expect(css).toContain("textarea.is-scrolling");
    expect(css).toContain(".scrollbar-auto-hide.is-scrolling");
    expect(css).not.toContain("scrollbar-color: var(--panel-2)");

    // The reveal is driven by real scroll activity: scroll, wheel, touch
    // and keyboard, installed once by the app shell.
    const reveal = readFileSync(new URL("../src/lib/scrollbars.js", import.meta.url), "utf8");
    for (const eventName of ["scroll", "wheel", "touchstart", "touchmove", "keydown"]) {
      expect(reveal).toContain('"' + eventName + '"');
    }
    expect(reveal).toContain("is-scrolling");
    const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("installScrollbarReveal(window)");
  });
});
