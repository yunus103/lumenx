// Wall and floor lamps (KitSpec mount) in the table scene: a wall lamp hangs on a plastered partition wall behind the
// table, a floor lamp stands on the floor beside it. Each gets its own camera and orbit range.
import * as THREE from "three";
import type { KitLamp } from "../kit/build";
import type { Variant } from "../types";
import type { Viewer } from "../Viewer";
import { roomData } from "./room";

// the partition's face, behind the table (its back edge at -0.45); the wall lamp's middle above the floor (-0.75)
const WALL_Z = -0.62;
const WALL_MID = 0.8;
// the baked room's wainscot cap (build.py WAIN), its floor and ceiling
const WAIN = 0.45;
// a wall lamp's bottom stays this far above the cap (a tall sconce: Balsam, Berfin)
const WAIN_CLEAR = 0.15;
const FLOOR = -0.75;
const CEIL = 2.85;
// where a floor lamp's middle stands: right of the table's right end and back from it, clear of its chair in front
const FLOOR_SPOT = new THREE.Vector3(1.5, FLOOR, -1.0);

const box = (g: THREE.Object3D) => new THREE.Box3().setFromObject(g);

// Moves the lamp's group to its place, before its lights are set out round it.
export function placeMounted(lamp: KitLamp) {
  const g = lamp.group;
  g.updateWorldMatrix(true, true);
  const b = box(g);
  const c = b.getCenter(new THREE.Vector3());
  if (lamp.mount === "wall") g.position.set(-c.x, Math.max(WALL_MID - c.y, WAIN + WAIN_CLEAR - b.min.y), WALL_Z - (lamp.wallZ ?? b.min.z));
  else g.position.set(FLOOR_SPOT.x - c.x, FLOOR_SPOT.y, FLOOR_SPOT.z - c.z);
  g.updateWorldMatrix(true, true);
}

// The room's own texture for a material (plaster, walnut, parquet), once the baked room has loaded
const roomMap = (name: string) => roomData?.mats.find((m) => m.name === name)?.map ?? null;

// Point lights only: the lamp's light added over the baked room, which already has its daylight and sconces
function lampLightOnly(m: THREE.Material) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <lights_fragment_begin>",
      THREE.ShaderChunk.lights_fragment_begin
        .replace("#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0")
        .replace("#if ( NUM_HEMI_LIGHTS > 0 )", "#if 0")
    );
  };
  m.customProgramCacheKey = () => "lamp-light-only";
}

// A plastered partition wall from floor to ceiling, with the room's walnut wainscot, drawn with the room (out of focus
// with it, behind the hero table's chairs) but lit live: the lamp washes it at night, the sun by day.
function partition(v: Viewer) {
  const g = new THREE.Group();
  const w = 3.2;
  const d = 0.16;
  const plasterMap = roomMap("plaster");
  const plaster = v.mat({ color: plasterMap ? "#ffffff" : "#cfc4b2", map: plasterMap, roughness: 0.92 });
  const walnutMap = roomMap("walnut");
  const panel = v.mat({ color: new THREE.Color().setRGB(0.62, 0.55, 0.5, THREE.LinearSRGBColorSpace), map: walnutMap, roughness: 0.55 });
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  };
  const h = CEIL - FLOOR;
  part(new THREE.BoxGeometry(w, h, d), plaster, 0, FLOOR + h / 2, WALL_Z - d / 2);
  // panelling to the cap rail, its cap a little prouder
  const ph = WAIN - FLOOR - 0.03;
  part(new THREE.BoxGeometry(w + 0.04, ph, 0.025), panel, 0, FLOOR + ph / 2, WALL_Z + 0.0125);
  part(new THREE.BoxGeometry(w + 0.06, 0.035, 0.045), panel, 0, WAIN - 0.0175, WALL_Z + 0.0225);
  v.root.add(g);
  v.addRoomPart(g);
}

