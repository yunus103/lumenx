// The baked restaurant shared by every kit table lamp. Built and baked once in Blender (frekans-demo tools/room):
// geometry in room.glb, albedo textures, and one lightmap per mode. Drawn unlit (albedo x lightmap), so it costs a
// texture fetch per pixel and no lights. Viewer.open() waits for it and it stays cached across products.
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ASSETS, coarse } from "../env";
import type { Mode } from "../models";

const ROOM_URL = `${ASSETS}/room/`;
const ROOM_RES = coarse ? "lo" : "hi";
const MODES: Mode[] = ["gunduz", "aksam", "gece"];

// material: [albedo texture, linear colour]. The same values the bake used for its bounce light.
const ROOM_ALBEDO: Record<string, [string | null, [number, number, number]?]> = {
  plaster: ["plaster"],
  ceiling: ["plaster"],
  walnut: ["walnut"],
  panel: ["walnut", [0.62, 0.55, 0.5]],
  parquet: ["parquet"],
  fabric: ["fabric"],
  art1: ["art1"],
  art2: ["art2"],
  paint: [null, [0.66, 0.62, 0.55]],
  brass: [null, [0.8, 0.6, 0.32]],
  ceramic: [null, [0.86, 0.85, 0.82]],
  napkin: [null, [0.035, 0.033, 0.031]],
  soil: [null, [0.05, 0.035, 0.025]],
  potted_plant_01_leaves: ["potted_plant_01_leaves"],
  potted_plant_01_pot: ["potted_plant_01_pot"],
  potted_plant_02_leaves: ["potted_plant_02_leaves"],
  potted_plant_02_pot: ["potted_plant_02_pot"],
};

// what isn't lightmapped, per mode (before exposure): the street outside, the sheer curtains it backlights, the
// sconces' frosted glass (and the black 'void' behind the wainscot, which stays black)
// `lamps`: the background lamps' power relative to the evening. The day gain is 12, so they bake a twelfth as strong.
// `curtainTint`: daylight through the cloth, then the room's own warm light on it
export const ROOM_FX: Record<Mode, { view: number; curtain: number; curtainTint: [number, number, number]; glass: number; lamps: number }> = {
  gunduz: { view: 1, curtain: 0.6, curtainTint: [0.86, 0.82, 0.74], glass: 1.2, lamps: 0.0875 },
  aksam: { view: 0.45, curtain: 0.04, curtainTint: [0.95, 0.74, 0.52], glass: 2.5, lamps: 1 },
  gece: { view: 0.32, curtain: 0.03, curtainTint: [1, 0.68, 0.42], glass: 2.5, lamps: 1 },
};

// How much of each lamp layer a fabric-shaded lamp gives, fitted against the earlier bake that had the lamps inside
export const ROOM_LAMP_MIX = { down: 0.93, up: 0.06 };

export interface RoomMeta {
  lightmap: Record<Mode | "lamp-down" | "lamp-up", number>;
  gain?: Partial<Record<Mode, number>>;
  tables: [number, number][];
  glasses: [number, number][];
}

export interface RoomData {
  group: THREE.Group;
  meta: RoomMeta;
  mats: THREE.MeshBasicMaterial[];
  fx: Record<string, THREE.MeshBasicMaterial>;
  lm: Partial<Record<Mode, THREE.Texture>>;
  view: Partial<Record<Mode, THREE.Texture>>;
  perMode: (m: Mode) => Promise<void>;
  // downloads the other modes' maps, so a switch finds them loaded; the viewer calls it once its first view is up
  loadModes: () => void;
  lampLight: { down: THREE.Color; up: THREE.Color };
}

let roomLoad: Promise<RoomData> | null = null;
export let roomData: RoomData | null = null;

// The background lamps follow the product's switch, level and colour, so their light is added to the mode's map at
// draw time: two more fetches per pixel, no lights.
const lampUniforms = {
  lampDown: { value: null as THREE.Texture | null },
  lampUp: { value: null as THREE.Texture | null },
  lampDownLight: { value: new THREE.Color(0, 0, 0) },
  lampUpLight: { value: new THREE.Color(0, 0, 0) },
};

