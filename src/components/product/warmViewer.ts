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
