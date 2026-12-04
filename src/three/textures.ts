import * as THREE from "three";
import { ASSETS, coarse } from "./env";

// Shared between viewers; each loaded once, when a build first needs it.
export const texCache: {
  wood?: { albedo: THREE.Texture; bump: THREE.Texture };
  plaster?: THREE.Texture;
} = {};

// The kit's linen (the demo's tools/make-linen.py): each use is a clone with its own repeat, sharing the uploaded
// image (see kit/materials.ts linenSet).
export const linenTex: { map?: THREE.Texture; normal?: THREE.Texture; rough?: THREE.Texture } = {};

const loads = new Map<string, Promise<THREE.Texture>>();
function loadTex(file: string, srgb = false) {
  let p = loads.get(file);
  if (!p) {
    p = new THREE.TextureLoader().loadAsync(`${ASSETS}/tex/${file}`).then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
    // a failed file is fetched again by the next call
    p.catch(() => loads.delete(file));
    loads.set(file, p);
  }
  return p;
}

// Walnut planks (albedo + a height map reused for bump and roughness) are always loaded. Optional: `plaster`, the
// plain wall (placeholder room, luminaire scene); `weave`, linen's normal and roughness maps (napkins, fabric
// shades); `linenMap`, linen's diffuse map too (fabric shades). Left out: everything (dev-render, warm caches).
// Wood, linen and plaster are baked offline (frekans-demo tools/bake-textures.py): computing them here blocked the
// page for ~1.5 s when a product opened. What a build uses must resolve before it.
export interface TextureNeeds {
  plaster?: boolean;
  weave?: boolean;
  linenMap?: boolean;
}
const ALL: TextureNeeds = { plaster: true, weave: true, linenMap: true };

export function loadTextures(need: TextureNeeds = ALL): Promise<void> {
  const W = coarse ? 512 : 1024;
  // touch devices get the half-size maps, as the room's -lo maps
  const lo = coarse ? "-lo" : "";
  const jobs: Promise<void>[] = [
    Promise.all([loadTex(`wood-${W}.webp`, true), loadTex(`wood-bump-${W}.webp`)]).then(([albedo, bump]) => {
      texCache.wood = { albedo, bump };
    }),
  ];
  if (need.plaster)
    jobs.push(
      loadTex(`plaster${lo}.webp`).then((t) => {
        texCache.plaster = t;
      }),
    );
  if (need.weave || need.linenMap)
    jobs.push(
      Promise.all([loadTex(`linen-nor-gl${lo}.webp`), loadTex(`linen-rough${lo}.webp`)]).then(([normal, rough]) => {
        Object.assign(linenTex, { normal, rough });
      }),
    );
  if (need.linenMap)
    jobs.push(
      loadTex(`linen-diff${lo}.webp`, true).then((t) => {
        linenTex.map = t;
      }),
    );
  return Promise.all(jobs).then(() => {});
}
