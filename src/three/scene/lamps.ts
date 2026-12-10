// Table lamp builder: kit lamps from their measured spec. Returns where its light sits and how tall it is; `dummy`
// lamps (background tables) only get a glowing shade.
import * as THREE from "three";
import { coarse } from "../env";
import { pointLight } from "../geometry";
import { buildLamp, type KitLamp } from "../kit/build";
import { callButton } from "./call";
import type { Viewer } from "../Viewer";

export interface LampInfo {
  bulbY: number;
  h: number;
  lamp?: KitLamp;
}

// Kit lamps: total output of the light leaving the shade (same 5 W class as Avior's main light)
export const KIT_OUTPUT = 1.1;
// Share of it in the exit lights (the pool on the table and the room), relative to the shade's own glow: at 1 the
// table next to the foot came out hotter than in the product's table photo
const KIT_POOL = 0.78;
// Range of the exit lights' shadows: it covers the room; anything beyond it would read as shadowed. (The body is
// not in these maps, the table takes its shadow from the kit, so the bias only has to keep plates and napkins free
// of acne.)
const KIT_SHADOW_FAR = 4;
// the light a wall lamp's fabric shade lets through onto the wall, against the lamp's output
const WALL_GLOW = 0.05;
// how far in front of a cutting wall plane (KitSpec wall) a wall lamp's lights stay (m)
const WALL_GAP = 0.02;

// Lamps built by the kit from a photo-measured spec. Light leaving the shade's bottom opening comes off the
// whole lit liner, not a point on the axis (the neck would shadow the body), so shadowed points on a ring just
// inside the opening carry it. The lamp's own parts ignore them: the kit lights its body from the liner and
// computes the fabric's glow in its shader, from the same intensity. Built from the viewer's current spec (a finish's
// variant or the lamp's own).
// `place` (wall and floor lamps, KitSpec mount) moves the lamp's group before its lights are set out round it.
export function kitLamp(v: Viewer, parent: THREE.Object3D, dummy: boolean, place?: (lamp: KitLamp) => void): LampInfo & { lamp: KitLamp } {
  const lamp = buildLamp(v.lampSpec!, dummy);
  parent.add(lamp.group);
  place?.(lamp);
  v.emitters.push(...lamp.emitters);
  const seen = new Set<THREE.Material>();
  lamp.group.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || seen.has(o.material)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    seen.add(m);
    v.mats.push(m);
    for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) v.texs.push(t);
  });
  const info = { bulbY: lamp.lampPos.y, h: lamp.height, lamp };
  if (dummy) return info;
  v.kit = lamp;
  const call = v.lampSpec!.call;
  if (call) {
    v.call = callButton(lamp, v.lampSpec!, call);
    v.mats.push(v.call.glow);
  }
  // Three points on the opening plane. Below it they make the pool; above it they get out through the walls (the
  // fabric casts its shadow from its outer faces only), which is the light the shade transmits into the room, so
  // no separate glow light is needed. All of them shadowed: the body must shade the table under it. Six looked
  // the same and doubled the shader size of every material in the scene (cold compile time).
  const n = 3;
  const res = coarse ? 256 : 512;
  // an assembly's: three on each head's ring, wherever the lamp and its heads stand
  lamp.group.updateWorldMatrix(true, false);
  const spots = lamp.exits
    ? lamp.exits.flatMap((e) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i * Math.PI * 2) / n + 0.5;
          const q = new THREE.Vector3(Math.sin(a) * e.r, e.y, Math.cos(a) * e.r).applyMatrix4(e.m);
          // in front of a wall plane cutting the lamp (KitSpec wall), not inside the plaster
          if (lamp.wallZ !== undefined) q.z = Math.max(q.z, lamp.wallZ + WALL_GAP);
          return q.applyMatrix4(lamp.group.matrixWorld);
        })
      )
    : null;
  for (let i = 0; i < (spots?.length ?? n); i++) {
    const a = (i * Math.PI * 2) / n + 0.5;
    const p = spots?.[i];
    const l = p ? pointLight(6, p.x, p.y, p.z) : pointLight(6, Math.sin(a) * lamp.exit.r, lamp.exit.y, Math.cos(a) * lamp.exit.r);
    l.castShadow = true;
    l.shadow.mapSize.set(res, res);
    l.shadow.bias = -0.0002;
    l.shadow.normalBias = 0.0008;
    l.shadow.radius = 8;
    l.shadow.camera.near = 0.004;
    l.shadow.camera.far = KIT_SHADOW_FAR;
    v.addLight(l, (KIT_OUTPUT * KIT_POOL) / n, "main");
  }
  // a wall lamp's shade blocks those (build.ts): the light its fabric lets through, in its colour, lights the wall
  // round it, from the light's place and unshadowed
  if (lamp.mount === "wall" && lamp.glowTint) {
    const q = lamp.lampPos.clone();
    if (lamp.wallZ !== undefined) q.z = Math.max(q.z, lamp.wallZ + WALL_GAP);
    const p = lamp.group.localToWorld(q);
    const t = lamp.glowTint.clone();
    const l = v.addLight(pointLight(6, p.x, p.y, p.z), KIT_OUTPUT * WALL_GLOW, "main");
    l.userData.tint = t.multiplyScalar(1 / Math.max(t.r, t.g, t.b));
  }
  return info;
}
