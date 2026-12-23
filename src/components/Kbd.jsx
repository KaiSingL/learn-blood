import { useEffect, useState } from "react";

export function Kbd({ mod, children }) {
  const [isMac, setIsMac] = useState(false);

  useEffect(function () {
    if (typeof navigator === "undefined") return;
    const source =
      typeof navigator.platform === "string" && navigator.platform
        ? navigator.platform
        : navigator.userAgent || "";
    setIsMac(/mac|iphone|ipad|ipod/i.test(source));
  }, []);

  if (mod) {
    return (
      <span className="inline-flex items-center gap-1">
        <kbd className="kbd">{isMac ? "Cmd" : "Ctrl"}</kbd>
        <kbd className="kbd">{mod}</kbd>
      </span>
    );
  }
  return <kbd className="kbd">{children}</kbd>;
}
