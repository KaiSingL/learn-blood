import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getDiagram } from "../data/diagrams.js";

// Lesson diagrams are Mermaid flowcharts rendered to SVG by Pele.
// The CDN script is loaded once, only when a lesson step shows a diagram.
// If the CDN fails, the Mermaid source is shown as the fallback, inline and
// in the full-screen modal, and the next attempt retries the load instead
// of reusing a rejected promise forever.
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
        if (window.pele) {
          resolve(window.pele);
        } else {
          peleLoadPromise = null;
          script.remove();
          reject(new Error("Pele loaded without exposing window.pele"));
        }
      };
      script.onerror = function (event) {
        // Reset so a later diagram or modal open retries the CDN.
        peleLoadPromise = null;
        script.remove();
        reject(event);
      };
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

function PeleGraph({ diagram, onFailed, onLoaded }) {
  const containerRef = useRef(null);

  useEffect(
    function () {
      if (!diagram || !containerRef.current) return undefined;
      let cancelled = false;
      loadPele()
        .then(function (pele) {
          if (!cancelled && containerRef.current) {
            pele.mount(containerRef.current, diagram.source);
            if (onLoaded) onLoaded();
          }
        })
        .catch(function () {
          if (!cancelled && onFailed) onFailed();
        });
      return function () {
        cancelled = true;
      };
    },
    [diagram, onFailed, onLoaded]
  );

  return (
    <div
      ref={containerRef}
      className="pele scrollbar-auto-hide overflow-x-auto [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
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
  const [baseWidth, setBaseWidth] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const zoomAreaRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const triggerRef = useRef(null);
  const dragRef = useRef(null);
  const prevZoomRef = useRef(1);

  // Stable callbacks: PeleGraph reloads when these change identity, so an
  // inline arrow would remount the graph on every render.
  const handleFailed = useCallback(function () {
    setFailed(true);
  }, []);
  const handleLoaded = useCallback(function () {
    setFailed(false);
  }, []);

  const closeFullscreen = useCallback(function () {
    setFullscreen(false);
  }, []);

  // Focus trap and restore: focus moves into the dialog on open, Tab cycles
  // inside it, Escape closes, and focus returns to the diagram button.
  useEffect(
    function () {
      if (!fullscreen) return undefined;
      const previouslyFocused = document.activeElement;
      if (closeRef.current) closeRef.current.focus();
      function onKeyDown(event) {
        if (event.key === "Escape") {
          closeFullscreen();
          return;
        }
        if (event.key === "Tab" && dialogRef.current) {
          const focusable = dialogRef.current.querySelectorAll(
            'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
          return;
        }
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
        if (event.key === "0") setZoom(1);
      }
      window.addEventListener("keydown", onKeyDown);
      return function () {
        window.removeEventListener("keydown", onKeyDown);
        const restore =
          triggerRef.current && document.contains(triggerRef.current)
            ? triggerRef.current
            : previouslyFocused;
        if (restore && restore.focus) restore.focus();
      };
    },
    [fullscreen, closeFullscreen]
  );

  // Measure the unzoomed width once the modal is open. Zoom then sets a real
  // layout width (baseWidth * zoom) instead of a transform scale, so the
  // scroll area grows with the diagram and nothing clips at the edges.
  useEffect(
    function () {
      if (!fullscreen || !zoomAreaRef.current) return undefined;
      const area = zoomAreaRef.current;
      function measure() {
        setBaseWidth(Math.max(280, Math.min(1100, area.clientWidth - 32)));
      }
      measure();
      window.addEventListener("resize", measure);
      return function () {
        window.removeEventListener("resize", measure);
      };
    },
    [fullscreen]
  );

  // Keep the centre of the view centred while zooming.
  useEffect(
    function () {
      const area = zoomAreaRef.current;
      const prev = prevZoomRef.current;
      prevZoomRef.current = zoom;
      if (!fullscreen || !area || prev === zoom) return;
      const ratio = zoom / prev;
      area.scrollLeft = (area.scrollLeft + area.clientWidth / 2) * ratio - area.clientWidth / 2;
      area.scrollTop = (area.scrollTop + area.clientHeight / 2) * ratio - area.clientHeight / 2;
    },
    [zoom, fullscreen]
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

  function onDragStart(event) {
    if (event.pointerType === "touch") return;
    const area = zoomAreaRef.current;
    if (!area) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: area.scrollLeft,
      scrollTop: area.scrollTop,
    };
    area.setPointerCapture(event.pointerId);
  }

  function onDragMove(event) {
    const drag = dragRef.current;
    const area = zoomAreaRef.current;
    if (!drag || !area || drag.pointerId !== event.pointerId) return;
    area.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
    area.scrollTop = drag.scrollTop - (event.clientY - drag.startY);
  }

  function onDragEnd(event) {
    if (dragRef.current && dragRef.current.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  const sourceFallback = (
    <pre className="scrollbar-auto-hide overflow-x-auto whitespace-pre-wrap text-[11px] leading-[1.7] text-muted">
      {diagram.source}
    </pre>
  );

  return (
    <>
      <figure className="mt-4">
        <button
          ref={triggerRef}
          type="button"
          onClick={function () {
            setZoom(1);
            prevZoomRef.current = 1;
            if (failed) {
              // Retry the CDN on open: the failed load promise was reset,
              // and remounting both graphs lets a success replace the
              // source fallback inline as well as in the modal.
              setFailed(false);
              setRetryCount(function (value) {
                return value + 1;
              });
            }
            setFullscreen(true);
          }}
          className="block w-full cursor-zoom-in text-left"
          aria-label="Open diagram full screen"
          title="Click to view full screen"
        >
          <PeleGraph
            key={retryCount}
            diagram={diagram}
            onFailed={handleFailed}
            onLoaded={handleLoaded}
          />
        </button>
        {failed ? sourceFallback : null}
        <figcaption className="mt-2 flex items-start justify-between gap-3 text-[10.5px] leading-[1.6] text-muted">
          <span>{diagram.caption}</span>
          <span className="shrink-0 uppercase tracking-wide">Click to enlarge</span>
        </figcaption>
      </figure>

      {fullscreen
        ? createPortal(
            <div
              ref={dialogRef}
              className="fixed inset-0 z-[80] flex flex-col bg-ground p-4 lg:p-8"
              role="dialog"
              aria-modal="true"
              aria-label="Diagram full screen"
            >
              <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
                <div className="text-[11px] uppercase tracking-[0.14em] text-muted">
                  Diagram: {Math.round(zoom * 100)}%: scroll to zoom, drag to pan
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
                    onClick={closeFullscreen}
                  >
                    Close
                  </button>
                </div>
              </div>
              <div
                ref={zoomAreaRef}
                className="scrollbar-auto-hide min-h-0 flex-1 cursor-grab select-none overflow-auto active:cursor-grabbing"
                onPointerDown={onDragStart}
                onPointerMove={onDragMove}
                onPointerUp={onDragEnd}
                onPointerCancel={onDragEnd}
              >
                {/* Spacer: at least the viewport, growing with the real
                    zoomed size, so centering never clips the top or left. */}
                <div className="flex min-h-full w-max min-w-full items-center justify-center p-4">
                  <div
                    className="shrink-0"
                    style={{
                      width: baseWidth ? Math.round(baseWidth * zoom) + "px" : "100%",
                      maxWidth: baseWidth ? "none" : "1100px",
                    }}
                  >
                    {failed ? (
                      sourceFallback
                    ) : (
                      <PeleGraph
                        key={retryCount}
                        diagram={diagram}
                        onFailed={handleFailed}
                        onLoaded={handleLoaded}
                      />
                    )}
                  </div>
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
