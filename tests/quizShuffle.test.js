import { describe, expect, test } from "bun:test";
import { LESSONS } from "../src/data/lessons.js";
import { INLINE_CHECKS, MYSTERIES } from "../src/data/learning.js";
import { shuffleQuizItems } from "../src/lib/quizShuffle.js";

describe("quizShuffle", function () {
  test("preserves correct choice text, is deterministic, and spreads positions", function () {
    const counts = [0, 0, 0];
    let total = 0;
    const groups = [];
    for (const lesson of LESSONS) {
      groups.push({ items: lesson.quiz, seed: "lesson-" + lesson.id + "-quiz" });
      groups.push({ items: [MYSTERIES[lesson.id]], seed: "lesson-" + lesson.id + "-mystery" });
      INLINE_CHECKS[lesson.id].forEach(function (check, index) {
        groups.push({ items: [check], seed: "lesson-" + lesson.id + "-concept-" + index });
      });
    }
    for (const group of groups) {
      const shuffled = shuffleQuizItems(group.items, group.seed);
      const again = shuffleQuizItems(group.items, group.seed);
      expect(shuffled).toEqual(again);
      shuffled.forEach(function (item, index) {
        expect(item.choices[item.answer]).toBe(
          group.items[index].choices[group.items[index].answer]
        );
        expect([...item.choices].sort()).toEqual([...group.items[index].choices].sort());
        counts[item.answer] += 1;
        total += 1;
      });
    }
    expect(total).toBe(12 * 2 + 12 + 48);
    for (const count of counts) {
      expect(count).toBeGreaterThan(total * 0.15);
      expect(count).toBeLessThan(total * 0.55);
    }
  });
});
