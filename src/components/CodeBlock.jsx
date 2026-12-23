import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { highlight } from "../lib/highlight.jsx";

function legacyCopy(text) {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "-1000px";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (err) {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

export default function CodeBlock({ code, label, lang = "blood", className = "" }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    function done() {
      setCopied(true);
      if (typeof window !== "undefined") {
        window.setTimeout(function () {
          setCopied(false);
        }, 1200);
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done, function () {
        if (legacyCopy(code)) done();
      });
    } else if (legacyCopy(code)) {
      done();
    }
  }

  const copyBtn = (
    <button
      type="button"
      onClick={copy}
      className="btn h-7 px-2.5"
      aria-label={copied ? "Copied code" : "Copy code"}
    >
      {copied ? <Check size={12} className="text-yellow" /> : <Copy size={12} />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );

  return (
    <div
      className={
        "relative overflow-hidden rounded-panel border border-hairline bg-surface " + className
      }
    >
      {label ? (
        <div className="flex items-center justify-between gap-2 border-b border-hairline bg-panel/50 px-3 py-2">
          <span className="truncate text-[10px] uppercase tracking-[0.14em] text-muted">
            {label}
          </span>
          {copyBtn}
        </div>
      ) : (
        <div className="absolute right-2.5 top-2.5 z-10 opacity-85 transition-opacity hover:opacity-100">
          {copyBtn}
        </div>
      )}
      <pre className="code whitespace-pre-wrap break-words p-3.5 text-[12.5px] leading-[1.68] text-ink lg:p-4">
        <code>{highlight(code, lang)}</code>
      </pre>
    </div>
  );
}