function addLampLayers(shader: Parameters<THREE.Material["onBeforeCompile"]>[0]) {
  Object.assign(shader.uniforms, lampUniforms);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform sampler2D lampDown, lampUp;\nuniform vec3 lampDownLight, lampUpLight;")
    .replace(
      "reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;",
      // the layers are stored as square roots (encode.py): their faint bounce would not survive 8 bits otherwise
      `reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
      vec3 lampD = texture2D(lampDown, vLightMapUv).rgb;
      vec3 lampU = texture2D(lampUp, vLightMapUv).rgb;
      reflectedLight.indirectDiffuse += lampD * lampD * lampDownLight + lampU * lampU * lampUpLight;`,
    );
}

// The cloth's gathers: the zig-zag of its mesh is too fine to see, and the room is drawn without normals
function gatherCurtain(shader: Parameters<THREE.Material["onBeforeCompile"]>[0]) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying float vAlong;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = position.z;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying float vAlong;")
    .replace(
      "#include <opaque_fragment>",
      `#include <opaque_fragment>
      float fold = .6 * sin(vAlong * 46.) + .4 * sin(vAlong * 97. + 1.3);
      gl_FragColor.rgb *= 1. + .3 * fold;
      gl_FragColor.a = clamp(gl_FragColor.a + .1 * fold, 0., 1.);`,
    );
}