// The floor round a floor lamp takes its light (the baked floor is unlit by it): the room's floor drawn again on top,
// lit by the lamp's lights only and added; and a soft contact shadow under its base by day and night.
function floorLight(v: Viewer, lamp: KitLamp) {
  const g = new THREE.Group();
  const parquet = findMesh("parquet");
  if (parquet) {
    const lam = new THREE.MeshLambertMaterial({ map: roomMap("parquet"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, flatShading: true, polygonOffset: true, polygonOffsetFactor: -2 });
    v.mats.push(lam);
    lampLightOnly(lam);
    const mesh = new THREE.Mesh(parquet.geometry, lam);
    parquet.updateWorldMatrix(true, false);
    mesh.applyMatrix4(parquet.matrixWorld);
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  // the contact shadow: a soft dark ellipse as wide as the lamp's foot
  const b = new THREE.Box3();
  lamp.group.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      const bb = new THREE.Box3().setFromObject(o);
      if (bb.min.y < FLOOR + 0.03) b.union(bb);
    }
  });
  if (!b.isEmpty()) {
    const n = 64;
    const px = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const r = Math.hypot((i + 0.5) / n - 0.5, (j + 0.5) / n - 0.5) * 2;
        px[(j * n + i) * 4 + 3] = Math.round(255 * Math.max(0, 1 - r) ** 2);
      }
    const tex = new THREE.DataTexture(px, n, n);
    tex.needsUpdate = true;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    v.texs.push(tex);
    const m = new THREE.MeshBasicMaterial({ color: 0, alphaMap: tex, transparent: true, opacity: 0.55, depthWrite: false });
    v.mats.push(m);
    const size = b.getSize(new THREE.Vector3());
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.5 + 0.06, size.z * 1.5 + 0.06).rotateX(-Math.PI / 2), m);
    blob.position.set((b.min.x + b.max.x) / 2, FLOOR + 0.002, (b.min.z + b.max.z) / 2);
    g.add(blob);
  }
  v.root.add(g);
  v.addRoomPart(g);
}

// A wall plane through the lamp (KitSpec wall): what is behind the wall's face is cut away, in its shadows too
function cutAtWall(v: Viewer, lamp: KitLamp) {
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -WALL_Z);
  v.r.localClippingEnabled = true;
  lamp.group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) Object.assign(m, { clippingPlanes: [plane], clipShadows: true });
  });
}

function findMesh(material: string) {
  let hit: THREE.Mesh | null = null;
  roomData?.group.traverse((o) => {
    if (!hit && o instanceof THREE.Mesh && (o.material as THREE.Material).name === material) hit = o;
  });
  return hit as THREE.Mesh | null;
}

// The scene round a wall or floor lamp, its camera, orbit range and reflection probe
export function mountScene(v: Viewer, lamp: KitLamp, variant: Variant) {
  if (lamp.mount === "wall") partition(v);
  if (lamp.wallZ !== undefined) cutAtWall(v, lamp);
  else if (variant !== "card") floorLight(v, lamp);
  const b = box(lamp.group);
  const c = b.getCenter(new THREE.Vector3());
  const size = b.getSize(new THREE.Vector3());
  // in front of the lamp's metal, at its middle
  v.probe.set(c.x, c.y, b.max.z + 0.08);
  const wall = lamp.mount === "wall";
  const fov = wall ? 25 : 34;
  // the whole lamp with a margin, seen from a little to the right
  const frame = Math.max(size.y, size.x / 1.25) * (wall ? 1.7 : 1.22);
  const d = frame / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const az = THREE.MathUtils.degToRad(wall ? 22 : 16);
  const el = THREE.MathUtils.degToRad(wall ? -4 : 12);
  const pos: [number, number, number] = [c.x + d * Math.cos(el) * Math.sin(az), c.y + d * Math.sin(el), c.z + d * Math.cos(el) * Math.cos(az)];
  v.setCamera(pos, [c.x, c.y, c.z], fov);
  if (v.ctl)
    Object.assign(v.ctl, {
      minDistance: wall ? 0.25 : 0.5,
      maxDistance: wall ? Math.max(2.2, d * 1.3) : Math.max(3, d * 1.15),
      // the wall's face, or the room's right wall 1.6 m away
      minAzimuthAngle: wall ? -1.15 : -0.9,
      maxAzimuthAngle: wall ? 1.15 : 0.45,
      minPolarAngle: 0.35,
      maxPolarAngle: wall ? 2.3 : 1.75,
    });
}
