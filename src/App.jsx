import { useEffect, useState } from "react";
import Cheatsheet from "./components/Cheatsheet.jsx";
import Footer from "./components/Footer.jsx";
import Lessons from "./components/Lessons.jsx";
import MobileNav from "./components/MobileNav.jsx";
import Overview from "./components/Overview.jsx";
import Rules from "./components/Rules.jsx";
import SearchPalette from "./components/SearchPalette.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { getLesson } from "./data/lessons.js";
import { clearLearningLoop } from "./lib/learningLoop.js";
import { clearQuizStorage, QUIZ_RESET_EVENT } from "./lib/quizStorage.js";
import { clearStepStorage } from "./lib/stepStorage.js";
import { navigate, routeKey, useRoute } from "./lib/router.js";
import { installScrollbarReveal } from "./lib/scrollbars.js";
import { useProgress } from "./lib/useProgress.js";

const TITLES = {
  "/": "Learn Blood: Memory-Safe Systems with Typed Effects",
  "/rules": "Blood vs Rust | Learn Blood",
  "/lessons": "Lessons | Learn Blood",
  "/cheatsheet": "Cheatsheet | Learn Blood",
};

function isTyping(target) {
  if (!target) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable === true
  );
}

export default function App() {
  const route = useRoute();
  const progress = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const key = routeKey(route);

  useEffect(
    function () {
      setMenuOpen(false);
    },
    [route.path, route.param]
  );

  useEffect(
    function () {
      if (typeof document === "undefined") return;
      if (route.path === "/lesson" && route.param) {
        const lesson = getLesson(route.param);
        document.title = lesson ? lesson.title + " | Learn Blood" : "Lesson | Learn Blood";
      } else {
        if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
        document.title = TITLES[route.path] || TITLES["/"];
      }
    },
    [key]
  );

  useEffect(function () {
    if (typeof window === "undefined") return undefined;
    return installScrollbarReveal(window);
  }, []);

  useEffect(function () {
    if (typeof window === "undefined") return undefined;
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && (event.key === "k" || event.key === "K")) {
        event.preventDefault();
        setPaletteOpen(function (value) {
          return !value;
        });
        return;
      }
      if (event.key === "/" && !isTyping(event.target)) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return function () {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function resetAll() {
    progress.reset();
    if (typeof window !== "undefined") {
      clearQuizStorage(window.localStorage);
      clearLearningLoop(window.localStorage);
      clearStepStorage(window.localStorage);
      window.dispatchEvent(new Event(QUIZ_RESET_EVENT));
    }
  }

  function focusMain() {
    if (typeof document === "undefined") return;
    const main = document.getElementById("main");
    if (main) main.focus();
  }

  function page() {
    if (route.path === "/rules") {
      return <Rules />;
    }
    if (route.path === "/lessons" || route.path === "/lesson") {
      return <Lessons route={route} progress={progress} onNavigate={navigate} />;
    }
    if (route.path === "/cheatsheet") {
      return <Cheatsheet />;
    }
    return <Overview progress={progress} />;
  }

  const lessonRoute = route.path === "/lesson" || route.path === "/lessons";

  return (
    <div
      className={
        "min-h-dvh bg-ground text-ink antialiased" +
        (lessonRoute ? " h-dvh overflow-hidden" : "")
      }
    >
      <button
        type="button"
        onClick={focusMain}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-panel focus:bg-red focus:px-3 focus:py-2 focus:text-[12px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </button>

      <Sidebar
        route={route}
        progress={progress}
        onOpenPalette={function () {
          setPaletteOpen(true);
        }}
        onResetAll={resetAll}
      />

      <MobileNav
        open={menuOpen}
        onOpen={function () {
          setMenuOpen(true);
        }}
        onClose={function () {
          setMenuOpen(false);
        }}
        route={route}
        progress={progress}
        onOpenPalette={function () {
          setPaletteOpen(true);
        }}
        onResetAll={resetAll}
      />

      <div
        className={
          "lg:ml-[260px]" +
          (lessonRoute ? " h-[calc(100dvh_-_2.75rem_-_var(--safe-top))] lg:h-dvh" : "")
        }
      >
        <main
          id="main"
          tabIndex={-1}
          className={
            lessonRoute
              ? "mx-auto h-full max-w-[860px] px-0 py-0 focus:outline-none sm:px-4 sm:py-5 lg:px-10 lg:py-8"
              : "main-gutter mx-auto max-w-[860px] py-8 focus:outline-none lg:py-12"
          }
        >
          {page()}
          {route.path === "/" ? <Footer /> : null}
        </main>
      </div>

      <SearchPalette
        open={paletteOpen}
        onClose={function () {
          setPaletteOpen(false);
        }}
        onNavigate={navigate}
      />
    </div>
  );
}
