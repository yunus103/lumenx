// Wall, floor and console lamps (KitSpec mount) in the table scene: a wall lamp hangs on a plastered partition wall
// behind the table, a floor lamp stands in a corner of the room, a large lamp on a console table against a wall. Each
// gets its own camera and orbit range.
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
// A floor lamp's corner: the room's back right one, between the window wall (x) and the back wall (z), at their
// wainscots' faces; its potted plant is taken away (Viewer.attachRoom). The lamp faces into the room along the
// diagonal and stands GAP clear of both walls.
export const CORNER = { x: 2.97, z: -6.27, rot: -Math.PI / 4, gap: 0.04 };
// The console: against the front wall's wainscot (z), between the middle and the window tables, under a sconce. The
// lamp stands near its end towards the middle of the room (low x), its front facing the room (-z).
const CONSOLE = { x: 1.22, z: 2.87, w: 1.3, d: 0.4, h: 0.8 };
const CONSOLE_ROT = Math.PI;
// a console lamp's side stays this far in from the top's end
const CONSOLE_END = 0.09;

const box = (g: THREE.Object3D) => new THREE.Box3().setFromObject(g);

// Moves the lamp's group to its place, before its lights are set out round it.
export function placeMounted(lamp: KitLamp) {
  const g = lamp.group;
  if (lamp.mount === "floor") g.rotation.y = CORNER.rot;
  if (lamp.mount === "console") g.rotation.y = CONSOLE_ROT;
  g.updateWorldMatrix(true, true);
  const b = box(g);
  const c = b.getCenter(new THREE.Vector3());
  if (lamp.mount === "wall") g.position.set(-c.x, Math.max(WALL_MID - c.y, WAIN + WAIN_CLEAR - b.min.y), WALL_Z - (lamp.wallZ ?? b.min.z));
  else if (lamp.mount === "floor") g.position.set(CORNER.x - CORNER.gap - b.max.x, FLOOR, CORNER.z + CORNER.gap - b.min.z);
  else g.position.set(CONSOLE.x - CONSOLE.w / 2 + CONSOLE_END - b.min.x, FLOOR + CONSOLE.h, CONSOLE.z - CONSOLE.d / 2 - c.z);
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

// The room round a lamp takes its light (the baked room is unlit by it): its floor (and walls and wainscot, `walls`)
// drawn again on top, lit by the lamp's lights only (shadowed) and added. A wall lamp's own partition is lit live.
function roomLight(v: Viewer, walls: boolean) {
  const g = new THREE.Group();
  for (const name of walls ? ["parquet", "plaster", "panel"] : ["parquet"]) {
    const src = findMesh(name);
    const room = roomData?.mats.find((m) => m.name === name);
    if (!src || !room) continue;
    const lam = new THREE.MeshLambertMaterial({ map: room.map, color: room.color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, flatShading: true, polygonOffset: true, polygonOffsetFactor: -2 });
    v.mats.push(lam);
    lampLightOnly(lam);
    const mesh = new THREE.Mesh(src.geometry, lam);
    src.updateWorldMatrix(true, false);
    mesh.applyMatrix4(src.matrixWorld);
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  v.root.add(g);
  v.addRoomPart(g);
}

// The room's furniture (chairs, tables, the banquette) drawn again with the lamp, into depth only: the room is drawn
// first and the lamp over it (FocusedRoomPass), so a chair between the camera and a lamp standing in the room would
// otherwise show behind it.
function furnitureDepth(v: Viewer) {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false });
  v.mats.push(m);
  for (const name of ["walnut", "fabric"]) {
    const src = findMesh(name);
    if (!src) continue;
    const mesh = new THREE.Mesh(src.geometry, m);
    src.updateWorldMatrix(true, false);
    mesh.applyMatrix4(src.matrixWorld);
    mesh.renderOrder = -10;
    v.root.add(mesh);
  }
}

