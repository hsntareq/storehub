"use client";

import { useEffect } from "react";

/**
 * Registers sw.js (production only — registering in `next dev` would cache
 * dev builds). The path is relative so it resolves under the app's base
 * path (e.g. /storehub/sw.js on GitHub Pages). Failures are swallowed
 * silently: the app works fine without a service worker.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }, []);

  return null;
}