function roomTex(name: string, srgb = true, res = ROOM_RES) {
  return new THREE.TextureLoader().loadAsync(`${ROOM_URL}${name}-${res}.webp`).then((t) => {
    // glTF UVs: no flip
    t.flipY = false;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

export function loadRoom(mode: Mode): Promise<RoomData> {
  return (roomLoad ||= (async () => {
    const draco = new DRACOLoader().setDecoderPath(`${ASSETS}/draco/`);
    const names = [...new Set(Object.values(ROOM_ALBEDO).map((a) => a[0]).filter((n): n is string => !!n))];
    const lm: RoomData["lm"] = {};
    const view: RoomData["view"] = {};
    const pending: Partial<Record<Mode, Promise<void>>> = {};
    // per-mode maps: the current mode's first, the others once a first view is up (loadModes)
    // the atlas's islands sit a few texels apart: smaller mips would blend neighbours (light is smooth anyway)
    const atlasTex = (name: string, res = ROOM_RES) =>
      roomTex(name, true, res).then((l) => {
        l.channel = 1;
        l.wrapS = l.wrapT = THREE.ClampToEdgeWrapping;
        l.generateMipmaps = false;
        l.minFilter = THREE.LinearFilter;
        return l;
      });
    const perMode = (m: Mode) =>
      (pending[m] ||= Promise.all([atlasTex(`lm-${m}`), roomTex(`view-${m}`)]).then(([l, v]) => {
        v.wrapS = v.wrapT = THREE.ClampToEdgeWrapping;
        lm[m] = l;
        view[m] = v;
      }));
    const [gltf, meta, texs, lampDown, lampUp] = await Promise.all([
      new GLTFLoader().setDRACOLoader(draco).loadAsync(`${ROOM_URL}room.glb`),
      fetch(`${ROOM_URL}room.json`).then((r) => r.json() as Promise<RoomMeta>),
      Promise.all(names.map((n) => roomTex(n))),
      atlasTex("lm-lamp-down"),
      // only a soft glow on the walls: the half-size map everywhere
      atlasTex("lm-lamp-up", "lo"),
      perMode(mode),
    ]);
    draco.dispose();
    lampUniforms.lampDown.value = lampDown;
    lampUniforms.lampUp.value = lampUp;
    const tex = Object.fromEntries(names.map((n, i) => [n, texs[i]]));
    const mats: Record<string, THREE.MeshBasicMaterial> = {};
    const fx: Record<string, THREE.MeshBasicMaterial> = {};
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const key = (o.material as THREE.Material).name.replace(/\.\d+$/, "");
      o.geometry.deleteAttribute("normal");
      if (key in ROOM_ALBEDO) {
        const [t, c] = ROOM_ALBEDO[key];
        // created with a lightmap: swapping it per mode then never changes the shader
        o.material = mats[key] ||= new THREE.MeshBasicMaterial({
          name: key,
          map: t ? tex[t] : null,
          lightMap: lm[mode],
          color: c ? new THREE.Color().setRGB(...c, THREE.LinearSRGBColorSpace) : 0xffffff,
        });
        mats[key].onBeforeCompile = addLampLayers;
      } else {
        // 'void': the black board behind the wainscot (build.py)
        o.material = fx[key] ||= new THREE.MeshBasicMaterial({
          name: key,
          color: key === "void" ? 0 : 0xffffff,
          map: key === "view" ? view[mode] : null,
          side: THREE.DoubleSide,
          transparent: key === "curtain",
          opacity: 0.88,
          depthWrite: key !== "curtain",
        });
        if (key === "curtain") {
          fx[key].onBeforeCompile = gatherCurtain;
          // nothing see-through is ever behind it, but the glasses are often in front
          o.renderOrder = -2;
        }
      }
    });
    return (roomData = {
      group: gltf.scene,
      meta,
      mats: Object.values(mats),
      fx,
      lm,
      view,
      perMode,
      loadModes: () => {
        for (const m of MODES)
          perMode(m).catch(() => {
            delete pending[m];
          });
      },
      lampLight: { down: lampUniforms.lampDownLight.value, up: lampUniforms.lampUpLight.value },
    });
  })().catch((err) => {
    roomLoad = null;
    throw err;
  }));
}

// Starts the room's download (or joins it). Never rejects: without the room a kit lamp opens in the placeholder.
export function preloadRoom(mode: Mode = "gece") {
  return loadRoom(mode).catch((err) => {
    console.warn("room", err);
  });
}

// The room's back right corner cleared for a floor lamp (scene/mount.ts CORNER), set back for every other lamp: its
// potted plant (room.glb plant1_*, its soil a part of the shared soil mesh), and the window table's chair on the
// corner's side (a part of the furniture mesh), which would stand between the lamp and the camera. Their baked shadows
// stay.
const CLEARED: Record<string, [number, number, number, number]> = {
  // x0, x1, z0, z1 of the triangles taken out of a merged mesh
  soil: [2.2, 3.2, -6.4, -5.5],
  walnut: [1.95, 2.8, -5.7, -4.97],
};

export function clearCorner(R: RoomData, clear: boolean) {
  R.group.traverse((o) => {
    if (o.name.startsWith("plant1_")) o.visible = !clear;
    const cut = CLEARED[o.name];
    if (!cut || !(o instanceof THREE.Mesh)) return;
    const full = (o.userData.full ??= o.geometry) as THREE.BufferGeometry;
    o.geometry = clear ? (o.userData.cut ??= without(full, cut)) : full;
  });
}

// a mesh's geometry without its triangles over a floor area
function without(geo: THREE.BufferGeometry, [x0, x1, z0, z1]: [number, number, number, number]) {
  const pos = geo.getAttribute("position");
  const tri = geo.index ? Array.from(geo.index.array) : Array.from({ length: pos.count }, (_, i) => i);
  const keep: number[] = [];
  for (let i = 0; i < tri.length; i += 3) {
    const t = tri.slice(i, i + 3);
    const x = t.reduce((s, k) => s + pos.getX(k), 0) / 3;
    const z = t.reduce((s, k) => s + pos.getZ(k), 0) / 3;
    if (!(x > x0 && x < x1 && z > z0 && z < z1)) keep.push(...t);
  }
  const cut = geo.clone();
  cut.setIndex(keep);
  return cut;
}
