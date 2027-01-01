import { useEffect } from "react";
import { LESSONS } from "../data/lessons.js";
import { countDone } from "../lib/progress.js";
import LessonCard from "./LessonCard.jsx";

// One lesson per page. Switching lessons belongs to the desktop sidebar and
// the mobile menu, so the reading surface never carries all 12 cards and
// there is no section header above the lesson. Course progress is merged
// into the lesson title header inside LessonCard, not a separate row here,
// so the card starts at the top and the content keeps that height.
export default function Lessons({ route, progress, onNavigate }) {
  const requestedId = route.path === "/lesson" && route.param ? Number(route.param) : null;
  const requested = LESSONS.find(function (lesson) {
    return lesson.id === requestedId;
  });
  const firstIncomplete = LESSONS.find(function (lesson) {
    return !progress.isDone(lesson.id);
  });
  const lesson = requested || firstIncomplete || LESSONS[0];
  const index = LESSONS.indexOf(lesson);
  const done = countDone(
    progress.completed,
    LESSONS.map(function (item) {
      return item.id;
    })
  );

  useEffect(
    function () {
      if (!requested) onNavigate("/lesson/" + lesson.id);
    },
    [requested, lesson.id, onNavigate]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1">
        <LessonCard
          key={lesson.id}
          lesson={lesson}
          progress={progress}
          courseDone={done}
          courseTotal={LESSONS.length}
          onNavigate={onNavigate}
          prevLesson={index > 0 ? LESSONS[index - 1] : null}
          nextLesson={index < LESSONS.length - 1 ? LESSONS[index + 1] : null}
        />
      </div>
    </div>
  );
}
