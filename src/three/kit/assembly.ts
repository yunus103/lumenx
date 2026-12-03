// Assembly parts (KitSpec parts, see Part in specs): bars swept along a path, rods along a smooth curve, plate outlines
// and the poses that place them in the lamp's frame. Centimetres in the spec, metres here.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CM } from "./materials";
import type { Part, Pose } from "./specs";

type Tube = Extract<Part, { kind: "tube" }>;
type Rod = Extract<Part, { kind: "rod" }>;
type PlatePart = Extract<Part, { kind: "plate" }>;

const v3 = ([x, y, z]: [number, number, number]) => new THREE.Vector3(x * CM, y * CM, z * CM);

// The pose's matrix: rotated z first, then x (tilt), then y (turn), then moved to `at`
export function poseMatrix(p: Pose) {
  const [rx, ry, rz] = (p.rot ?? [0, 0, 0]).map((d) => (d * Math.PI) / 180);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ"));
  return new THREE.Matrix4().compose(v3(p.at ?? [0, 0, 0]), q, new THREE.Vector3(1, 1, 1));
}

export const posed = (p: Pose) => !!(p.at || p.rot);

// Positions and normals; each triangle wound to face its vertices' normals.
class Builder {
  pos: number[] = [];
  nor: number[] = [];
  idx: number[] = [];
  vert(p: THREE.Vector3, n: THREE.Vector3) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    return this.pos.length / 3 - 1;
  }
  tri(a: number, b: number, c: number) {
    const P = (i: number) => new THREE.Vector3(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]);
    const N = (i: number) => new THREE.Vector3(this.nor[i * 3], this.nor[i * 3 + 1], this.nor[i * 3 + 2]);
    const f = P(b).sub(P(a)).cross(P(c).sub(P(a)));
    if (f.lengthSq() < 1e-20) return;
    if (f.dot(N(a).add(N(b)).add(N(c))) < 0) this.idx.push(a, c, b);
    else this.idx.push(a, b, c);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setIndex(this.idx);
    return g;
  }
}

// A section point: offset `u` along the frame's side and `v` along its normal (m), and its own normal there
interface Sec {
  u: number;
  v: number;
  nu: number;
  nv: number;
}

function section(t: Tube): Sec[] {
  if (!t.size) {
    const r = (t.r ?? 0.5) * CM;
    return Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * 2 * Math.PI;
      return { u: Math.cos(a) * r, v: Math.sin(a) * r, nu: Math.cos(a), nv: Math.sin(a) };
    });
  }
  const [w, h] = t.size.map((s) => (s / 2) * CM);
  const rc = Math.min((t.round ?? 0) * CM, w, h);
  const out: Sec[] = [];
  // the corners anticlockwise from the +u +v one, each an arc (or a point with the two faces' normals)
  [[w, h, 0], [-w, h, 1], [-w, -h, 2], [w, -h, 3]].forEach(([cu, cv, k]) => {
    const a0 = (k * Math.PI) / 2;
    if (rc <= 0) {
      // the face before the corner, then the one after it: +u, +v, -u, -v round the section
      const faces = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      out.push({ u: cu, v: cv, nu: faces[k][0], nv: faces[k][1] });
      out.push({ u: cu, v: cv, nu: faces[(k + 1) % 4][0], nv: faces[(k + 1) % 4][1] });
      return;
    }
    const ou = cu - Math.sign(cu) * rc;
    const ov = cv - Math.sign(cv) * rc;
    for (let i = 0; i <= 6; i++) {
      const a = a0 + (i / 6) * (Math.PI / 2);
      out.push({ u: ou + rc * Math.cos(a), v: ov + rc * Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) });
    }
  });
  out.push(out[0]);
  return out;
}

