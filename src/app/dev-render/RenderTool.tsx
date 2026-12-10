"use client";

import { useEffect, useRef } from "react";
import { finish3D, shade3D } from "@/three/finishes";
import type { Mode } from "@/three/models";
import type { ViewerModel, ViewerState } from "@/three/types";
import type { Viewer } from "@/three/Viewer";

interface Shot {
  out: string;
  size: [number, number];
  // left out: the product viewer's own camera for the lamp
  pos?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
  k?: number;
  on?: boolean;
  lvl?: number;
  mode?: Mode;
  finish?: string;
  samples?: number;
  quality?: number;
  model?: string;
  // the Sanity shade option's slug (finishes.ts SHADES), for lamps whose shade follows it (ShadeSpec optionColor)
  shade?: string;
  // the Kelvin scene: the table's lamp replaced by the hexagonal luminaire overhead
  luminaire?: Luminaire;
  // the other tables' lamps' colour temperature (ViewerState roomK)
  roomK?: number;
  // a waiter call button lit (Viewer setCall)
  call?: boolean;
}

interface Luminaire {
  // heights over the table top (m): the diffuser, the ceiling the wires go up to
  y: number;
  ceil: number;
  // its light and its diffuser's glow, against the product viewer's (scene/luminaire.ts)
  gain?: number;
  glow?: number;
}

// The restaurant table without its lamp, under the hexagonal LED luminaire (altigen). The kit lamp's lights go with it.
async function hangLuminaire(v: Viewer, { y, ceil, gain = 1, glow = 5 }: Luminaire) {
  const { Mesh, SpotLight } = await import("three");
  const { downlight, luminaireParts } = await import("@/three/scene/luminaire");
  for (const l of v.lamps) {
    l.removeFromParent();
    if (l instanceof SpotLight) l.target.removeFromParent();
  }
  v.lamps = [];
  v.kit?.group.removeFromParent();
  v.kit = null;
  const { hexagon, diff } = luminaireParts(v, 0.075, ceil);
  hexagon(y);
  downlight(v, [0, y, 0]);
  for (const l of v.lamps) l.userData.base *= gain;
  v.emitters.find((e) => e.m === diff)!.gain = glow;
  v.root.traverse((o) => {
    if (o instanceof Mesh && o.material === diff) v.probeHide.push(o);
  });
}

// Each frame averages renders shifted by less than a pixel, in linear light: antialiasing no real-time frame can
// afford, with the viewer's lamp, room and post-processing otherwise untouched.
const toLinear = Float32Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
});
const toSrgb = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const halton = (i: number, b: number) => {
  let f = 1;
  let r = 0;
  for (let n = i; n > 0; n = Math.floor(n / b)) {
    f /= b;
    r += f * (n % b);
  }
  return r;
};

export function RenderTool() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let viewer: Viewer | null = null;
    let opened = "";

    const shot = async ({ out, size: [w, h], pos, target, fov, k = 2700, on = true, lvl = 2, mode = "gece", finish = "ceviz", samples = 24, quality = 0.86, model = "defne", shade = "keten", luminaire, roomK, call = false }: Shot) => {
      const m = await import("@/three/Viewer");
      const { loadRoom } = await import("@/three/scene/room");
      await m.loadTextures();
      const room = await loadRoom(mode);
      await room.perMode(mode);
      host.current!.style.width = `${w}px`;
      host.current!.style.height = `${h}px`;
      const state: ViewerState = {
        finish: finish3D({ slug: { current: finish } }),
        shade: shade3D({ slug: { current: shade } }),
        k,
        on,
        lvl,
        power: "premium",
        mode,
        roomK,
      };
      viewer ||= new m.Viewer(host.current!, { interactive: false, preserve: true, maxDpr: 1 });
      const scene = JSON.stringify([model, luminaire]);
      if (opened !== scene) {
        const lamp: ViewerModel = { key: model, family: "kit" };
        await viewer.open(lamp, state);
        if (luminaire) await hangLuminaire(viewer, luminaire);
        opened = scene;
      }
      // a mosaic lamp's maps are built off the main thread: every frame shows them finished
      await (await import("@/three/kit/mosaic")).mosaicsReady();
      const v = viewer;
      v.resize();
      // no pull-back for narrow frames: each shot states its own camera
      v.fitAspect = 0;
      // a wall or floor lamp's shots are in its own frame (KitSpec mount): moved with it into the room
      const { Vector3 } = await import("three");
      const frame = v.kit && v.kit.mount !== "table" ? v.kit.group.matrixWorld : null;
      const at = (p: [number, number, number]) => (frame ? (new Vector3(...p).applyMatrix4(frame).toArray() as [number, number, number]) : p);
      if (pos && target) v.setCamera(at(pos), at(target), fov);
      v.setCall(call);
      v.apply(state);

      const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      const sum = new Float32Array(w * h * 3);
      for (let i = 0; i < samples; i++) {
        v.cam.setViewOffset(w, h, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, w, h);
        v.render();
        g.drawImage(v.r.domElement, 0, 0);
        const d = g.getImageData(0, 0, w, h).data;
        for (let p = 0; p < w * h; p++) {
          sum[p * 3] += toLinear[d[p * 4]];
          sum[p * 3 + 1] += toLinear[d[p * 4 + 1]];
          sum[p * 3 + 2] += toLinear[d[p * 4 + 2]];
        }
        await new Promise((r) => setTimeout(r));
      }
      v.cam.clearViewOffset();
      const img = g.createImageData(w, h);
      for (let p = 0; p < w * h; p++) {
        img.data[p * 4] = toSrgb(sum[p * 3] / samples);
        img.data[p * 4 + 1] = toSrgb(sum[p * 3 + 1] / samples);
        img.data[p * 4 + 2] = toSrgb(sum[p * 3 + 2] / samples);
        img.data[p * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), out.endsWith(".jpg") ? "image/jpeg" : "image/webp", quality));
      await fetch(`/dev-render/save?name=${encodeURIComponent(out)}`, { method: "POST", body: blob });
      return `${out} ${Math.round(blob.size / 1024)} KB`;
    };

    Object.assign(window, { shot });
    return () => {
      viewer?.dispose();
    };
  }, []);

  return <div ref={host} style={{ position: "fixed", left: 0, top: 0 }} />;
}
