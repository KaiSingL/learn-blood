import { useEffect } from "react";
import { LESSONS } from "../data/lessons.js";
import { countDone } from "../lib/progress.js";
import LessonCard from "./LessonCard.jsx";
import { PageHeader, ProgressBar } from "./PageHeader.jsx";

export default function Lessons({ route, progress, onNavigate }) {
  const lessonId = route.path === "/lesson" && route.param ? Number(route.param) : null;

  useEffect(
    function () {
      if (lessonId === null || typeof document === "undefined") return;
      const node = document.getElementById("lesson-" + lessonId);
      if (node && typeof node.scrollIntoView === "function") {
        node.scrollIntoView({ behavior: "auto", block: "start" });
      }
    },
    [lessonId]
  );

  const ids = LESSONS.map(function (lesson) {
    return lesson.id;
  });
  const done = countDone(progress.completed, ids);

  function toggle(lesson) {
    if (lessonId === lesson.id) {
      onNavigate("/lessons");
      return;
    }
    onNavigate("/lesson/" + lesson.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow={"Section 02 / " + LESSONS.length + " lessons"}
        title="Blood, step by step"
        subtitle="Each lesson shows real code from blood-lang.org or the Blood guide, a short breakdown, a takeaway list, and a predict/spot-it check. Code blocks are read-only with Copy."
        aside={
          <div className="w-full rounded-panel border border-hairline bg-panel/45 p-3 lg:w-[220px]">
            <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em]">
              <span className="text-muted">Completed</span>
              <span className="text-white">
                {done} / {LESSONS.length}
              </span>
            </div>
            <ProgressBar value={done} total={LESSONS.length} label="Lessons completed" />
            <div className="mt-2 text-[10px] text-faint">
              {done === LESSONS.length ? "Every lesson checked off" : "Select a card to open"}
            </div>
          </div>
        }
      />

      <div className="space-y-3">
        {LESSONS.map(function (lesson, index) {
          return (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              expanded={lessonId === lesson.id}
              onToggle={function () {
                toggle(lesson);
              }}
              progress={progress}
              onNavigate={onNavigate}
              isFirst={index === 0}
              isLast={index === LESSONS.length - 1}
            />
          );
        })}
      </div>
    </div>
  );
}
