import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getMystery } from "../data/learning.js";
import {
  clearStageZeroReview,
  dueReviews,
  gradeReview,
  readLearningLoop,
  saveModel,
  scheduleReview,
  writeLearningLoop,
} from "../lib/learningLoop.js";
import { Prose } from "../lib/prose.jsx";
import { QUIZ_RESET_EVENT } from "../lib/quizStorage.js";
import { navigate } from "../lib/router.js";
import Quiz from "./Quiz.jsx";

function updateLoop(updater) {
  if (typeof window === "undefined") return;
  const current = readLearningLoop(window.localStorage);
  writeLearningLoop(window.localStorage, updater(current));
}

export function scheduleWrongAnswer(lessonId, quizId, item) {
  updateLoop(function (state) {
    return scheduleReview(state, {
      id: "question:" + quizId + ":" + item.q,
      lessonId,
      kind: "question",
      prompt: item.q,
      answer: item.choices[item.answer] + ", " + item.why,
    });
  });
}

// One entry point for every quiz answer: a miss schedules review for
// tomorrow, a correct answer cancels a fresh stage 0 review from an earlier
// miss, and a review already advanced past stage 0 is left alone.
export function recordQuizAnswer(lessonId, quizId, item, correct) {
  if (!correct) {
    scheduleWrongAnswer(lessonId, quizId, item);
    return;
  }
  updateLoop(function (state) {
    return clearStageZeroReview(state, "question:" + quizId + ":" + item.q);
  });
}

export function MysteryPrediction({ lesson }) {
  const mystery = getMystery(lesson.id);
  if (!mystery) return null;
  return (
    <div>
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-pink">
        Mystery first: predict before you read
      </div>
      <p className="mb-4 max-w-prose text-[13px] leading-[1.85] text-ink/85">
        Make one prediction. A wrong guess is useful: it shows exactly which part of the model
        your current understanding is missing, and it will come back for review tomorrow.
      </p>
      <Quiz
        items={[mystery]}
        id={"lesson-" + lesson.id + "-mystery"}
        label={"Lesson " + lesson.id + " mystery"}
        onAnswer={function (item, correct) {
          recordQuizAnswer(lesson.id, "lesson-" + lesson.id + "-mystery", item, correct);
        }}
      />
    </div>
  );
}

export function MyModel({ lesson }) {
  const [text, setText] = useState(function () {
    if (typeof window === "undefined") return "";
    return readLearningLoop(window.localStorage).models[String(lesson.id)] || "";
  });
  const [savedModel, setSavedModel] = useState(function () {
    if (typeof window === "undefined") return "";
    return readLearningLoop(window.localStorage).models[String(lesson.id)] || "";
  });
  const [savedStatus, setSavedStatus] = useState("");

  useEffect(
    function () {
      function reread() {
        const model = readLearningLoop(window.localStorage).models[String(lesson.id)] || "";
        setText(model);
        setSavedModel(model);
        setSavedStatus("");
      }
      window.addEventListener(QUIZ_RESET_EVENT, reread);
      return function () {
        window.removeEventListener(QUIZ_RESET_EVENT, reread);
      };
    },
    [lesson.id]
  );

  function save() {
    const model = text.trim();
    if (typeof window === "undefined") return;
    const current = readLearningLoop(window.localStorage);
    const previous = current.models[String(lesson.id)] || "";
    let next = saveModel(current, lesson.id, model);
    // Reschedule only when the model actually changed. Re-saving the same
    // words must not reset an earned review stage back to tomorrow, and
    // clearing the model clears its review inside saveModel.
    if (model && model !== previous) {
      next = scheduleReview(next, {
        id: "model:" + lesson.id,
        lessonId: lesson.id,
        kind: "model",
        prompt: "Explain Lesson " + lesson.id + ", " + lesson.title + ", in your own model.",
        answer: model,
      });
    }
    writeLearningLoop(window.localStorage, next);
    setSavedModel(model);
    setSavedStatus(
      !model
        ? "Cleared: review removed"
        : model === previous
          ? "Saved: review unchanged"
          : "Saved: recall tomorrow"
    );
  }

  const clearing = !text.trim() && savedModel.length > 0;

  return (
    <div>
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-pink">
        My model: say it without the lesson's words
      </div>
      <p className="mb-3 max-w-prose text-[13px] leading-[1.85] text-ink/85">
        In one or two lines: how does this work, and why is it designed this way? Saving
        schedules a recall check for tomorrow, then 3, 7, 14, and 30 days out.
      </p>
      <label className="sr-only" htmlFor={"my-model-" + lesson.id}>
        My model for lesson {lesson.id}
      </label>
      <textarea
        id={"my-model-" + lesson.id}
        value={text}
        onChange={function (event) {
          setText(event.target.value);
          setSavedStatus("");
        }}
        rows={3}
        placeholder="My model: ..."
        className="scrollbar-auto-hide w-full resize-y rounded-panel border border-hairline bg-surface px-3 py-2.5 text-[13px] leading-[1.8] text-ink outline-none placeholder:text-faint focus:border-red/60"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={!text.trim() && !savedModel}
          className="btn h-8 px-3 disabled:opacity-40"
        >
          {clearing ? "Clear my model" : "Save my model"}
        </button>
        {savedStatus ? (
          <span className="text-[10px] uppercase tracking-wide text-yellow" role="status">
            {savedStatus}
          </span>
        ) : null}
      </div>
    </div>
  );
}