// A bar swept along its path (Part "tube"): stations along the centre line, each with the section's frame carried
// from the last without twist; a sharp corner is two rings on the mitre plane, one per leg's frame (so its faces keep
// their own normals), a bend an arc of rings. Flat caps at the ends.
export function tubeGeometry(t: Tube) {
  const P = t.path.map(v3);
  const sec = section(t);
  const bends = t.path.slice(1, -1).map((_, i) => (Array.isArray(t.bend) ? (t.bend[i] ?? 0) : (t.bend ?? 0)) * CM);
  const d0 = P[1].clone().sub(P[0]).normalize();
  const n0 = Math.abs(d0.z) > 0.99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  n0.addScaledVector(d0, -n0.dot(d0)).normalize();
  // stations: point, direction, normal; `mitre` the corner plane's normal for a sharp corner's two rings
  const st: { p: THREE.Vector3; d: THREE.Vector3; n: THREE.Vector3; mitre?: THREE.Vector3 }[] = [];
  let d = d0.clone();
  let n = n0.clone();
  const turn = (to: THREE.Vector3) => {
    const q = new THREE.Quaternion().setFromUnitVectors(d, to);
    n = n.clone().applyQuaternion(q);
    n.addScaledVector(to, -n.dot(to)).normalize();
    d = to.clone();
  };
  st.push({ p: P[0], d: d.clone(), n: n.clone() });
  for (let i = 1; i < P.length - 1; i++) {
    const dIn = P[i].clone().sub(P[i - 1]).normalize();
    const dOut = P[i + 1].clone().sub(P[i]).normalize();
    const R = bends[i - 1];
    const cos = THREE.MathUtils.clamp(dIn.dot(dOut), -1, 1);
    const theta = Math.acos(cos);
    if (theta < 1e-4) continue;
    if (R <= 0) {
      const m = dIn.clone().add(dOut).normalize();
      st.push({ p: P[i], d: d.clone(), n: n.clone(), mitre: m });
      turn(dOut);
      st.push({ p: P[i], d: d.clone(), n: n.clone(), mitre: m });
      continue;
    }
    // an arc tangent to both legs
    const tl = Math.min(R * Math.tan(theta / 2), P[i].distanceTo(P[i - 1]) * 0.999, P[i].distanceTo(P[i + 1]) * 0.999);
    const r = tl / Math.tan(theta / 2);
    const a = P[i].clone().addScaledVector(dIn, -tl);
    const axis = dIn.clone().cross(dOut).normalize();
    const toC = axis.clone().cross(dIn).normalize();
    const c = a.clone().addScaledVector(toC, r);
    const steps = Math.max(4, Math.ceil(theta / (Math.PI / 24)));
    for (let k = 0; k <= steps; k++) {
      const q = new THREE.Quaternion().setFromAxisAngle(axis, (theta * k) / steps);
      const p = a.clone().sub(c).applyQuaternion(q).add(c);
      turn(dIn.clone().applyQuaternion(q).normalize());
      st.push({ p, d: d.clone(), n: n.clone() });
    }
  }
  turn(P[P.length - 1].clone().sub(P[P.length - 2]).normalize());
  st.push({ p: P[P.length - 1], d: d.clone(), n: n.clone() });

  const B = new Builder();
  const rings = st.map(({ p, d, n, mitre }) => {
    const side = d.clone().cross(n).normalize();
    return sec.map((s) => {
      const o = side.clone().multiplyScalar(s.u).addScaledVector(n, s.v);
      // on a mitre, slid along the leg onto the corner plane
      if (mitre) o.addScaledVector(d, -o.dot(mitre) / d.dot(mitre));
      return B.vert(p.clone().add(o), side.clone().multiplyScalar(s.nu).addScaledVector(n, s.nv).normalize());
    });
  });
  for (let k = 0; k + 1 < rings.length; k++) {
    // the two rings of one mitre share their positions: nothing between them
    if (st[k].mitre && st[k + 1].mitre && st[k].p === st[k + 1].p) continue;
    const A = rings[k];
    const C = rings[k + 1];
    for (let j = 0; j + 1 < A.length; j++) {
      B.tri(A[j], A[j + 1], C[j + 1]);
      B.tri(A[j], C[j + 1], C[j]);
    }
  }
  // flat end caps
  for (const [k, sign] of [[0, -1], [st.length - 1, 1]] as const) {
    const { p, d, n } = st[k];
    const side = d.clone().cross(n).normalize();
    const nrm = d.clone().multiplyScalar(sign);
    const centre = B.vert(p, nrm);
    const ring = sec.map((s) => B.vert(p.clone().addScaledVector(side, s.u).addScaledVector(n, s.v), nrm));
    for (let j = 0; j + 1 < ring.length; j++) B.tri(centre, ring[j], ring[j + 1]);
  }
  return B.geometry();
}

// A round rod along a smooth curve through its points (Part "rod"), open ends rounded
export function rodGeometry(t: Rod) {
  const curve = new THREE.CatmullRomCurve3(t.points.map(v3), !!t.closed, "centripetal");
  const r = t.r * CM;
  const seg = Math.min(1200, Math.max(48, Math.ceil(curve.getLength() / (r * 0.8))));
  const tube = new THREE.TubeGeometry(curve, seg, r, 16, !!t.closed);
  tube.deleteAttribute("uv");
  if (t.closed) return tube;
  const end = (p: THREE.Vector3) => {
    const s = new THREE.SphereGeometry(r, 16, 12).translate(p.x, p.y, p.z);
    s.deleteAttribute("uv");
    return s;
  };
  return mergeGeometries([tube.toNonIndexed(), end(curve.getPoint(0)).toNonIndexed(), end(curve.getPoint(1)).toNonIndexed()]);
}

// A plate's outline (Part "plate") as Plate `d` loops in hundredths of a cm, with its box: its own `d`, or a rectangle
// with rounded corners (a disc when they meet)
export function plateOutline(t: PlatePart): { d: string; w: number; h: number } {
  if (t.d) return { d: t.d, w: t.box![0], h: t.box![1] };
  const W = t.w * 100;
  const H = t.h * 100;
  const rc = Math.min((t.round ?? 0) * 100, W / 2, H / 2);
  const pts: [number, number][] = [];
  if (rc <= 0) pts.push([0, 0], [W, 0], [W, H], [0, H]);
  else
    [[W - rc, rc, -90], [W - rc, H - rc, 0], [rc, H - rc, 90], [rc, rc, 180]].forEach(([cx, cy, a0]) => {
      const n = Math.max(4, Math.round(rc / 15));
      for (let i = 0; i <= n; i++) {
        const a = ((a0 + (90 * i) / n) * Math.PI) / 180;
        pts.push([cx + rc * Math.cos(a), cy + rc * Math.sin(a)]);
      }
    });
  return { d: "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L") + " Z", w: W, h: H };
}
