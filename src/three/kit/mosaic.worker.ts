// Builds a mosaic's maps (mosaic-raster.ts) off the main thread; the pixels go back transferred, not copied.
import { rasterMosaic } from "./mosaic-raster";

self.onmessage = (e: MessageEvent<{ id: number; mz: Parameters<typeof rasterMosaic>[0]; a: Parameters<typeof rasterMosaic>[1]; budget: number }>) => {
  const { id, mz, a, budget } = e.data;
  const px = rasterMosaic(mz, a, budget);
  (self as unknown as Worker).postMessage({ id, px }, [px.day.buffer, px.data.buffer, px.glow.buffer]);
};