// State can be lifted by the parent (Overview does this so its due count
// and Review now button stay in step with grading here). Without props the
// queue owns its state as before.
export function ReviewQueue({ state: liftedState, onStateChange }) {
  const [ownState, setOwnState] = useState(function () {
    if (typeof window === "undefined") return { models: {}, reviews: [] };
    return readLearningLoop(window.localStorage);
  });
  const [revealed, setRevealed] = useState({});
  const state = liftedState || ownState;

  function setState(next) {
    setOwnState(next);
    if (onStateChange) onStateChange(next);
  }

  useEffect(
    function () {
      function reread() {
        setState(readLearningLoop(window.localStorage));
        setRevealed({});
      }
      window.addEventListener(QUIZ_RESET_EVENT, reread);
      return function () {
        window.removeEventListener(QUIZ_RESET_EVENT, reread);
      };
    },
    // setState forwards to the parent on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onStateChange]
  );

  const due = dueReviews(state);
  if (due.length === 0) return null;

  function grade(review, remembered) {
    const next = gradeReview(state, review.id, remembered);
    writeLearningLoop(window.localStorage, next);
    setState(next);
  }

  return (
    <section id="review-queue" aria-label="Review queue">
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-pink">
        Review queue: retrieve before you reread
      </div>
      <h2 className="wordmark text-[28px] leading-none text-white lg:text-[34px]">
        {due.length} {due.length === 1 ? "memory" : "memories"} due
      </h2>
      <p className="mt-2 max-w-prose text-[13px] leading-[1.85] text-muted">
        Answer from memory first, then reveal. "Got it" stretches the next gap to 3, 7, 14, then
        30 days. "Again" brings it back tomorrow.
      </p>
      <div className="mt-4 space-y-5">
        {due.slice(0, 5).map(function (review) {
          const isRevealed = revealed[review.id] === true;
          return (
            <div key={review.id} className="border-t border-hairline-soft pt-4">
              <div className="text-[10px] uppercase tracking-[0.14em] text-muted">
                Lesson {review.lessonId}: {review.kind === "model" ? "my model" : "missed question"}
              </div>
              <p className="mt-1.5 max-w-prose text-[13.5px] leading-[1.85] text-ink [overflow-wrap:anywhere]">
                <Prose text={review.prompt} />
              </p>
              {isRevealed ? (
                <>
                  <p className="mt-2 max-w-prose text-[12.5px] leading-[1.85] text-ink/85 [overflow-wrap:anywhere]">
                    <Prose text={review.answer} />
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={function () {
                        grade(review, false);
                      }}
                      className="btn h-8 px-3"
                    >
                      Again tomorrow
                    </button>
                    <button
                      type="button"
                      onClick={function () {
                        grade(review, true);
                      }}
                      className="btn btn-red h-8 px-3"
                    >
                      Got it
                    </button>
                    <button
                      type="button"
                      onClick={function () {
                        navigate("/lesson/" + review.lessonId);
                      }}
                      className="btn h-8 px-3"
                    >
                      Reopen lesson
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={function () {
                    setRevealed(function (current) {
                      return { ...current, [review.id]: true };
                    });
                  }}
                  className="btn mt-3 h-8 px-3"
                >
                  Reveal after recalling
                </button>
              )}
            </div>
          );
        })}
      </div>
      {due.length > 5 ? (
        <p className="mt-3 text-[10px] uppercase tracking-wide text-muted">
          Showing 5 of {due.length}: the rest stay queued.
        </p>
      ) : null}
    </section>
  );
}
