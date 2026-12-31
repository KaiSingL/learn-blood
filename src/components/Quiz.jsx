import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { shuffleQuizItems } from "../lib/quizShuffle.js";
import { QUIZ_RESET_EVENT, readQuizStorage, writeQuizStorage } from "../lib/quizStorage.js";
import { Prose } from "../lib/prose.jsx";

// A quiz, mystery, or inline check. Choices are shuffled deterministically
// so the correct answer is not always in the same slot. Stored picks live
// under a "-shuffled-v1" id: pre-shuffle indices pointed at the unshuffled
// order, so carrying them over would mark the wrong choice as picked.
export default function Quiz({ items: sourceItems, id, label = "Predict / spot it", onAnswer }) {
  const items = useMemo(
    function () {
      return shuffleQuizItems(sourceItems, (id || label) + "");
    },
    [sourceItems, id, label]
  );
  const storageId = id ? id + "-shuffled-v1" : id;
  const [picked, setPicked] = useState(function () {
    if (!storageId || typeof window === "undefined") return {};
    const stored = readQuizStorage(window.localStorage);
    return stored[storageId] || {};
  });

  useEffect(
    function () {
      if (!storageId || typeof window === "undefined") return undefined;
      function reread() {
        const stored = readQuizStorage(window.localStorage);
        setPicked(stored[storageId] || {});
      }
      window.addEventListener(QUIZ_RESET_EVENT, reread);
      return function () {
        window.removeEventListener(QUIZ_RESET_EVENT, reread);
      };
    },
    [storageId]
  );

  function writeThrough(next) {
    setPicked(next);
    if (!storageId || typeof window === "undefined") return;
    const all = readQuizStorage(window.localStorage);
    if (Object.keys(next).length === 0) {
      delete all[storageId];
    } else {
      all[storageId] = next;
    }
    writeQuizStorage(window.localStorage, all);
  }

  function choose(questionIndex, choiceIndex) {
    if (picked[questionIndex] !== undefined) return;
    const next = Object.assign({}, picked);
    next[questionIndex] = choiceIndex;
    writeThrough(next);
    if (onAnswer) {
      onAnswer(items[questionIndex], choiceIndex === items[questionIndex].answer, questionIndex);
    }
  }

  function reset() {
    writeThrough({});
  }

  const answeredCount = Object.keys(picked).length;
  let correctCount = 0;
  for (let i = 0; i < items.length; i += 1) {
    if (picked[i] === items[i].answer) correctCount += 1;
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-red" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
            {label}
          </span>
        </div>
        <span className="text-[10.5px] text-muted">
          {answeredCount}/{items.length}
          {answeredCount > 0 ? " / " + correctCount + " right" : ""}
        </span>
      </div>

      <div className="space-y-6">
        {items.map(function (item, qIndex) {
          const selected = picked[qIndex];
          const revealed = selected !== undefined;
          const correct = selected === item.answer;

          return (
            <div key={qIndex} role="group" aria-label={"Question " + (qIndex + 1)}>
              <p className="max-w-prose text-[13.5px] leading-[1.85] text-ink [overflow-wrap:anywhere]">
                <span className="mr-2 text-pink">{String(qIndex + 1).padStart(2, "0")}.</span>
                <Prose text={item.q} />
              </p>

              <div className="mt-3 space-y-2">
                {item.choices.map(function (choice, cIndex) {
                  const isAnswer = cIndex === item.answer;
                  const isPicked = selected === cIndex;
                  let tone =
                    "border-hairline bg-surface text-muted hover:border-hairline-strong hover:text-white";
                  if (revealed && isAnswer) {
                    tone = "border-yellow/50 bg-panel2/80 text-yellow";
                  } else if (revealed && isPicked) {
                    tone = "border-red bg-red/15 text-pink";
                  } else if (revealed) {
                    tone = "border-hairline-soft bg-ground text-faint";
                  }

                  return (
                    <button
                      key={cIndex}
                      type="button"
                      disabled={revealed}
                      aria-pressed={isPicked}
                      onClick={function () {
                        choose(qIndex, cIndex);
                      }}
                      className={
                        "flex w-full items-start gap-2.5 rounded-panel border px-3 py-2.5 text-left text-[12.5px] leading-[1.75] transition-colors [overflow-wrap:anywhere] disabled:cursor-default " +
                        tone
                      }
                    >
                      <span className="mt-0.5 shrink-0 text-[10px] opacity-70">
                        {String.fromCharCode(65 + cIndex)}
                      </span>
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <Prose text={choice} />
                      </span>
                      {revealed && isAnswer ? (
                        <Check size={13} className="ml-auto mt-1 shrink-0 text-yellow" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {revealed ? (
                <p
                  role="status"
                  className={
                    "mt-3 max-w-prose text-[12px] leading-[1.85] [overflow-wrap:anywhere] " +
                    (correct ? "text-yellow" : "text-pink")
                  }
                >
                  {correct ? "Correct. " : "Not quite. "}
                  <Prose text={item.why} />
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {answeredCount > 0 ? (
        <button
          type="button"
          onClick={reset}
          className="mt-4 text-[10.5px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-white"
        >
          {answeredCount === items.length ? "Try again" : "Reset answers"}
        </button>
      ) : null}
    </div>
  );
}
