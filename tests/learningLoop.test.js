import { describe, expect, test } from "bun:test";
import {
  REVIEW_INTERVAL_DAYS,
  dueReviews,
  emptyLearningLoop,
  gradeReview,
  parseLearningLoop,
  saveModel,
  scheduleReview,
  serializeLearningLoop,
} from "../src/lib/learningLoop.js";
import { clampStep, parseExerciseChecks, parseStepMap } from "../src/lib/stepStorage.js";

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1700000000000;

describe("learning loop", function () {
  test("review intervals are 1, 3, 7, 14, 30 days", function () {
    expect(REVIEW_INTERVAL_DAYS).toEqual([1, 3, 7, 14, 30]);
    let state = scheduleReview(
      emptyLearningLoop(),
      { id: "model:1", lessonId: 1, kind: "model", prompt: "Explain", answer: "Mine" },
      NOW
    );
    expect(state.reviews[0].dueAt).toBe(NOW + 1 * DAY);
    for (const days of [3, 7, 14, 30, 30]) {
      state = gradeReview(state, "model:1", true, NOW);
      expect(state.reviews[0].dueAt).toBe(NOW + days * DAY);
    }
    state = gradeReview(state, "model:1", false, NOW);
    expect(state.reviews[0].stage).toBe(0);
    expect(state.reviews[0].dueAt).toBe(NOW + 1 * DAY);
  });

  test("wrong answers reschedule without duplicates and due list sorts", function () {
    let state = emptyLearningLoop();
    state = scheduleReview(state, { id: "q:1", lessonId: 2, prompt: "P", answer: "A" }, NOW);
    state = scheduleReview(state, { id: "q:1", lessonId: 2, prompt: "P", answer: "A" }, NOW);
    state = scheduleReview(state, { id: "q:2", lessonId: 3, prompt: "P2", answer: "A2" }, NOW - 2 * DAY);
    expect(state.reviews.length).toBe(2);
    expect(dueReviews(state, NOW).map(function (r) { return r.id; })).toEqual(["q:2"]);
    expect(dueReviews(state, NOW + DAY).length).toBe(2);
  });

  test("models save, clear, and round-trip through storage parsing", function () {
    let state = saveModel(emptyLearningLoop(), 4, "  Views borrow with origins.  ");
    expect(state.models["4"]).toBe("Views borrow with origins.");
    state = saveModel(state, 4, "   ");
    expect(state.models["4"]).toBeUndefined();
    const parsed = parseLearningLoop(serializeLearningLoop(state));
    expect(parsed).toEqual(state);
    expect(parseLearningLoop("not json")).toEqual(emptyLearningLoop());
    expect(parseLearningLoop('{"models":{"1":5},"reviews":[{"id":1}]}')).toEqual(
      emptyLearningLoop()
    );
  });

  test("step and exercise storage parse defensively and clamp", function () {
    expect(parseStepMap('{"1":3,"x":2,"2":-1,"3":1.9}')).toEqual({ 1: 3, 3: 1 });
    expect(parseStepMap("nope")).toEqual({});
    expect(clampStep(99, 10)).toBe(9);
    expect(clampStep(-2, 10)).toBe(0);
    expect(clampStep("x", 10)).toBe(0);
    expect(parseExerciseChecks('{"1":["a",5,""],"2":"x"}')).toEqual({ 1: ["a"] });
  });
});
