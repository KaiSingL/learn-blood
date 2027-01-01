import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getExercise, getInlineCheck } from "../data/learning.js";
import { applyTabIndent } from "../lib/editorKeys.js";
import { Prose } from "../lib/prose.jsx";
import { QUIZ_RESET_EVENT } from "../lib/quizStorage.js";
import {
  clampStep,
  readExerciseChecks,
  readExerciseCode,
  readStep,
  writeExerciseChecks,
  writeExerciseCode,
  writeStep,
} from "../lib/stepStorage.js";
import CodeBlock from "./CodeBlock.jsx";
import Diagram from "./Diagram.jsx";
import { MyModel, MysteryPrediction, recordQuizAnswer } from "./LearningLoop.jsx";
import { ProgressBar } from "./PageHeader.jsx";
import Quiz from "./Quiz.jsx";

// One focused step at a time: Mystery, Usage first, one Concept per step,
// Exercise, Rules, Check, My model. Title, segmented progress, and the
// Back/Next bar stay fixed while only the middle content scrolls.
// Mobile chrome budget: tagline and done badge hide below sm, course
// progress (completed/total plus a compact bar) is merged into the title
// header row instead of its own Lesson x/y layer above the card, the
// segmented row is the only visible step progress, and the bottom bar is
// Back/Next only, with no duplicate progress label or count above it (the
// step position stays as a screen-reader-only live status). Merging gives
// the removed rows height back to content, and shows course progress on
// mobile at no extra height.
export default function LessonCard({
  lesson,
  progress,
  courseDone,
  courseTotal,
  onNavigate,
  prevLesson,
  nextLesson,
}) {
  const steps = [
    { id: "mystery", label: "Mystery" },
    { id: "usage", label: "Usage first" },
  ]
    .concat(
      lesson.sections.map(function (section, index) {
        return { id: "concept-" + index, label: "Concept " + (index + 1), conceptIndex: index };
      })
    )
    .concat([
      { id: "exercise", label: "Exercise" },
      { id: "rules", label: "Rules" },
      { id: "quiz", label: "Check" },
      { id: "model", label: "My model" },
    ]);

  const [stepIndex, setStepIndex] = useState(function () {
    if (typeof window === "undefined") return 0;
    return readStep(window.localStorage, lesson.id, steps.length);
  });
  const [showReference, setShowReference] = useState(false);
  const [ticks, setTicks] = useState(function () {
    if (typeof window === "undefined") return [];
    return readExerciseChecks(window.localStorage, lesson.id);
  });
  // Embedded exercise editor: starts from the sourced hero sample so coding
  // starts immediately in this step, and the draft persists per lesson.
  const [exerciseCode, setExerciseCode] = useState(function () {
    if (typeof window === "undefined") return lesson.hero;
    const stored = readExerciseCode(window.localStorage, lesson.id);
    return stored === null ? lesson.hero : stored;
  });
  const [codeCopied, setCodeCopied] = useState(false);
  // Reset is destructive, so it asks first and keeps an undo copy of the
  // draft it replaced until the learner edits again.
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [undoCode, setUndoCode] = useState(null);
  const bodyRef = useRef(null);
  const step = steps[clampStep(stepIndex, steps.length)];
  const done = progress.isDone(lesson.id);

  function goToStep(nextIndex) {
    const clamped = clampStep(nextIndex, steps.length);
    setStepIndex(clamped);
    if (typeof window !== "undefined") writeStep(window.localStorage, lesson.id, clamped);
    if (bodyRef.current) bodyRef.current.scrollTo({ top: 0, behavior: "auto" });
  }

  useEffect(
    function () {
      function onKeyDown(event) {
        const target = event.target;
        const tag = target && target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (target && target.isContentEditable) return;
        if (typeof document !== "undefined" && document.querySelector('[aria-modal="true"]')) {
          return;
        }
        if (event.key === "ArrowRight") {
          if (stepIndex < steps.length - 1) goToStep(stepIndex + 1);
          else if (nextLesson) onNavigate("/lesson/" + nextLesson.id);
        }
        if (event.key === "ArrowLeft") {
          if (stepIndex > 0) goToStep(stepIndex - 1);
          else if (prevLesson) onNavigate("/lesson/" + prevLesson.id);
        }
      }
      window.addEventListener("keydown", onKeyDown);
      return function () {
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    // goToStep reads the current render on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stepIndex, steps.length, prevLesson, nextLesson]
  );

  useEffect(
    function () {
      function reread() {
        setTicks([]);
        setExerciseCode(lesson.hero);
        setConfirmingReset(false);
        setUndoCode(null);
        setShowReference(false);
        setStepIndex(0);
        if (bodyRef.current) bodyRef.current.scrollTo({ top: 0, behavior: "auto" });
      }
      window.addEventListener(QUIZ_RESET_EVENT, reread);
      return function () {
        window.removeEventListener(QUIZ_RESET_EVENT, reread);
      };
    },
    [lesson.hero]
  );

  function toggleTick(item) {
    const next =
      ticks.indexOf(item) !== -1
        ? ticks.filter(function (tick) {
            return tick !== item;
          })
        : ticks.concat([item]);
    setTicks(next);
    if (typeof window !== "undefined") writeExerciseChecks(window.localStorage, lesson.id, next);
  }

  function saveExerciseCode(next) {
    setExerciseCode(next);
    if (typeof window !== "undefined") {
      writeExerciseCode(window.localStorage, lesson.id, next);
    }
  }

  function editExerciseCode(next) {
    setConfirmingReset(false);
    setUndoCode(null);
    saveExerciseCode(next);
  }

  function resetExerciseCode() {
    setUndoCode(exerciseCode);
    setConfirmingReset(false);
    saveExerciseCode(lesson.hero);
  }

  function undoReset() {
    if (undoCode === null) return;
    saveExerciseCode(undoCode);
    setUndoCode(null);
  }

  const backLabel =
    stepIndex > 0
      ? "Back: " + steps[stepIndex - 1].label
      : prevLesson
        ? "Back: Lesson " + prevLesson.id
        : "Back";
  const nextLabel =
    stepIndex < steps.length - 1
      ? "Next: " + steps[stepIndex + 1].label
      : nextLesson
        ? "Next: Lesson " + nextLesson.id
        : "Next";

  return (
    <article
      id={"lesson-" + lesson.id}
      className="flex h-full min-h-0 flex-col overflow-hidden bg-ground sm:rounded-card sm:border sm:border-hairline"
    >
      <div className="shrink-0 px-4 pt-2 sm:px-5 sm:pt-4 lg:px-6 lg:pt-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:items-start sm:gap-3.5">
          <span
            className={
              "flex h-6 w-8 shrink-0 items-center justify-center rounded-[3px] border text-[11px] font-bold sm:h-7 sm:w-9 sm:text-[11.5px] " +
              (done
                ? "border-yellow/50 bg-panel2 text-yellow"
                : "border-red bg-red text-white")
            }
            aria-hidden="true"
          >
            {String(lesson.id).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <h1
              title={lesson.title}
              className="flex min-w-0 items-center gap-2 text-[15px] font-semibold leading-[1.35] text-white sm:flex-wrap sm:text-[16px] sm:leading-[1.3] lg:text-[17px]"
            >
              <span className="min-w-0 truncate sm:overflow-visible sm:whitespace-normal">{lesson.title}</span>
              {done ? (
                <span className="hidden items-center gap-1 rounded-[3px] border border-yellow/40 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.1em] text-yellow sm:inline-flex">
                  <Check size={10} />
                  done
                </span>
              ) : null}
            </h1>
            <p className="mt-1 hidden max-w-prose text-[12.5px] leading-[1.7] text-muted sm:block">
              <Prose text={lesson.tagline} />
            </p>
          </div>
          <div
            className="flex shrink-0 items-center gap-2 self-center sm:self-start sm:pt-1"
            title={"Lessons completed: " + courseDone + " of " + courseTotal}
          >
            <span className="text-[10px] leading-none tabular-nums text-muted">
              <span aria-hidden="true">
                {courseDone}/{courseTotal}
                <span className="hidden sm:inline"> done</span>
              </span>
              <span className="sr-only">
                Lessons completed: {courseDone} of {courseTotal}. Lesson {lesson.id} of{" "}
                {courseTotal}
              </span>
            </span>
            <div className="w-10 shrink-0 sm:w-20">
              <ProgressBar value={courseDone} total={courseTotal} label="Lessons completed" />
            </div>
          </div>
        </div>

        <div className="mt-2 sm:mt-4">
          <div className="flex gap-1" role="group" aria-label="Lesson steps">
            {steps.map(function (item, index) {
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={"Go to " + item.label}
                  aria-current={index === stepIndex ? "step" : undefined}
                  onClick={function () {
                    goToStep(index);
                  }}
                  className="group flex h-6 min-w-0 flex-1 items-center"
                >
                  <span
                    aria-hidden="true"
                    className={
                      "h-1.5 w-full rounded-full transition-colors " +
                      (index === stepIndex
                        ? "bg-red"
                        : index < stepIndex
                          ? "bg-yellow/60"
                          : "bg-panel2 group-hover:bg-muted/50")
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        ref={bodyRef}
        className="scrollbar-auto-hide min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5 sm:py-5 lg:px-6"
      >
        {step.id === "mystery" ? <MysteryPrediction lesson={lesson} /> : null}

        {step.id === "usage" ? (
          <div>
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-pink">
              Usage first: the spelling you will meet
            </div>
            <p className="mb-4 max-w-prose text-[13px] leading-[1.85] text-ink/85">
              Read this sourced sample first and name what each part does. The concepts after it
              take the same code apart one idea at a time.
            </p>
            <CodeBlock
              code={lesson.hero}
              label={"Lesson " + String(lesson.id).padStart(2, "0") + " sourced sample"}
            />
            <p className="mt-3 max-w-prose text-[11px] leading-[1.8] text-muted">
              Source: {lesson.source}. Some samples are fragments from the guide rather than
              standalone programs, so copy them into a local Blood project and adapt them there.
              This site has no compiler and never runs your code.
            </p>
            <Diagram lessonId={lesson.id} />
          </div>
        ) : null}

        {step.conceptIndex !== undefined
          ? (function () {
              const section = lesson.sections[step.conceptIndex];
              const check = getInlineCheck(lesson.id, step.conceptIndex);
              return (
                <div>
                  <div className="mb-2 text-[10px] uppercase tracking-[0.14em] text-muted">
                    Concept {step.conceptIndex + 1} of {lesson.sections.length}: one idea, then
                    next
                  </div>
                  <h2 className="text-[15px] font-semibold leading-[1.4] text-white">
                    <span className="mr-2 text-pink">
                      {String(lesson.id).padStart(2, "0")}.{step.conceptIndex + 1}
                    </span>
                    {section.heading}
                  </h2>
                  <p className="mt-2.5 max-w-prose text-[13.5px] leading-[1.9] text-ink/90">
                    <Prose text={section.body} />
                  </p>
                  {section.code ? (
                    <CodeBlock
                      code={section.code}
                      lang={section.lang || "blood"}
                      className="mt-4"
                    />
                  ) : null}
                  {check ? (
                    <div className="mt-6 border-t border-hairline-soft pt-5">
                      <Quiz
                        items={[check]}
                        id={"lesson-" + lesson.id + "-concept-" + step.conceptIndex}
                        label="Quick check"
                        onAnswer={function (item, correct) {
                          recordQuizAnswer(
                            lesson.id,
                            "lesson-" + lesson.id + "-concept-" + step.conceptIndex,
                            item,
                            correct
                          );
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              );
            })()
          : null}

        {step.id === "exercise" ? (
          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-pink">
                Exercise: do it in a local project
              </span>
              <button
                type="button"
                onClick={function () {
                  setShowReference(function (value) {
                    return !value;
                  });
                }}
                aria-expanded={showReference}
                className="text-[10px] uppercase tracking-wide text-pink transition-colors hover:text-white"
              >
                {showReference ? "Hide reference sample" : "Show reference sample"}
              </button>
            </div>
            <p className="max-w-prose text-[13.5px] leading-[1.9] text-ink/90">
              <Prose text={getExercise(lesson.id) || ""} />
            </p>

            <div className="mt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={"exercise-code-" + lesson.id}
                  className="text-[10px] uppercase tracking-[0.14em] text-muted"
                >
                  Write it here: edit the sourced sample
                </label>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="sr-only" aria-live="polite">
                    {undoCode !== null ? "Draft reset to sample. Undo reset is available." : ""}
                  </span>
                  {undoCode !== null ? (
                    <button
                      type="button"
                      autoFocus
                      onClick={undoReset}
                      className="text-[10px] font-semibold uppercase tracking-wide text-pink transition-colors hover:text-white"
                    >
                      Undo reset
                    </button>
                  ) : confirmingReset ? (
                    <>
                      <span className="text-[10px] uppercase tracking-wide text-muted">
                        Replace your draft?
                      </span>
                      <button
                        type="button"
                        autoFocus
                        onClick={resetExerciseCode}
                        className="text-[10px] font-semibold uppercase tracking-wide text-pink transition-colors hover:text-white"
                      >
                        Confirm reset
                      </button>
                      <button
                        type="button"
                        onClick={function () {
                          setConfirmingReset(false);
                        }}
                        className="text-[10px] uppercase tracking-wide text-muted transition-colors hover:text-white"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={exerciseCode === lesson.hero}
                      onClick={function () {
                        setConfirmingReset(true);
                      }}
                      className="text-[10px] uppercase tracking-wide text-muted transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      Reset to sample
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={function () {
                      function done() {
                        setCodeCopied(true);
                        window.setTimeout(function () {
                          setCodeCopied(false);
                        }, 1200);
                      }
                      function fallback() {
                        const area = document.getElementById("exercise-code-" + lesson.id);
                        if (!area) return;
                        area.focus();
                        area.select();
                        try {
                          if (document.execCommand("copy")) done();
                        } catch (err) {
                          // Selection stays visible so the learner can copy manually.
                        }
                      }
                      if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(exerciseCode).then(done, fallback);
                      } else {
                        fallback();
                      }
                    }}
                    className="text-[10px] uppercase tracking-wide text-pink transition-colors hover:text-white"
                  >
                    {codeCopied ? "Copied" : "Copy my code"}
                  </button>
                </span>
              </div>
              <textarea
                id={"exercise-code-" + lesson.id}
                value={exerciseCode}
                spellCheck={false}
                rows={12}
                aria-label={"Exercise code for lesson " + lesson.id}
                aria-describedby={"exercise-code-hint-" + lesson.id}
                onChange={function (event) {
                  editExerciseCode(event.target.value);
                }}
                onKeyDown={function (event) {
                  const area = event.currentTarget;
                  if (event.key === "Escape") {
                    // Tab indents here, so Escape is the keyboard exit: move
                    // focus to the next visible control after the editor.
                    event.preventDefault();
                    const focusable = Array.prototype.slice.call(
                      document.querySelectorAll(
                        'button:not([disabled]), [href], input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'
                      )
                    ).filter(function (node) {
                      return node.getClientRects().length > 0;
                    });
                    const next = focusable[focusable.indexOf(area) + 1];
                    if (next) next.focus();
                    else area.blur();
                    return;
                  }
                  if (event.key !== "Tab") return;
                  event.preventDefault();
                  const result = applyTabIndent(
                    exerciseCode,
                    area.selectionStart,
                    area.selectionEnd,
                    event.shiftKey
                  );
                  if (!result) return;
                  editExerciseCode(result.code);
                  window.requestAnimationFrame(function () {
                    area.selectionStart = result.start;
                    area.selectionEnd = result.end;
                  });
                }}
                className="scrollbar-auto-hide w-full resize-y rounded-panel border border-hairline bg-ground px-3.5 py-3 text-[12.5px] leading-[1.8] text-ink outline-none focus:border-red/60"
              />
              <p
                id={"exercise-code-hint-" + lesson.id}
                className="mt-2 text-[10.5px] leading-[1.7] text-muted"
              >
                Tab indents, Shift+Tab outdents. Press Escape to leave the editor.
              </p>
            </div>

            <p className="mt-2 max-w-prose text-[11.5px] leading-[1.8] text-muted">
              <Prose text="No Run button, on purpose: this site has no Blood compiler, so nothing here compiles or grades your code. Copy it into a local project, run `blood check` and `blood test` there, then tick each criterion you can honestly claim." />
            </p>

            <fieldset className="mt-5">
              <legend className="text-[10px] uppercase tracking-[0.14em] text-muted">
                Self-check criteria: {ticks.length}/{lesson.checklist.length} ticked
              </legend>
              <div className="mt-2.5 space-y-2">
                {lesson.checklist.map(function (item) {
                  const ticked = ticks.indexOf(item) !== -1;
                  return (
                    <label
                      key={item}
                      className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.8] text-ink/85"
                    >
                      <input
                        type="checkbox"
                        checked={ticked}
                        onChange={function () {
                          toggleTick(item);
                        }}
                        className="mt-1.5 h-3.5 w-3.5 shrink-0 accent-[#dc1f3a]"
                      />
                      <span className="[overflow-wrap:anywhere]">
                        <Prose text={item} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {showReference ? (
              <div className="mt-5">
                <CodeBlock code={lesson.hero} label="Reference: sourced hero sample" />
                <p className="mt-2 text-[11px] leading-[1.8] text-muted">
                  Compare shape, not exact text. Your version may differ and still be right: the
                  local compiler and tests are the judge.
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {step.id === "rules" ? (
          <div>
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-yellow">
              Rules to remember
            </div>
            <ul className="space-y-2.5">
              {lesson.checklist.map(function (item) {
                return (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] leading-[1.85] text-ink/90"
                  >
                    <Check size={14} className="mt-1.5 shrink-0 text-red" aria-hidden="true" />
                    <span className="[overflow-wrap:anywhere]">
                      <Prose text={item} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {step.id === "quiz" ? (
          <Quiz
            items={lesson.quiz}
            id={"lesson-" + lesson.id + "-quiz"}
            label={"Lesson " + String(lesson.id).padStart(2, "0") + " check"}
            onAnswer={function (item, correct) {
              recordQuizAnswer(lesson.id, "lesson-" + lesson.id + "-quiz", item, correct);
            }}
          />
        ) : null}

        {step.id === "model" ? (
          <div className="space-y-6">
            <MyModel lesson={lesson} />
            <button
              type="button"
              onClick={function () {
                progress.toggle(lesson.id);
              }}
              aria-pressed={done}
              className={
                "flex w-full items-center justify-center gap-2 rounded-panel border px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors " +
                (done
                  ? "border-yellow/50 text-yellow"
                  : "border-hairline text-muted hover:border-red/60 hover:text-white")
              }
            >
              <Check size={14} />
              <span>{done ? "Marked complete" : "Mark lesson complete"}</span>
            </button>
          </div>
        ) : null}
      </div>

      <div className="lesson-bottom-bar shrink-0 border-t border-hairline px-4 pt-2 sm:px-5 lg:px-6">
        <span className="sr-only" aria-live="polite">
          Step {stepIndex + 1} of {steps.length}: {step.label},{" "}
          {stepIndex === steps.length - 1
            ? "last step"
            : steps.length - stepIndex - 1 + " steps left"}
        </span>
        <div className="grid grid-cols-2 items-center gap-2">
          <button
            type="button"
            disabled={stepIndex === 0 && !prevLesson}
            onClick={function () {
              if (stepIndex > 0) goToStep(stepIndex - 1);
              else if (prevLesson) onNavigate("/lesson/" + prevLesson.id);
            }}
            className="flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-panel border border-hairline px-3 text-[10px] uppercase tracking-wide text-muted transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:h-11"
          >
            <ArrowLeft size={12} className="shrink-0" />
            <span className="truncate">{backLabel}</span>
          </button>
          <button
            type="button"
            disabled={stepIndex === steps.length - 1 && !nextLesson}
            onClick={function () {
              if (stepIndex < steps.length - 1) goToStep(stepIndex + 1);
              else if (nextLesson) onNavigate("/lesson/" + nextLesson.id);
            }}
            className="btn btn-red flex h-9 min-w-0 items-center justify-center gap-1.5 px-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-35 sm:h-11"
          >
            <span className="truncate">{nextLabel}</span>
            <ArrowRight size={12} className="shrink-0" />
          </button>
        </div>
      </div>
    </article>
  );
}
