import { Prose } from "../lib/prose.jsx";

export function PageHeader({ eyebrow, title, subtitle, aside }) {
  return (
    <header className="mb-8 border-b border-hairline pb-7 lg:mb-10">
      <div className="eyebrow mb-4 flex items-center gap-2.5">
        <span className="rule" />
        <span>{eyebrow}</span>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="wordmark text-[36px] leading-[0.98] text-white lg:text-[52px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-prose text-[13.5px] leading-[1.85] text-muted">
              <Prose text={subtitle} />
            </p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </header>
  );
}

export function ProgressBar({ value, total, label, className = "" }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div
      className={"h-1.5 w-full overflow-hidden rounded-[2px] bg-panel " + className}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-label={label || "Course progress"}
    >
      <div
        className="h-full bg-red transition-[width] duration-300 ease-out"
        style={{ width: pct + "%" }}
      />
    </div>
  );
}
