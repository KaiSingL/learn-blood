import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, Check, ChevronRight, ExternalLink, Terminal } from "lucide-react";
import { CHEATSHEET } from "../data/cheatsheet.js";
import { LESSONS } from "../data/lessons.js";
import { OVERVIEW_BULLETS } from "../data/rules.js";
import { dueReviews, readLearningLoop } from "../lib/learningLoop.js";
import { countDone } from "../lib/progress.js";
import { Prose } from "../lib/prose.jsx";
import { QUIZ_RESET_EVENT } from "../lib/quizStorage.js";
import { navigate } from "../lib/router.js";
import CodeBlock from "./CodeBlock.jsx";
import { ReviewQueue } from "./LearningLoop.jsx";
import { ProgressBar } from "./PageHeader.jsx";

const HERO_SNIPPET = `fn save_note(path: str, body: [u8]) -> u64
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError } {
    let ts = std.sys.Clock.now()
    std.sys.Fs.write_atomic(path, body)?
    ts
}`;

export default function Overview({ progress }) {
  const ids = LESSONS.map(function (lesson) {
    return lesson.id;
  });
  const done = countDone(progress.completed, ids);
  // Lifted review state: grading in the queue below updates this count and
  // the Review now button in the same render, instead of leaving a stale
  // count pointing at a queue that no longer exists.
  const [loopState, setLoopState] = useState(function () {
    if (typeof window === "undefined") return { models: {}, reviews: [] };
    return readLearningLoop(window.localStorage);
  });
  useEffect(function () {
    function reread() {
      setLoopState(readLearningLoop(window.localStorage));
    }
    window.addEventListener(QUIZ_RESET_EVENT, reread);
    return function () {
      window.removeEventListener(QUIZ_RESET_EVENT, reread);
    };
  }, []);
  const dueCount = dueReviews(loopState).length;
  const next = (function () {
    for (let i = 0; i < LESSONS.length; i += 1) {
      if (!progress.isDone(LESSONS[i].id)) return LESSONS[i];
    }
    return LESSONS[0];
  })();

  return (
    <div className="space-y-10 lg:space-y-14">
      <section className="border-b border-hairline pb-9">
        <div className="eyebrow mb-5 flex items-center gap-2.5">
          <span className="rule" />
          <span>Course 00 / Overview</span>
        </div>

        <h1 className="wordmark text-[48px] leading-[0.94] text-white sm:text-[64px]">
          Learn <span className="text-red">Blood</span>
        </h1>

        <p className="mt-5 max-w-[58ch] text-[14.5px] leading-[1.85] text-ink/90 lg:text-[15.5px]">
          A fast systems language for building anything: memory-safe with typed effects and
          built-in verification, no garbage collector, and a native UI library.
        </p>

        <div
          role="note"
          aria-label="Pre-alpha status"
          className="mt-6 rounded-panel border border-red/50 bg-panel2/55 px-4 py-3.5"
        >
          <div className="flex flex-wrap items-start gap-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red" />
            <div className="min-w-0 flex-1 space-y-1.5 text-[12px] leading-[1.8]">
              <p className="font-semibold text-white">
                Early pre-alpha: not for production.
              </p>
              <p className="text-ink/85">
                Blood has no backward compatibility before 1.0, and its cryptography and TLS are
                unaudited. Follow official status and compiler releases at{" "}
                <a
                  href="https://blood-lang.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-pink underline underline-offset-2 hover:text-white"
                >
                  blood-lang.org
                  <ExternalLink size={11} />
                </a>{" "}
                and{" "}
                <a
                  href="https://github.com/anomalyco/blood"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-pink underline underline-offset-2 hover:text-white"
                >
                  github.com/anomalyco/blood
                  <ExternalLink size={11} />
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-panel border border-hairline p-4">
            <div className="text-[22px] font-bold leading-none text-white">{LESSONS.length}</div>
            <div className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">Lessons</div>
          </div>
          <div className="rounded-panel border border-hairline p-4">
            <div className="text-[22px] font-bold leading-none text-white">{CHEATSHEET.length}</div>
            <div className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">
              Syntax rows
            </div>
          </div>
          <div className="rounded-panel border border-hairline p-4">
            <div className="text-[22px] font-bold leading-none text-red">0</div>
            <div className="mt-2 text-[10px] uppercase tracking-[0.12em] text-muted">
              GC / lifetimes
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-panel border border-hairline p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.14em] text-muted">
                {dueCount > 0
                  ? "Your next two minutes"
                  : done === 0
                    ? "Start at lesson 01"
                    : done === LESSONS.length
                      ? "All lessons marked complete"
                      : "Continue reading"}
              </div>
              <div className="mt-1 truncate text-[13px] font-medium text-white">
                {dueCount > 0
                  ? "Retrieve " +
                    dueCount +
                    (dueCount === 1 ? " memory" : " memories") +
                    " before rereading."
                  : String(next.id).padStart(2, "0") +
                    ". " +
                    next.title +
                    ": mystery first, predict, then read."}
              </div>
            </div>
            <button
              type="button"
              onClick={function () {
                if (dueCount > 0) {
                  const queue = document.getElementById("review-queue");
                  if (queue) queue.scrollIntoView({ behavior: "smooth", block: "start" });
                } else {
                  navigate("/lesson/" + next.id);
                }
              }}
              className="btn btn-red h-9 shrink-0 px-4"
            >
              <span>{dueCount > 0 ? "Review now" : done === 0 ? "Start course" : "Continue"}</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={done} total={LESSONS.length} label="Lessons completed" />
            <span className="shrink-0 text-[10.5px] text-muted">
              {done}/{LESSONS.length}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-panel border border-hairline-soft px-3.5 py-2.5 text-[11.5px] leading-[1.8] text-muted">
          <Terminal size={14} className="mt-0.5 shrink-0 text-purple" />
          <p>
            <Prose text="There is no in-browser Blood compiler. Reference code blocks are read-only with a Copy button so you can paste them into a local project (`blood new hello && blood test`). The Exercise step has an editable draft editor, but nothing here compiles or grades it." />
          </p>
        </div>
      </section>

      <ReviewQueue state={loopState} onStateChange={setLoopState} />

      <section className="space-y-5 border-b border-hairline pb-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow mb-2 flex items-center gap-2.5">
              <span className="rule" />
              <span>Mental model</span>
            </div>
            <h2 className="wordmark text-[28px] leading-none text-white lg:text-[34px]">
              What is different from Rust
            </h2>
          </div>
          <button
            type="button"
            onClick={function () {
              navigate("/rules");
            }}
            className="btn h-8 px-3"
          >
            <span>Full comparison</span>
            <ArrowRight size={12} />
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <ul className="divide-y divide-hairline-soft border-y border-hairline">
            {OVERVIEW_BULLETS.map(function (item) {
              return (
                <li key={item.label} className="px-4 py-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-pink">
                    {item.label}
                  </div>
                  <p className="mt-1 text-[12.5px] leading-[1.8] text-ink/85">
                    <Prose text={item.text} />
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="space-y-3">
            <CodeBlock label="Effects + failures in one signature" code={HERO_SNIPPET} />
            <div className="rounded-panel border border-hairline p-4 text-[12px] leading-[1.85] text-muted">
              <div className="mb-1 text-[10px] uppercase tracking-[0.14em] text-yellow">
                Platforms
              </div>
              <p>
                <Prose text="Blood compiles to native code on macOS (Apple Silicon) and Linux, and to WebAssembly for the browser. Its `pkg/ui` library runs the same app code on macOS, Linux, and in the browser (`ui.web`)." />
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow mb-2 flex items-center gap-2.5">
              <span className="rule" />
              <span>Curriculum</span>
            </div>
            <h2 className="wordmark text-[28px] leading-none text-white lg:text-[34px]">
              {LESSONS.length} lessons, from hello to SIMD
            </h2>
          </div>
          <button
            type="button"
            onClick={function () {
              navigate("/lessons");
            }}
            className="btn h-8 px-3"
          >
            <span>All lessons</span>
            <ArrowRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {LESSONS.map(function (lesson) {
            const complete = progress.isDone(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={function () {
                  navigate("/lesson/" + lesson.id);
                }}
                className="group flex items-start gap-3 rounded-panel border border-hairline p-3.5 text-left transition-colors hover:border-red/60"
              >
                <span
                  className={
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border text-[10.5px] font-semibold " +
                    (complete
                      ? "border-yellow/50 bg-panel2 text-yellow"
                      : "border-hairline bg-ground text-pink")
                  }
                >
                  {complete ? <Check size={12} /> : String(lesson.id).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-white">
                    {lesson.title}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-[11.5px] leading-[1.7] text-muted">
                    {lesson.tagline}
                  </span>
                </span>
                <ChevronRight
                  size={14}
                  className="mt-1 shrink-0 text-faint transition-colors group-hover:text-pink"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
