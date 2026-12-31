import { useEffect } from "react";
import { Check, Menu, Search, X } from "lucide-react";
import BloodDrop from "./BloodDrop.jsx";
import { LESSONS } from "../data/lessons.js";
import { PRIMARY_NAV, TAIL_NAV } from "../data/nav.js";
import { countDone } from "../lib/progress.js";
import { navigate } from "../lib/router.js";
import { Kbd } from "./Kbd.jsx";
import { ProgressBar } from "./PageHeader.jsx";

export default function MobileNav({ open, onOpen, onClose, route, progress, onOpenPalette, onResetAll }) {
  useEffect(
    function () {
      if (!open || typeof document === "undefined") return undefined;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      function onKey(event) {
        if (event.key === "Escape") onClose();
      }
      window.addEventListener("keydown", onKey);
      return function () {
        document.body.style.overflow = previous;
        window.removeEventListener("keydown", onKey);
      };
    },
    [open, onClose]
  );

  const lessonIds = LESSONS.map(function (lesson) {
    return lesson.id;
  });
  const done = countDone(progress.completed, lessonIds);

  function go(path) {
    onClose();
    navigate(path);
  }

  return (
    <>
      <header
        className="sticky top-0 z-30 flex shrink-0 items-center justify-between border-b border-hairline bg-ground px-4 lg:hidden"
        style={{
          height: "calc(2.75rem + var(--safe-top))",
          paddingTop: "var(--safe-top)",
        }}
      >
        <a href="#/" className="flex items-center gap-2.5" aria-label="Learn Blood home">
          <BloodDrop className="h-5 w-5" />
          <span className="wordmark text-[16px] text-white">LEARN BLOOD</span>
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Search course"
            className="btn h-9 w-9"
          >
            <Search size={15} />
          </button>
          <button
            type="button"
            onClick={onOpen}
            aria-label="Open navigation menu"
            aria-expanded={open}
            className="btn h-9 w-9"
          >
            <Menu size={16} />
          </button>
        </div>
      </header>

      {open ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Course navigation"
        >
          <button
            type="button"
            className="anim-fade-in absolute inset-0 bg-ground/90 backdrop-blur-[2px]"
            aria-label="Close navigation menu"
            onClick={onClose}
          />
          <div
            className="anim-slide-in-left relative flex h-full w-[min(320px,88vw)] flex-col scrollbar-auto-hide overflow-y-auto border-r border-hairline bg-ground"
            style={{
              paddingTop: "var(--safe-top)",
              paddingBottom: "calc(2.5rem + var(--safe-bottom))",
            }}
          >
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-hairline px-4">
              <span className="wordmark text-[16px] text-white">LEARN BLOOD</span>
              <button
                type="button"
                onClick={onClose}
                className="btn h-9 w-9"
                aria-label="Close navigation menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="px-4 pt-4">
              <button
                type="button"
                onClick={function () {
                  onClose();
                  onOpenPalette();
                }}
                className="flex h-10 w-full items-center gap-2 rounded-panel border border-hairline bg-surface px-3 text-[12px] text-muted"
              >
                <Search size={14} />
                <span>Search lessons</span>
                <span className="ml-auto">
                  <Kbd mod="K" />
                </span>
              </button>
            </div>

            <nav className="px-4 py-4" aria-label="Course">
              <div className="grid grid-cols-2 gap-2">
                {PRIMARY_NAV.concat(TAIL_NAV).map(function (item) {
                  const active = route.path === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={function () {
                        go(item.path);
                      }}
                      className={
                        "h-10 rounded-panel border text-[11px] uppercase tracking-[0.08em] " +
                        (active
                          ? "border-red/60 bg-panel2/70 text-white"
                          : "border-hairline bg-surface text-muted")
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="mb-2 mt-5 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.14em] text-muted">Lessons</span>
                <span className="text-[10px] text-faint">{LESSONS.length}</span>
              </div>

              <div className="space-y-1.5">
                {LESSONS.map(function (lesson) {
                  const active = route.path === "/lesson" && Number(route.param) === lesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={function () {
                        go("/lesson/" + lesson.id);
                      }}
                      className={
                        "flex w-full items-center gap-3 rounded-panel border px-3 py-2.5 text-left " +
                        (active
                          ? "border-red/60 bg-panel2/70 text-white"
                          : "border-hairline-soft bg-surface text-ink")
                      }
                    >
                      <span className="w-6 text-[11px] text-pink">
                        {String(lesson.id).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[12.5px]">{lesson.title}</span>
                      {progress.isDone(lesson.id) ? (
                        <Check size={13} className="shrink-0 text-yellow" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-hairline-soft pt-3">
                <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em]">
                  <span className="text-muted">Progress</span>
                  <span className="text-ink">
                    {done} / {LESSONS.length}
                  </span>
                </div>
                <ProgressBar value={done} total={LESSONS.length} label="Lessons completed" />
                {onResetAll ? (
                  <button
                    type="button"
                    onClick={function () {
                      onResetAll();
                      onClose();
                    }}
                    className="mt-2.5 text-[10px] uppercase tracking-wider text-muted transition-colors hover:text-white"
                    aria-label="Reset all progress, answers, models, and reviews"
                  >
                    Reset all
                  </button>
                ) : null}
              </div>
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
