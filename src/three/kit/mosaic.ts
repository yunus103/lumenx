// Glass mosaic on a turned opal shell (Mosaic in specs): the tile layout rasterised once at load into three textures
// over the shell's unrolled surface (u = azimuth, v = arc length along the profile), then drawn by a shader patch:
// tile colour, per-tile tilted normals (sparkle), mirror metal and grout roughness by day, each tile's own glow at night.
import * as THREE from "three";
import { coarse } from "../env";
import { rasterMosaic, mosaicSpan, type ArcProfile, type MosaicPixels } from "./mosaic-raster";
import type { Mosaic } from "./specs";

// texels in each of the three maps: a 4 mm bead is ~19 texels across on a 11 cm dome, ~9 on a 20 cm globe
const BUDGET = coarse ? 0.6e6 : 1.4e6;
// roughness of the glass faces and of the grout
const GLASS_ROUGH = 0.06;
const GROUT_ROUGH = 0.85;

// The shell's profile by arc length (cm), from the turned runs (metres, bottom-up).
export function arcProfile(runs: THREE.Vector2[][]): ArcProfile {
  const a: ArcProfile = { s: [], r: [], y: [] };
  let acc = 0;
  for (const run of runs)
    run.forEach((q, i) => {
      if (i) acc += q.distanceTo(run[i - 1]) / 0.01;
      a.s.push(acc);
      a.r.push(q.x / 0.01);
      a.y.push(q.y / 0.01);
    });
  return a;
}

// The turned geometry's vertices' arc length (cm), as `kitArc`: LatheGeometry orders them by segment, then point.
export function arcAttribute(geo: THREE.BufferGeometry, runs: THREE.Vector2[][], seg: number) {
  const a = arcProfile(runs);
  const out: number[] = [];
  let k = 0;
  for (const run of runs) {
    const s = a.s.slice(k, k + run.length);
    k += run.length;
    for (let i = 0; i <= seg; i++) out.push(...s);
  }
  geo.setAttribute("kitArc", new THREE.Float32BufferAttribute(out, 1));
  return geo;
}

export interface MosaicMaps {
  uniforms: { day: { value: THREE.Texture }; data: { value: THREE.Texture }; glow: { value: THREE.Texture }; on: { value: number } };
  s0: number;
  s1: number;
}

// until a lamp's maps are built: the plain shell (the shader's `on` is 0, these only keep the samplers bound)
const blank = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1);
blank.needsUpdate = true;

const built = new WeakMap<Mosaic, MosaicMaps>();
const pending = new Set<Promise<void>>();

// Resolves once every mosaic asked for so far has its maps (window.shot waits for it: deterministic frames).
export function mosaicsReady() {
  return Promise.all(pending).then(() => {});
}

let worker: Worker | null | undefined;
let jobs = 0;
const waiting = new Map<number, (px: MosaicPixels) => void>();
const jobArgs = new Map<number, [Mosaic, ArcProfile, number]>();