// A soft contact shadow on the floor under a box (a floor lamp's foot, a console's legs), by day and night
function contactShadow(v: Viewer, b: THREE.Box3, opacity: number, spread: number) {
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
  const m = new THREE.MeshBasicMaterial({ color: 0, alphaMap: tex, transparent: true, opacity, depthWrite: false });
  v.mats.push(m);
  const size = b.getSize(new THREE.Vector3());
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(size.x * spread + 0.06, size.z * spread + 0.06).rotateX(-Math.PI / 2), m);
  blob.position.set((b.min.x + b.max.x) / 2, FLOOR + 0.002, (b.min.z + b.max.z) / 2);
  v.root.add(blob);
  v.addRoomPart(blob);
}

// the lamp's meshes reaching down to the floor: its foot
function footBox(lamp: KitLamp) {
  const b = new THREE.Box3();
  lamp.group.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      const bb = new THREE.Box3().setFromObject(o);
      if (bb.min.y < FLOOR + 0.03) b.union(bb);
    }
  });
  return b;
}

// A box whose texture keeps the room's scale on every face (`tile` m per repeat) instead of stretching once over each
function scaledBox(w: number, h: number, d: number, tile: number) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  // faces px, nx, py, ny, pz, nz, four corners each: their size across (u) and up (v)
  const faces: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) {
    const [fu, fv] = faces[Math.floor(i / 4)];
    uv.setXY(i, (uv.getX(i) * fu) / tile, (uv.getY(i) * fv) / tile);
  }
  return geo;
}

