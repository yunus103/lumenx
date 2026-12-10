// A waiter call button's red signal (KitSpec call): a glow drawn over the button's own turned surface and a small red
// light at it, both dark until the visitor presses the button (Viewer setCall).
import * as THREE from "three";
import type { KitLamp } from "../kit/build";
import type { KitSpec } from "../kit/specs";

const CM = 0.01;
// the signal's colour (linear) and its glow over the button's surface, against the viewer's lamp units
const RED = new THREE.Color().setRGB(1, 0.035, 0.05, THREE.LinearSRGBColorSpace);
const GLOW = 0.55;
// what of the button's own look (lit by the room) still shows through when lit: its red, a little of the rest, as a
// red acrylic or a red-lit cap; added light alone turns a bright white or metal cap pink, not red
const FILTER = new THREE.Color().setRGB(0.85, 0.08, 0.08, THREE.LinearSRGBColorSpace);
const CLEAR = new THREE.Color(1, 1, 1);
// the red light it casts round the button (the hat's top, the table close by), and how far it reaches (m)
const LIGHT = 0.012;
const REACH = 0.6;
// the glow stands this far off the button's surface (cm), clear of its depth
const LIFT = 0.03;

export interface CallButton {
  glow: THREE.MeshBasicMaterial;
  light: THREE.PointLight;
  // the button's middle in the lamp's frame and the radius a press is caught in (m)
  centre: THREE.Vector3;
  radius: number;
  set(on: boolean): void;
}

export function callButton(lamp: KitLamp, spec: KitSpec, call: NonNullable<KitSpec["call"]>): CallButton {
  const profile = { hat: spec.hat?.profile, glass: spec.glass?.profile, opal: spec.opal?.profile, body: spec.body?.profile }[call.part] ?? [];
  // the run from the button's foot up: from the last point at `from` (a flat step leading in to it is the top face it
  // stands on)
  const start = profile.reduce((at, p, i) => (p[1] <= call.from + 1e-6 ? i : at), 0);
  const run = profile.slice(start);
  const pts = run.map(([r, y]) => new THREE.Vector2(r > 0 ? (r + LIFT) * CM : 0, (y + LIFT / 2) * CM));
  // drawn as: its colour + what is behind it x blendColor
  const glow = new THREE.MeshBasicMaterial({
    color: 0,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.ConstantColorFactor,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  glow.blendColor.copy(CLEAR);
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), glow);
  mesh.castShadow = false;
  lamp.group.add(mesh);
  const ys = run.map((p) => p[1]);
  const y0 = Math.min(...ys) * CM;
  const y1 = Math.max(...ys) * CM;
  const r = Math.max(...run.map((p) => p[0])) * CM;
  const centre = new THREE.Vector3(0, (y0 + y1) / 2, 0);
  const light = new THREE.PointLight(RED, 0, REACH, 2);
  light.position.copy(centre);
  lamp.group.add(light);
  return {
    glow,
    light,
    centre,
    // a fingertip's slack round a button a couple of centimetres across
    radius: Math.max(r, (y1 - y0) / 2) * 1.5 + 0.004,
    set(on) {
      glow.color.copy(RED).multiplyScalar(on ? GLOW : 0);
      glow.blendColor.copy(on ? FILTER : CLEAR);
      light.intensity = on ? LIGHT : 0;
    },
  };
}
