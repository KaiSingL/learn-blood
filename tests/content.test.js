import { describe, expect, test } from "bun:test";
import { CHEATSHEET, CHEATSHEET_CATEGORIES, filterCheatsheet } from "../src/data/cheatsheet.js";
import { getLesson, LESSONS } from "../src/data/lessons.js";
import { OVERVIEW_BULLETS, RUST_DIFFS } from "../src/data/rules.js";
import { EXERCISES, INLINE_CHECKS, MYSTERIES } from "../src/data/learning.js";

const EM_DASH = "\u2014";

function assertNoEmDash(label, text) {
  if (typeof text === "string" && text.indexOf(EM_DASH) !== -1) {
    throw new Error(label + " contains an em dash character");
  }
}

describe("curriculum shape", function () {
  test("has 12 lessons numbered 1 to 12 with unique titles", function () {
    expect(LESSONS.length).toBe(12);
    const ids = LESSONS.map(function (lesson) {
      return lesson.id;
    });
    expect(ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

    const titles = new Set();
    for (let i = 0; i < LESSONS.length; i += 1) {
      expect(titles.has(LESSONS[i].title)).toBe(false);
      titles.add(LESSONS[i].title);
      expect(getLesson(LESSONS[i].id)).toBe(LESSONS[i]);
    }
    expect(getLesson(99)).toBeNull();
  });

  test("every lesson has non-empty required fields, sections, code, checklist, and valid quizzes", function () {
    for (let i = 0; i < LESSONS.length; i += 1) {
      const lesson = LESSONS[i];
      const prefix = "Lesson " + lesson.id;

      expect(lesson.title.trim().length).toBeGreaterThan(0);
      expect(lesson.tagline.trim().length).toBeGreaterThan(10);
      expect(lesson.source.trim().length).toBeGreaterThan(0);
      expect(lesson.hero.trim().length).toBeGreaterThan(10);

      expect(Array.isArray(lesson.sections)).toBe(true);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(3);

      for (let s = 0; s < lesson.sections.length; s += 1) {
        const sec = lesson.sections[s];
        expect(sec.heading.trim().length).toBeGreaterThan(0);
        expect(sec.body.trim().length).toBeGreaterThan(20);
        if (sec.code !== undefined) {
          expect(typeof sec.code).toBe("string");
          expect(sec.code.trim().length).toBeGreaterThan(0);
        }
      }

      expect(Array.isArray(lesson.checklist)).toBe(true);
      expect(lesson.checklist.length).toBeGreaterThanOrEqual(4);
      for (let c = 0; c < lesson.checklist.length; c += 1) {
        expect(lesson.checklist[c].trim().length).toBeGreaterThan(10);
      }

      expect(Array.isArray(lesson.quiz)).toBe(true);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(2);
      for (let q = 0; q < lesson.quiz.length; q += 1) {
        const item = lesson.quiz[q];
        expect(item.q.trim().length).toBeGreaterThan(10);
        expect(Array.isArray(item.choices)).toBe(true);
        expect(item.choices.length).toBeGreaterThanOrEqual(2);
        expect(Number.isInteger(item.answer)).toBe(true);
        expect(item.answer).toBeGreaterThanOrEqual(0);
        expect(item.answer).toBeLessThan(item.choices.length);
        expect(item.why.trim().length).toBeGreaterThan(10);
        for (let k = 0; k < item.choices.length; k += 1) {
          expect(item.choices[k].trim().length).toBeGreaterThan(0);
        }
      }

      assertNoEmDash(prefix + " title", lesson.title);
      assertNoEmDash(prefix + " tagline", lesson.tagline);
      for (let s = 0; s < lesson.sections.length; s += 1) {
        assertNoEmDash(prefix + " section " + s + " heading", lesson.sections[s].heading);
        assertNoEmDash(prefix + " section " + s + " body", lesson.sections[s].body);
      }
      for (let c = 0; c < lesson.checklist.length; c += 1) {
        assertNoEmDash(prefix + " checklist " + c, lesson.checklist[c]);
      }
      for (let q = 0; q < lesson.quiz.length; q += 1) {
        assertNoEmDash(prefix + " quiz " + q + " q", lesson.quiz[q].q);
        assertNoEmDash(prefix + " quiz " + q + " why", lesson.quiz[q].why);
        for (let k = 0; k < lesson.quiz[q].choices.length; k += 1) {
          assertNoEmDash(prefix + " quiz " + q + " choice " + k, lesson.quiz[q].choices[k]);
        }
      }
    }
  });
});

describe("cheatsheet and vs-Rust data", function () {
  test("cheatsheet entries reference valid lessons, categories, and contain no em dashes", function () {
    expect(CHEATSHEET.length).toBeGreaterThanOrEqual(20);
    const validCats = new Set(CHEATSHEET_CATEGORIES);
    for (let i = 0; i < CHEATSHEET.length; i += 1) {
      const row = CHEATSHEET[i];
      expect(validCats.has(row.cat)).toBe(true);
      expect(row.lesson).toBeGreaterThanOrEqual(1);
      expect(row.lesson).toBeLessThanOrEqual(12);
      expect(row.syntax.trim().length).toBeGreaterThan(0);
      expect(row.meaning.trim().length).toBeGreaterThan(10);
      expect(row.example.trim().length).toBeGreaterThan(0);
      assertNoEmDash("Cheatsheet " + i + " meaning", row.meaning);
    }
    expect(filterCheatsheet("needs", "effects").length).toBeGreaterThan(0);
    expect(filterCheatsheet("", "all").length).toBe(CHEATSHEET.length);
  });

  test("vs-Rust differences and overview bullets are complete and em-dash free", function () {
    expect(RUST_DIFFS.length).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < RUST_DIFFS.length; i += 1) {
      const diff = RUST_DIFFS[i];
      expect(diff.title.trim().length).toBeGreaterThan(0);
      expect(diff.summary.trim().length).toBeGreaterThan(20);
      expect(diff.blood.trim().length).toBeGreaterThan(10);
      expect(diff.source.trim().length).toBeGreaterThan(0);
      assertNoEmDash("Diff " + diff.id + " title", diff.title);
      assertNoEmDash("Diff " + diff.id + " summary", diff.summary);
    }

    expect(OVERVIEW_BULLETS.length).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < OVERVIEW_BULLETS.length; i += 1) {
      expect(OVERVIEW_BULLETS[i].label.trim().length).toBeGreaterThan(0);
      expect(OVERVIEW_BULLETS[i].text.trim().length).toBeGreaterThan(10);
      assertNoEmDash("Overview bullet " + i, OVERVIEW_BULLETS[i].text);
    }
  });
});

describe("learning loop content", function () {
  test("every lesson has a mystery, four inline checks, and an exercise, em-dash free", function () {
    for (const lesson of LESSONS) {
      const mystery = MYSTERIES[lesson.id];
      expect(mystery.q.length).toBeGreaterThan(20);
      expect(mystery.choices.length).toBe(3);
      expect(mystery.why.length).toBeGreaterThan(20);
      assertNoEmDash("Mystery " + lesson.id, mystery.q + mystery.why + mystery.choices.join(" "));

      const checks = INLINE_CHECKS[lesson.id];
      expect(checks.length).toBe(lesson.sections.length);
      for (const check of checks) {
        expect(check.choices.length).toBe(3);
        expect(check.answer).toBe(0);
        assertNoEmDash("Inline check " + lesson.id, check.q + check.why + check.choices.join(" "));
      }

      expect(EXERCISES[lesson.id].length).toBeGreaterThan(40);
      assertNoEmDash("Exercise " + lesson.id, EXERCISES[lesson.id]);
    }
  });
});
