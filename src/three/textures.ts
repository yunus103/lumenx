import * as THREE from "three";
import { ASSETS, coarse } from "./env";
import { loadKitTextures } from "./kit/materials";

// Shared between viewers; loaded once.
export const texCache: {
  wood?: { albedo: THREE.Texture; bump: THREE.Texture };
  plaster?: THREE.Texture;
} = {};

// Walnut planks (albedo + a height map reused for bump and roughness) and wall plaster are baked offline
// (frekans-demo tools/bake-textures.py): computing them here blocked the page for ~1.5 s when a product opened.
// Must resolve before the first build().
let texLoad: Promise<void> | null = null;
export function loadTextures() {
  const W = coarse ? 512 : 1024;
  const loader = new THREE.TextureLoader();
  const get = (name: string, srgb?: boolean) =>
    loader.loadAsync(`${ASSETS}/tex/${name}`).then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
  return (texLoad ||= Promise.all([get(`wood-${W}.webp`, true), get(`wood-bump-${W}.webp`), get("plaster.webp"), loadKitTextures()])
    .then(([albedo, bump, plaster]) => {
      texCache.wood = { albedo, bump };
      texCache.plaster = plaster;
    })
    .catch((err) => {
      texLoad = null;
      throw err;
    }));
}
