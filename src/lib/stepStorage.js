// Per-lesson focused-step position, persisted so reopening a lesson lands
// on the step the learner left. Pure helpers first, storage second.

export const STEP_STORAGE_KEY = "learnblood.lesson-step.v1";
export const EXERCISE_STORAGE_KEY = "learnblood.exercise-check.v1";
export const EXERCISE_CODE_STORAGE_KEY = "learnblood.exercise-code.v1";

export function parseStepMap(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    Object.keys(parsed).forEach(function (key) {
      const value = Number(parsed[key]);
      if (/^\d+$/.test(key) && Number.isFinite(value) && value >= 0) {
        clean[key] = Math.floor(value);
      }
    });
    return clean;
  } catch (err) {
    return {};
  }
}

export function clampStep(value, total) {
  const index = Number(value);
  if (!Number.isFinite(index) || total <= 0) return 0;
  return Math.min(Math.max(Math.floor(index), 0), total - 1);
}

export function readStep(storage, lessonId, total) {
  try {
    return clampStep(parseStepMap(storage.getItem(STEP_STORAGE_KEY))[String(lessonId)], total);
  } catch (err) {
    return 0;
  }
}

export function writeStep(storage, lessonId, index) {
  try {
    const map = parseStepMap(storage.getItem(STEP_STORAGE_KEY));
    map[String(lessonId)] = index;
    storage.setItem(STEP_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch (err) {
    return false;
  }
}

export function clearStepStorage(storage) {
  try {
    storage.removeItem(STEP_STORAGE_KEY);
    storage.removeItem(EXERCISE_STORAGE_KEY);
    storage.removeItem(EXERCISE_CODE_STORAGE_KEY);
    return true;
  } catch (err) {
    return false;
  }
}

// Exercise self-checks: which criteria the learner ticked, per lesson.
// This is a self-report only. Nothing here compiles or grades Blood code.
export function parseExerciseChecks(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    Object.keys(parsed).forEach(function (key) {
      const list = parsed[key];
      if (!Array.isArray(list)) return;
      const ticks = list.filter(function (item) {
        return typeof item === "string" && item.length > 0;
      });
      if (ticks.length > 0) clean[key] = ticks;
    });
    return clean;
  } catch (err) {
    return {};
  }
}

export function readExerciseChecks(storage, lessonId) {
  try {
    return parseExerciseChecks(storage.getItem(EXERCISE_STORAGE_KEY))[String(lessonId)] || [];
  } catch (err) {
    return [];
  }
}

export function writeExerciseChecks(storage, lessonId, ticks) {
  try {
    const map = parseExerciseChecks(storage.getItem(EXERCISE_STORAGE_KEY));
    if (ticks.length === 0) delete map[String(lessonId)];
    else map[String(lessonId)] = ticks;
    storage.setItem(EXERCISE_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch (err) {
    return false;
  }
}

// Exercise code draft: the learner edits the sourced sample in place inside
// the Exercise step. The draft persists per lesson. It is never compiled or
// graded here, because this site has no Blood compiler. An empty string is
// a real saved draft (the learner cleared the editor), distinct from absent.
export function parseExerciseCode(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    Object.keys(parsed).forEach(function (key) {
      if (/^\d+$/.test(key) && typeof parsed[key] === "string") clean[key] = parsed[key];
    });
    return clean;
  } catch (err) {
    return {};
  }
}

export function readExerciseCode(storage, lessonId) {
  try {
    const map = parseExerciseCode(storage.getItem(EXERCISE_CODE_STORAGE_KEY));
    return Object.prototype.hasOwnProperty.call(map, String(lessonId))
      ? map[String(lessonId)]
      : null;
  } catch (err) {
    return null;
  }
}

export function writeExerciseCode(storage, lessonId, code) {
  try {
    const map = parseExerciseCode(storage.getItem(EXERCISE_CODE_STORAGE_KEY));
    map[String(lessonId)] = code;
    storage.setItem(EXERCISE_CODE_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch (err) {
    return false;
  }
}
