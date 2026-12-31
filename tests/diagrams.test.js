import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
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
  });

  test("every scrollable area auto-hides its scrollbar", function () {
    const files = [
      "Sidebar.jsx",
      "MobileNav.jsx",
      "SearchPalette.jsx",
      "LessonCard.jsx",
      "Diagram.jsx",
    ];
    for (const file of files) {
      const source = readFileSync(
        new URL("../src/components/" + file, import.meta.url),
        "utf8"
      );
      const scrollAreas = source.match(/className="[^"]*overflow-(?:y|x)?-?auto[^"]*"/g) || [];
      const templateAreas = source.match(/overflow-(?:y|x)?-?auto/g) || [];
      expect(templateAreas.length).toBeGreaterThan(0);
      for (const area of scrollAreas) {
        expect(area).toContain("scrollbar-auto-hide");
      }
      expect(source).toContain("scrollbar-auto-hide");
    }
    const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
    expect(css).toContain(".scrollbar-auto-hide:hover");
    expect(css).toContain(".scrollbar-auto-hide:focus-within");
    expect(css).toContain(".scrollbar-auto-hide:active");
    expect(css).toContain("scrollbar-color: transparent transparent");
  });
});
