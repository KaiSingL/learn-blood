import { Check, Search } from "lucide-react";
import { LESSONS } from "../data/lessons.js";
import { PRIMARY_NAV, TAIL_NAV } from "../data/nav.js";
import { countDone } from "../lib/progress.js";
import { navigate } from "../lib/router.js";
import { Kbd } from "./Kbd.jsx";
import { ProgressBar } from "./PageHeader.jsx";

function NavItem({ item, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={
        "flex w-full items-center justify-between gap-2 rounded-panel border px-3 py-2 text-left transition-colors " +
        (active
          ? "border-red/60 bg-panel2/60 text-white"
          : "border-transparent text-muted hover:border-hairline hover:bg-panel/40 hover:text-ink")
      }
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={"text-[10px] " + (active ? "text-red" : "text-faint")}>{item.num}</span>
        <span className="truncate text-[12.5px] font-medium">{item.label}</span>
      </span>
      {active ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red" /> : null}
    </button>
  );
}

export default function Sidebar({ route, progress, onOpenPalette, onResetAll }) {
  const lessonIds = LESSONS.map(function (lesson) {
    return lesson.id;
  });
  const done = countDone(progress.completed, lessonIds);
  const activeLesson = route.path === "/lesson" ? Number(route.param) : null;

  return (
    <aside className="fixed left-0 top-0 z-20 hidden h-dvh w-[260px] flex-col border-r border-hairline bg-ground lg:flex">
      <a
        href="#/"
        className="flex h-16 shrink-0 items-center gap-3 border-b border-hairline px-5"
        aria-label="Learn Blood home"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-red text-[13px] font-bold text-white">
          B
        </span>
        <span>
          <span className="wordmark block text-[19px] leading-none text-white">LEARN BLOOD</span>
          <span className="mt-[3px] block text-[9.5px] uppercase tracking-[0.16em] text-pink">
            pre-alpha course
          </span>
        </span>
      </a>

      <div className="px-3 pt-4">
        <button
          type="button"
          onClick={onOpenPalette}
          className="flex h-9 w-full items-center justify-between rounded-panel border border-hairline bg-surface px-3 text-[11px] text-muted transition-colors hover:border-hairline-strong hover:text-white"
          aria-label="Search the course"
        >
          <span className="flex items-center gap-2">
            <Search size={13} />
            Search
          </span>
          <Kbd mod="K" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Course">
        <div className="space-y-1">
          {PRIMARY_NAV.map(function (item) {
            return (
              <NavItem
                key={item.path}
                item={item}
                active={route.path === item.path}
                onClick={function () {
                  navigate(item.path);
                }}
              />
            );
          })}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between px-3">
            <button
              type="button"
              onClick={function () {
                navigate("/lessons");
              }}
              className="text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-white"
            >
              Lessons
            </button>
            <span className="text-[10px] text-faint">{LESSONS.length}</span>
          </div>

          <div className="space-y-0.5">
            {LESSONS.map(function (lesson) {
              const active = activeLesson === lesson.id;
              const complete = progress.isDone(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={function () {
                    navigate("/lesson/" + lesson.id);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={
                    "flex w-full items-center gap-2.5 rounded-panel border px-2.5 py-1.5 text-left transition-colors " +
                    (active
                      ? "border-red/60 bg-panel2/60 text-white"
                      : "border-transparent text-muted hover:border-hairline-soft hover:bg-panel/35 hover:text-ink")
                  }
                >
                  <span className={"w-5 shrink-0 text-[10.5px] " + (active ? "text-red" : "text-faint")}>
                    {String(lesson.id).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.35]">
                    {lesson.title}
                  </span>
                  {complete ? <Check size={12} className="shrink-0 text-yellow" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 space-y-1 border-t border-hairline-soft pt-4">
          {TAIL_NAV.map(function (item) {
            return (
              <NavItem
                key={item.path}
                item={item}
                active={route.path === item.path}
                onClick={function () {
                  navigate(item.path);
                }}
              />
            );
          })}
        </div>

        <div className="mt-5 rounded-panel border border-hairline bg-panel/45 p-3">
          <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em]">
            <span className="text-muted">Progress</span>
            <span className="text-ink">
              {done} / {LESSONS.length}
            </span>
          </div>
          <ProgressBar value={done} total={LESSONS.length} label="Lessons completed" />
          <div className="mt-2.5 flex items-center justify-between text-[10px]">
            <span className="text-faint">
              {done === LESSONS.length ? "All lessons done" : "Track as you read"}
            </span>
            {done > 0 ? (
              <button
                type="button"
                onClick={onResetAll}
                className="uppercase tracking-wider text-muted transition-colors hover:text-red"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
      </nav>
    </aside>
  );
}
