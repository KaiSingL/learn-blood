// Reveal scrollbars only while scrolling is actually happening. CSS covers
// hover and focus-within; this covers the page scrollbar, textareas, touch
// scrolling, wheel scrolling, and keyboard scrolling, none of which hover.
// The element being scrolled gets .is-scrolling, removed shortly after the
// last scroll activity so the bar fades back out when idle.
const SCROLL_KEYS = {
  ArrowUp: true,
  ArrowDown: true,
  ArrowLeft: true,
  ArrowRight: true,
  PageUp: true,
  PageDown: true,
  Home: true,
  End: true,
  " ": true,
};

export function installScrollbarReveal(win) {
  if (!win || !win.document) return function () {};
  const timers = new WeakMap();

  function mark(element) {
    if (!element || !element.classList) return;
    element.classList.add("is-scrolling");
    const existing = timers.get(element);
    if (existing) win.clearTimeout(existing);
    timers.set(
      element,
      win.setTimeout(function () {
        element.classList.remove("is-scrolling");
        timers.delete(element);
      }, 700)
    );
  }

  function scrollableFrom(target) {
    if (!target || target === win.document || target === win) {
      return win.document.documentElement;
    }
    if (target === win.document.body) return win.document.documentElement;
    return target;
  }

  function onScroll(event) {
    mark(scrollableFrom(event.target));
  }

  function onWheelOrTouch(event) {
    // The event target may be a child; mark every scrollable ancestor up to
    // the page so the bar that is about to move is the one that shows.
    let node = event.target;
    let foundScrollable = false;
    while (node && node !== win.document.body) {
      if (node.classList && node.scrollHeight !== undefined) {
        const style = win.getComputedStyle ? win.getComputedStyle(node) : null;
        const overflow = style ? style.overflowY + style.overflowX : "";
        if (/auto|scroll/.test(overflow) || node.tagName === "TEXTAREA") {
          mark(node);
          foundScrollable = true;
        }
      }
      node = node.parentElement;
    }
    if (!foundScrollable) mark(win.document.documentElement);
  }

  function onKeyDown(event) {
    if (!SCROLL_KEYS[event.key]) return;
    const target = event.target;
    const tag = target && target.tagName;
    if (tag === "TEXTAREA") {
      mark(target);
      return;
    }
    if (tag === "INPUT" || tag === "SELECT" || (target && target.isContentEditable)) return;
    let node = target;
    let foundScrollable = false;
    while (node && node !== win.document.body) {
      if (node.classList && node.classList.contains("scrollbar-auto-hide")) {
        mark(node);
        foundScrollable = true;
      }
      node = node.parentElement;
    }
    if (!foundScrollable) mark(win.document.documentElement);
  }

  // Capture phase so nested scroll areas (lesson body, sidebar, search
  // results, diagram modal, textareas) are seen, not only the page.
  win.addEventListener("scroll", onScroll, true);
  win.addEventListener("wheel", onWheelOrTouch, { passive: true, capture: true });
  win.addEventListener("touchstart", onWheelOrTouch, { passive: true, capture: true });
  win.addEventListener("touchmove", onWheelOrTouch, { passive: true, capture: true });
  win.addEventListener("keydown", onKeyDown, true);

  return function uninstall() {
    win.removeEventListener("scroll", onScroll, true);
    win.removeEventListener("wheel", onWheelOrTouch, true);
    win.removeEventListener("touchstart", onWheelOrTouch, true);
    win.removeEventListener("touchmove", onWheelOrTouch, true);
    win.removeEventListener("keydown", onKeyDown, true);
  };
}
