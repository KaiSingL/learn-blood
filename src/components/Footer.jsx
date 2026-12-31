import { ExternalLink } from "lucide-react";
import BloodDrop from "./BloodDrop.jsx";
import { CHEATSHEET } from "../data/cheatsheet.js";
import { LESSONS } from "../data/lessons.js";
import { navigate } from "../lib/router.js";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-hairline pb-12 pt-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <BloodDrop className="h-4 w-4" />
            <span className="wordmark text-[18px] text-white">LEARN BLOOD</span>
          </div>
          <p className="max-w-[52ch] text-[11.5px] leading-[1.85] text-muted">
            Early pre-alpha language course. Code samples are sourced from blood-lang.org and the
            official Blood repository guide. Cryptography and TLS in Blood are unaudited; do not
            use Blood in production.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.08em]">
            <button
              type="button"
              onClick={function () {
                navigate("/");
              }}
              className="text-muted transition-colors hover:text-white"
            >
              Home
            </button>
            <span className="text-faint">/</span>
            <button
              type="button"
              onClick={function () {
                navigate("/lessons");
              }}
              className="text-muted transition-colors hover:text-white"
            >
              Lessons
            </button>
            <span className="text-faint">/</span>
            <button
              type="button"
              onClick={function () {
                navigate("/rules");
              }}
              className="text-muted transition-colors hover:text-white"
            >
              vs Rust
            </button>
            <span className="text-faint">/</span>
            <button
              type="button"
              onClick={function () {
                navigate("/cheatsheet");
              }}
              className="text-muted transition-colors hover:text-white"
            >
              Cheatsheet
            </button>
          </div>
        </div>

        <div className="space-y-2 text-[11px] leading-[1.85] text-muted sm:text-right">
          <div>
            {LESSONS.length} lessons / {CHEATSHEET.length} syntax entries
          </div>
          <div className="flex flex-wrap gap-4 sm:justify-end">
            <a
              href="https://blood-lang.org/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-pink transition-colors hover:text-white"
            >
              blood-lang.org
              <ExternalLink size={11} />
            </a>
            <a
              href="https://github.com/anomalyco/blood"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-pink transition-colors hover:text-white"
            >
              anomalyco/blood
              <ExternalLink size={11} />
            </a>
          </div>
          <div className="text-faint">Press Ctrl+K / Cmd+K to search anywhere</div>
        </div>
      </div>
    </footer>
  );
}
