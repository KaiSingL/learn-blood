import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { CHEATSHEET } from "../data/cheatsheet.js";
import { LESSONS } from "../data/lessons.js";
import { RUST_DIFFS } from "../data/rules.js";
import { Kbd } from "./Kbd.jsx";

const PAGES = [
  { title: "Overview", sub: "Pre-alpha status, pitch, and course map", path: "/" },
  { title: "What is different from Rust", sub: "Views, effects, verification, refinements, zero unsafe", path: "/rules" },
  { title: "All 12 lessons", sub: "Read, check takeaways, and answer quizzes", path: "/lessons" },
  { title: "Cheatsheet", sub: "Filterable syntax table across all lessons", path: "/cheatsheet" },
];

function buildIndex() {
  const items = [];

  for (let i = 0; i < PAGES.length; i += 1) {
    const page = PAGES[i];
    items.push({
      id: "page-" + i,
      type: "page",
      badge: "Page",
      title: page.title,
      sub: page.sub,
      path: page.path,
      hay: (page.title + " " + page.sub).toLowerCase(),
    });
  }

  for (let i = 0; i < LESSONS.length; i += 1) {
    const lesson = LESSONS[i];
    const sectionText = lesson.sections
      .map(function (s) {
        return s.heading + " " + s.body;
      })
      .join(" ");
    items.push({
      id: "lesson-" + lesson.id,
      type: "lesson",
      badge: "Lesson " + String(lesson.id).padStart(2, "0"),
      title: lesson.title,
      sub: lesson.tagline,
      path: "/lesson/" + lesson.id,
      hay: (lesson.title + " " + lesson.tagline + " " + sectionText + " " + lesson.hero).toLowerCase(),
    });
  }

  for (let i = 0; i < RUST_DIFFS.length; i += 1) {
    const diff = RUST_DIFFS[i];
    items.push({
      id: "diff-" + diff.id,
      type: "diff",
      badge: "vs Rust",
      title: diff.title,
      sub: diff.tag,
      path: "/rules",
      hay: (diff.title + " " + diff.summary + " " + diff.tag).toLowerCase(),
    });
  }

  for (let i = 0; i < CHEATSHEET.length; i += 1) {
    const row = CHEATSHEET[i];
    items.push({
      id: "cheat-" + i,
      type: "cheat",
      badge: row.cat,
      title: row.syntax,
      sub: row.meaning,
      path: "/cheatsheet",
      hay: (row.syntax + " " + row.meaning + " " + row.example + " " + row.cat).toLowerCase(),
    });
  }

  return items;
}

export default function SearchPalette({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const index = useMemo(buildIndex, []);

  useEffect(
    function () {
      if (!open) return undefined;
      setQuery("");
      setActive(0);
      const timer = window.setTimeout(function () {
        if (inputRef.current) inputRef.current.focus();
      }, 10);
      return function () {
        window.clearTimeout(timer);
      };
    },
    [open]
  );

  useEffect(
    function () {
      if (!open || typeof document === "undefined") return undefined;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return function () {
        document.body.style.overflow = previous;
      };
    },
    [open]
  );

  const results = useMemo(
    function () {
      const needle = query.toLowerCase().trim();
      if (!needle) {
        return index.filter(function (item) {
          return item.type === "page" || item.id === "lesson-1" || item.id === "lesson-4" || item.id === "lesson-6";
        });
      }
      const matches = [];
      for (let i = 0; i < index.length; i += 1) {
        if (index[i].hay.indexOf(needle) !== -1) matches.push(index[i]);
        if (matches.length >= 30) break;
      }
      return matches;
    },
    [index, query]
  );

  useEffect(
    function () {
      if (active >= results.length) setActive(0);
    },
    [results.length, active]
  );

  if (!open) return null;

  function select(item) {
    onNavigate(item.path);
    onClose();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(function (value) {
        return results.length === 0 ? 0 : (value + 1) % results.length;
      });
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(function (value) {
        return results.length === 0 ? 0 : (value - 1 + results.length) % results.length;
      });
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (results[active]) select(results[active]);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-label="Search Learn Blood"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 bg-ground/85 backdrop-blur-sm"
      />
      <div className="relative mx-auto mt-[8vh] w-[min(640px,calc(100%-1.5rem))] overflow-hidden rounded-card border border-hairline-strong bg-surface shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-hairline px-4">
          <Search size={15} className="shrink-0 text-red" />
          <input
            ref={inputRef}
            value={query}
            onChange={function (event) {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search lessons, syntax, effects, views..."
            aria-label="Search"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? "search-result-" + results[active].id : undefined}
            className="h-12 min-w-0 flex-1 bg-transparent text-[13px] text-white placeholder:text-faint focus:outline-none"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div id="search-results" role="listbox" className="scrollbar-auto-hide max-h-[56vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-[12px] text-muted">
              No matches for "{query}".
            </div>
          ) : (
            results.map(function (item, position) {
              const selected = position === active;
              return (
                <button
                  key={item.id}
                  id={"search-result-" + item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={function () {
                    setActive(position);
                  }}
                  onClick={function () {
                    select(item);
                  }}
                  className={
                    "flex w-full items-start gap-3 rounded-panel px-3 py-2.5 text-left transition-colors " +
                    (selected ? "bg-panel2/75 text-white" : "text-muted hover:bg-panel/45")
                  }
                >
                  <span className="mt-0.5 w-[74px] shrink-0 rounded-[3px] border border-hairline bg-ground px-1.5 py-0.5 text-center text-[9.5px] uppercase tracking-wider text-pink">
                    {item.badge}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium text-white">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {item.sub}
                    </span>
                  </span>
                  <ArrowRight size={13} className="mt-1 shrink-0 text-faint" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-hairline px-4 py-2 text-[10px] text-muted">
          <span>Arrows navigate / Enter open / Esc close</span>
          <span>{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
