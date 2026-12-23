import { useEffect, useState } from "react";

const VALID_PATHS = {
  "/": true,
  "/rules": true,
  "/lessons": true,
  "/lesson": true,
  "/cheatsheet": true,
};

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch (err) {
    return value;
  }
}

export function parseHash(hash) {
  let raw = String(hash || "").replace(/^#/, "");
  if (!raw || raw === "/") {
    return { path: "/", param: null };
  }

  const queryIndex = raw.indexOf("?");
  if (queryIndex !== -1) {
    raw = raw.slice(0, queryIndex);
  }

  const parts = raw.split("/").filter(Boolean).map(safeDecode);
  let path = "/" + (parts[0] || "");

  if (VALID_PATHS[path] !== true) {
    return { path: "/", param: null };
  }

  let param = parts[1] || null;
  if (path === "/lesson" && (!param || !/^\d+$/.test(param))) {
    path = "/lessons";
    param = null;
  }

  return { path, param };
}

export function routeKey(route) {
  return route.path + (route.param ? "/" + route.param : "");
}

export function navigate(path) {
  if (typeof window === "undefined") return;
  const next = "#" + path;
  if (window.location.hash !== next) {
    window.location.hash = path;
  }
}

export function useRoute() {
  const [route, setRoute] = useState(function () {
    if (typeof window === "undefined") return { path: "/", param: null };
    return parseHash(window.location.hash);
  });

  useEffect(function () {
    function sync() {
      setRoute(parseHash(window.location.hash));
    }
    window.addEventListener("hashchange", sync);
    sync();
    return function () {
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  return route;
}
