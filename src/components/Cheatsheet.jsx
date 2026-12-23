import { useState } from "react";
import {
  CHEATSHEET,
  CHEATSHEET_CATEGORIES,
  filterCheatsheet,
} from "../data/cheatsheet.js";
import { Prose } from "../lib/prose.jsx";
import { navigate } from "../lib/router.js";
import { PageHeader } from "./PageHeader.jsx";

export default function Cheatsheet() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const rows = filterCheatsheet(query, category);

  return (
    <div>
      <PageHeader
        eyebrow="Section 03 / Cheatsheet"
        title="Syntax reference"
        subtitle="Types, views, errors, effects, testing, derives, concurrency, and SIMD patterns gathered from the 12 lessons."
        aside={
          <div className="flex w-full items-center gap-2 lg:w-[340px]">
            <div className="relative min-w-0 flex-1">
              <input
                value={query}
                onChange={function (event) {
                  setQuery(event.target.value);
                }}
                placeholder="Filter: view, needs, where, race..."
                aria-label="Filter cheatsheet"
                className="h-9 w-full rounded-panel border border-hairline bg-surface px-3 pr-10 text-[12px] text-ink placeholder:text-faint focus:border-red focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted">
                {rows.length}
              </span>
            </div>
            <button
              type="button"
              onClick={function () {
                setQuery("");
                setCategory("all");
              }}
              className="btn h-9 shrink-0 px-3"
            >
              Clear
            </button>
          </div>
        }
      />

      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        {CHEATSHEET_CATEGORIES.map(function (item) {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={function () {
                setCategory(item);
              }}
              aria-pressed={active}
              className={
                "shrink-0 rounded-panel border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.1em] transition-colors " +
                (active
                  ? "border-red bg-red text-white"
                  : "border-hairline bg-surface text-muted hover:border-hairline-strong hover:text-white")
              }
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-panel border border-hairline bg-surface md:block">
        <div className="grid grid-cols-[1.15fr_1.4fr_1.1fr_64px] items-center border-b border-hairline bg-panel/60 px-4 py-2.5 text-[10px] uppercase tracking-[0.14em] text-muted">
          <div>Syntax</div>
          <div>Meaning</div>
          <div>Example</div>
          <div className="text-right">Lesson</div>
        </div>
        <div className="divide-y divide-hairline-soft">
          {rows.map(function (row, index) {
            return (
              <div
                key={row.syntax + index}
                className="grid grid-cols-[1.15fr_1.4fr_1.1fr_64px] items-start gap-3 px-4 py-3 text-[12px] leading-[1.55] transition-colors hover:bg-panel/30"
              >
                <div className="break-words text-pink">{row.syntax}</div>
                <div className="text-ink/85">
                  <Prose text={row.meaning} />
                </div>
                <div className="break-words text-yellow/90">{row.example}</div>
                <div className="text-right">
                  <button
                    type="button"
                    onClick={function () {
                      navigate("/lesson/" + row.lesson);
                    }}
                    className="rounded-[3px] border border-hairline bg-ground px-2 py-0.5 text-[10.5px] text-red hover:border-red"
                  >
                    {String(row.lesson).padStart(2, "0")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {rows.length === 0 ? (
          <div className="px-4 py-10 text-center text-[12px] text-muted">
            No syntax entries match that filter.
          </div>
        ) : null}
      </div>

      <div className="space-y-2.5 md:hidden">
        {rows.map(function (row, index) {
          return (
            <div key={row.syntax + index} className="rounded-panel border border-hairline bg-surface p-4">
              <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.12em]">
                <span className="text-purple">{row.cat}</span>
                <button
                  type="button"
                  onClick={function () {
                    navigate("/lesson/" + row.lesson);
                  }}
                  className="text-red"
                >
                  Lesson {String(row.lesson).padStart(2, "0")}
                </button>
              </div>
              <div className="break-words text-[12.5px] font-medium text-pink">{row.syntax}</div>
              <p className="mt-2 text-[12px] leading-[1.6] text-ink/85">
                <Prose text={row.meaning} />
              </p>
              <div className="mt-2.5 break-words rounded-panel border border-hairline-soft bg-ground p-2.5 text-[11.5px] text-yellow/90">
                {row.example}
              </div>
            </div>
          );
        })}
        {rows.length === 0 ? (
          <div className="rounded-panel border border-dashed border-hairline p-6 text-center text-[12px] text-muted">
            No syntax entries match that filter.
          </div>
        ) : null}
      </div>
    </div>
  );
}
