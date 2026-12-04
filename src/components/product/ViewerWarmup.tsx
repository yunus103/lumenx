"use client";

import { useEffect } from "react";

let started = false;

// Starts the 3D code, the restaurant room and the shared maps downloading (the room is most of a kit lamp page's
// download), once per visit. Skipped on data saver, as in the demo.
export function warmViewer() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (started || saveData) return;
  started = true;
  import("@/three/Viewer")
    .then((m) => m.warmup())
    .catch(() => {
      started = false;
    });
}

// Warms the viewer up in the background after the page has settled, so the first product page opens fast.
export function ViewerWarmup() {
  useEffect(() => {
    const t = setTimeout(() => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
      idle(warmViewer);
    }, 2500);
    return () => clearTimeout(t);
  }, []);
  return null;
}
