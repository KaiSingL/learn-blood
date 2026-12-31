import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getDiagram } from "../data/diagrams.js";

// Lesson diagrams are Mermaid flowcharts rendered to SVG by Pele.
// The CDN script is loaded once, only when a lesson step shows a diagram.
// If the CDN fails, the Mermaid source is shown as the fallback.
const PELE_CDN = "https://cdn.jsdelivr.net/npm/pele@1/dist/pele.global.js";
let peleLoadPromise = null;

function loadPele() {
  if (window.pele) return Promise.resolve(window.pele);
  if (!peleLoadPromise) {
    peleLoadPromise = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = PELE_CDN;
      script.async = true;
      script.onload = function () {
        resolve(window.pele);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return peleLoadPromise;
}

const PELE_THEME = {
  "--pele-bg": "#0a0a0a",
  "--pele-fg": "#fff3ec",
  "--pele-muted": "#b5a6ac",
  "--pele-line": "#dc1f3a",
  "--pele-surface": "#140d12",
  "--pele-surface-alt": "#2a1626",
  "--pele-border": "rgb(230 230 230 / 0.26)",
  "--pele-accent": "#dc1f3a",
  "--pele-font": "\"IBM Plex Mono\", ui-monospace, Menlo, monospace",
  "--pele-radius": "4px",
};

function PeleGraph({ diagram, onFailed }) {
  const containerRef = useRef(null);

  useEffect(
    function () {
      if (!diagram || !containerRef.current) return undefined;
      let cancelled = false;
      loadPele()
        .then(function (pele) {
          if (!cancelled && containerRef.current) {
            pele.mount(containerRef.current, diagram.source);
          }
        })
        .catch(function () {
          if (!cancelled && onFailed) onFailed();
        });
      return function () {
        cancelled = true;
      };
    },
    [diagram, onFailed]
  );

  return (
    <div
      ref={containerRef}
      className="pele scrollbar-auto-hide overflow-x-auto [&_svg]:mx-auto [&_svg]:max-w-full"
      style={PELE_THEME}
      role="img"
      aria-label={diagram.caption}
    />
  );
}

export default function Diagram({ lessonId }) {
  const diagram = getDiagram(lessonId);
  const [failed, setFailed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const zoomAreaRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(
    function () {
      if (!fullscreen) return undefined;
      if (closeRef.current) closeRef.current.focus();
      function onKeyDown(event) {
        if (event.key === "Escape") setFullscreen(false);
        if (event.key === "+" || event.key === "=") {
          setZoom(function (value) {
            return Math.min(3, value + 0.25);
          });
        }
        if (event.key === "-") {
          setZoom(function (value) {
            return Math.max(0.5, value - 0.25);
          });
        }
      }
      window.addEventListener("keydown", onKeyDown);
      return function () {
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    [fullscreen]
  );

  useEffect(
    function () {
      if (!fullscreen || !zoomAreaRef.current) return undefined;
      const area = zoomAreaRef.current;
      function onWheel(event) {
        event.preventDefault();
        setZoom(function (value) {
          const next = value * Math.exp(-event.deltaY * 0.0015);
          return Math.min(3, Math.max(0.5, next));
        });
      }
      area.addEventListener("wheel", onWheel, { passive: false });
      return function () {
        area.removeEventListener("wheel", onWheel);
      };
    },
    [fullscreen]
  );

  if (!diagram) return null;

  return (
    <>
      <figure className="mt-4">
        <button
          type="button"
          onClick={function () {
            setZoom(1);
            setFullscreen(true);
          }}
          className="block w-full cursor-zoom-in text-left"
          aria-label="Open diagram full screen"
          title="Click to view full screen"
        >
          <PeleGraph
            diagram={diagram}
            onFailed={function () {
              setFailed(true);
            }}
          />
        </button>
        {failed ? (
          <pre className="scrollbar-auto-hide overflow-x-auto whitespace-pre-wrap text-[11px] leading-[1.7] text-muted">
            {diagram.source}
          </pre>
        ) : null}
        <figcaption className="mt-2 flex items-start justify-between gap-3 text-[10.5px] leading-[1.6] text-muted">
          <span>{diagram.caption}</span>
          <span className="shrink-0 uppercase tracking-wide">Click to enlarge</span>
        </figcaption>
      </figure>

      {fullscreen
        ? createPortal(
            <div
              className="fixed inset-0 z-[80] flex flex-col bg-ground p-4 lg:p-8"
              role="dialog"
              aria-modal="true"
              aria-label="Diagram full screen"
            >
              <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
                <div className="text-[11px] uppercase tracking-[0.14em] text-muted">
                  Diagram: {Math.round(zoom * 100)}%: scroll to zoom
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn h-9 px-3 text-[12px]"
                    onClick={function () {
                      setZoom(function (value) {
                        return Math.max(0.5, value - 0.25);
                      });
                    }}
                    aria-label="Zoom out"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="btn h-9 px-3 text-[12px]"
                    onClick={function () {
                      setZoom(1);
                    }}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    className="btn h-9 px-3 text-[12px]"
                    onClick={function () {
                      setZoom(function (value) {
                        return Math.min(3, value + 0.25);
                      });
                    }}
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    className="btn btn-red h-9 px-3 text-[12px]"
                    onClick={function () {
                      setFullscreen(false);
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
              <div
                ref={zoomAreaRef}
                className="scrollbar-auto-hide flex min-h-0 flex-1 cursor-zoom-in items-center justify-center overflow-auto p-4"
              >
                <div
                  className="mx-auto w-full max-w-[1100px] origin-center transition-transform"
                  style={{ transform: "scale(" + zoom + ")" }}
                >
                  <PeleGraph diagram={diagram} />
                </div>
              </div>
              <p className="mt-3 shrink-0 text-[11px] leading-[1.7] text-muted">
                {diagram.caption}
              </p>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
