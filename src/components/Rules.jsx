import { ArrowRight } from "lucide-react";
import { RUST_DIFFS } from "../data/rules.js";
import { Prose } from "../lib/prose.jsx";
import { navigate } from "../lib/router.js";
import CodeBlock from "./CodeBlock.jsx";
import { PageHeader } from "./PageHeader.jsx";

export default function Rules() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Section 01 / What is different from Rust"
        title="Blood vs Rust"
        subtitle="Both languages check memory safety at compile time with no garbage collector. These seven design choices set Blood apart, sourced directly from blood-lang.org and the compiler guide."
      />

      <div className="space-y-4">
        {RUST_DIFFS.map(function (item, index) {
          return (
            <article
              key={item.id}
              className="rounded-card border border-hairline bg-surface p-5 lg:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-[3px] border border-red/50 bg-panel2/60 px-2 py-0.5 text-[10px] font-semibold text-red">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10.5px] uppercase tracking-[0.14em] text-purple">
                    {item.tag}
                  </span>
                </div>
                <span className="text-[10px] text-faint">{item.source}</span>
              </div>

              <h2 className="mt-3 text-[16px] font-semibold text-white">{item.title}</h2>
              <p className="mt-2 max-w-prose text-[13px] leading-[1.7] text-ink/85">
                <Prose text={item.summary} />
              </p>

              <div className={"mt-4 grid gap-3 " + (item.rust ? "lg:grid-cols-2" : "")}>
                <CodeBlock label="Blood" code={item.blood} />
                {item.rust ? <CodeBlock label="Rust" code={item.rust} /> : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-panel border border-hairline bg-panel/45 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-yellow">Next step</div>
          <p className="mt-1 text-[13px] leading-[1.6] text-ink/85">
            Walk through all twelve lessons to see each feature in complete, checked snippets.
          </p>
        </div>
        <button
          type="button"
          onClick={function () {
            navigate("/lesson/1");
          }}
          className="btn btn-red h-9 shrink-0 px-4"
        >
          <span>Start lesson 01</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