// The pixels from a worker, so the page stays responsive while a lamp opens; in place where workers fail.
function rasterOffThread(mz: Mosaic, a: ArcProfile): Promise<MosaicPixels> {
  if (worker === undefined) {
    try {
      worker = new Worker(new URL("./mosaic.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<{ id: number; px: MosaicPixels }>) => {
        waiting.get(e.data.id)?.(e.data.px);
        waiting.delete(e.data.id);
      };
      worker.onerror = () => {
        // a worker that can't start: everything still waiting is built in place
        worker = null;
        for (const [id, done] of waiting) done(rasterMosaic(...jobArgs.get(id)!));
        waiting.clear();
      };
    } catch {
      worker = null;
    }
  }
  if (!worker) return new Promise((done) => setTimeout(() => done(rasterMosaic(mz, a, BUDGET))));
  const id = ++jobs;
  jobArgs.set(id, [mz, a, BUDGET]);
  return new Promise((done) => {
    waiting.set(id, (px) => {
      jobArgs.delete(id);
      done(px);
    });
    worker!.postMessage({ id, mz, a, budget: BUDGET });
  });
}

// The three maps over the mosaic's stretch of the profile (see rasterMosaic), built off the main thread: `day` (sRGB)
// the surface colour, `data` (linear) the tile's normal tilt, mirror and grout cover, `glow` (sRGB) the night light.
// Returned at once with blank maps and `on` 0; the real ones swap in when built, shared by every copy of the lamp.
export function mosaicMaps(mz: Mosaic, a: ArcProfile): MosaicMaps {
  const done = built.get(mz);
  if (done) return done;
  const [s0, s1] = mosaicSpan(mz, a);
  const maps: MosaicMaps = { uniforms: { day: { value: blank }, data: { value: blank }, glow: { value: blank }, on: { value: 0 } }, s0, s1 };
  built.set(mz, maps);
  const job = rasterOffThread(mz, a).then(({ W, H, day, data, glow }) => {
    const tex = (px: Uint8Array<ArrayBuffer>, srgb: boolean) => {
      const t = new THREE.DataTexture(px, W, H);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    const u = maps.uniforms;
    u.day.value = tex(day, true);
    u.data.value = tex(data, false);
    u.glow.value = tex(glow, true);
    u.on.value = 1;
    pending.delete(job);
  });
  pending.add(job);
  return maps;
}

// The mosaic on a shell's outer material (an opal fabricMaterial on geometry carrying `kitArc`). `flat`: far copies,
// without the tilted normals.
export function mosaicked(m: THREE.MeshPhysicalMaterial, maps: MosaicMaps, glowScale: number, flat: boolean) {
  m.clearcoat = 0;
  const u = {
    uMosDay: maps.uniforms.day,
    uMosData: maps.uniforms.data,
    uMosGlow: maps.uniforms.glow,
    uMosOn: maps.uniforms.on,
    uMosS: { value: new THREE.Vector2(maps.s0, maps.s1) },
    uMosGain: { value: glowScale },
    uMosRough: { value: new THREE.Vector2(GLASS_ROUGH, GROUT_ROUGH) },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute float kitArc;\nuniform vec2 uMosS;\nvarying vec2 vMosUv;\nvarying vec3 vMosT;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        /* glsl */ `#include <project_vertex>
        vMosUv = vec2(uv.x, (kitArc - uMosS.x) / (uMosS.y - uMosS.x));
        // round the axis, the way the azimuth grows (LatheGeometry: x = r sin, z = r cos)
        vec3 kitMosT = vec3(transformed.z, 0., -transformed.x);
        vMosT = normalMatrix * (kitMosT / max(length(kitMosT), 1e-7));`
      );
    s.fragmentShader =
      (flat ? "#define KIT_MOS_FLAT\n" : "") +
      "uniform sampler2D uMosDay, uMosData, uMosGlow;\nuniform float uMosGain, uMosOn;\nuniform vec2 uMosRough;\nvarying vec2 vMosUv;\nvarying vec3 vMosT;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          float kitMosIn = step(0., vMosUv.y) * step(vMosUv.y, 1.) * uMosOn;
          vec4 kitMosD = texture2D(uMosData, vMosUv);
          diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uMosDay, vMosUv).rgb, kitMosIn);`
        )
        .replace(
          "#include <metalnessmap_fragment>",
          /* glsl */ `#include <metalnessmap_fragment>
          metalnessFactor = mix(metalnessFactor, kitMosD.b, kitMosIn);
          roughnessFactor = mix(roughnessFactor, mix(uMosRough.x, uMosRough.y, kitMosD.a), kitMosIn);`
        )
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `#include <normal_fragment_maps>
          #ifndef KIT_MOS_FLAT
          {
            vec3 kT = normalize(vMosT - dot(vMosT, normal) * normal);
            vec3 kB = cross(normal, kT);
            vec2 kn = (kitMosD.rg * 2. - 1.) * kitMosIn;
            // tilts finer than a pixel average out in the mips: rough the glass up where they vary, so far tiles
            // don't sparkle as single noisy pixels
            roughnessFactor = min(1., roughnessFactor + 2. * length(fwidth(kn)));
            normal = normalize(normal * sqrt(max(1. - dot(kn, kn), 0.)) + kn.x * kT + kn.y * kB);
          }
          #endif`
        )
        .replace(
          "#include <lights_physical_fragment>",
          "totalEmissiveRadiance *= mix(vec3(1.), texture2D(uMosGlow, vMosUv).rgb * uMosGain, kitMosIn);\n#include <lights_physical_fragment>"
        );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-mosaic" + (flat ? "-flat" : "");
}