// A walnut console table against the front wall in the room's own walnut: a top with a thin edge, a deep apron with a
// drawer line, four slim square legs and a low shelf. Lit live (sun, room light, the lamp). Returns the top's
// material, which takes the lamp body's shadow (KitLamp receive).
function consoleTable(v: Viewer) {
  const g = new THREE.Group();
  g.position.set(CONSOLE.x, FLOOR, CONSOLE.z - CONSOLE.d / 2);
  const walnut = roomMap("walnut");
  const tint = (k: number) => new THREE.Color().setRGB(0.62 * k, 0.55 * k, 0.5 * k, THREE.LinearSRGBColorSpace);
  // satin, not glossy: at the low angle it's seen from, a sharper finish mirrors the bright room white by day
  const top = v.mat({ color: walnut ? tint(0.72) : "#5a3a26", map: walnut, roughness: 0.62, envMapIntensity: 0.35 });
  const body = v.mat({ color: walnut ? tint(0.66) : "#4e3221", map: walnut, roughness: 0.55 });
  const dark = v.mat({ color: "#120c08", roughness: 0.8 });
  const { w, d, h } = CONSOLE;
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const tile = 1.2;
  const t = 0.03;
  part(scaledBox(w, t, d, tile), top, 0, h - t / 2, 0);
  // the apron, set back a little under the top
  const ah = 0.12;
  const inset = 0.025;
  part(scaledBox(w - 2 * inset, ah, d - 2 * inset, tile), body, 0, h - t - ah / 2, 0);
  // two drawers: the reveal between them and a small brass knob on each
  const front = -(d / 2 - inset) - 0.001;
  part(new THREE.BoxGeometry(0.004, ah - 0.02, 0.002), dark, 0, h - t - ah / 2, front);
  const brass = v.mat({ color: "#b8925a", metalness: 1, roughness: 0.35 });
  const knob = new THREE.SphereGeometry(0.011, 16, 12);
  for (const x of [-(w / 4), w / 4]) part(knob, brass, x, h - t - ah / 2, front - 0.006);
  // legs, slightly tapered towards the floor
  const lh = h - t - ah;
  const leg = new THREE.CylinderGeometry(0.022, 0.016, lh, 4, 1).rotateY(Math.PI / 4);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(leg, body, sx * (w / 2 - inset - 0.02), lh / 2, sz * (d / 2 - inset - 0.02));
  // the low shelf between them
  part(scaledBox(w - 2 * inset - 0.04, 0.02, d - 2 * inset - 0.04, tile), body, 0, 0.16, 0);
  v.root.add(g);
  g.updateWorldMatrix(true, true);
  return { top, box: new THREE.Box3().setFromObject(g) };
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

// The scene round a wall, floor or console lamp, its camera, orbit range and reflection probe. A floor or console
// lamp is framed in its own frame (turned to face into the room): `az` turns the camera off its front, the orbit's
// azimuth range is relative to that front too.
export function mountScene(v: Viewer, lamp: KitLamp, variant: Variant) {
  const mount = lamp.mount;
  if (mount === "wall") partition(v);
  let top: THREE.Material | null = null;
  if (mount === "console") {
    const table = consoleTable(v);
    top = table.top;
    if (variant !== "card") contactShadow(v, table.box, 0.5, 1.15);
  }
  if (lamp.wallZ !== undefined) cutAtWall(v, lamp);
  else if (variant !== "card") {
    roomLight(v, mount !== "wall");
    if (mount !== "wall") furnitureDepth(v);
    if (mount !== "console") {
      const foot = footBox(lamp);
      if (!foot.isEmpty()) contactShadow(v, foot, 0.55, 1.5);
    }
  }
  // the console's top takes the lamp body's shadow, as the dining table does
  if (top) lamp.receive(top);
  const b = box(lamp.group);
  const c = b.getCenter(new THREE.Vector3());
  const size = b.getSize(new THREE.Vector3());
  const rot = lamp.group.rotation.y;
  const front = new THREE.Vector3(Math.sin(rot), 0, Math.cos(rot));
  // in front of the lamp's metal, at its middle
  v.probe.copy(c).addScaledVector(front, Math.max(size.x, size.z) / 2 + 0.08);
  const look = {
    wall: { fov: 25, margin: 1.7, az: 22, el: -4, drop: 0 },
    floor: { fov: 34, margin: 1.22, az: 0, el: 12, drop: 0 },
    // the lamp with the console's top and front under it, seen from a little above its top
    console: { fov: 30, margin: 1.9, az: -18, el: 11, drop: 0.2 },
    table: { fov: 34, margin: 1.22, az: 16, el: 12, drop: 0 },
  }[mount];
  const width = Math.max(size.x, size.z);
  const frame = Math.max(size.y, width / 1.25) * look.margin;
  const d = frame / 2 / Math.tan(THREE.MathUtils.degToRad(look.fov / 2));
  const az = rot + THREE.MathUtils.degToRad(look.az);
  const el = THREE.MathUtils.degToRad(look.el);
  const t = c.clone();
  t.y -= look.drop * size.y;
  const pos: [number, number, number] = [t.x + d * Math.cos(el) * Math.sin(az), t.y + d * Math.sin(el), t.z + d * Math.cos(el) * Math.cos(az)];
  v.setCamera(pos, [t.x, t.y, t.z], look.fov);
  if (!v.ctl) return;
  if (mount === "wall")
    Object.assign(v.ctl, { minDistance: 0.25, maxDistance: Math.max(2.2, d * 1.3), minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minPolarAngle: 0.35, maxPolarAngle: 2.3 });
  // between the corner's two walls, short of the window table (+) and the back middle table (-)
  else if (mount === "floor")
    Object.assign(v.ctl, { minDistance: 0.5, maxDistance: Math.max(2.6, d * 1.1), minAzimuthAngle: rot - 0.6, maxAzimuthAngle: rot + 0.4, minPolarAngle: 0.35, maxPolarAngle: 1.75 });
  // clear of the middle table (+) and the window table (-) in front of the console
  else Object.assign(v.ctl, { minDistance: 0.35, maxDistance: Math.max(1.9, d * 1.1), minAzimuthAngle: rot - 0.6, maxAzimuthAngle: rot + 0.3, minPolarAngle: 0.35, maxPolarAngle: 1.6 });
}
