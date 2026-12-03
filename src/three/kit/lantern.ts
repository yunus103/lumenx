// Frame lanterns (KitSpec lantern): not turned. Flat parts (rings, rails, posts, plates) are panels: a 2D outline
// with holes, its edges swept with a small cross-section (rounded bevels, a chamfered lip) and its two faces flat
// caps, so flat faces shade flat and every edge and rounded corner shades smoothly, with true normals. Centimetres in
// the spec, metres here.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CM } from "./materials";
import type { Lantern, ProfilePoint } from "./specs";
import { hash01 } from "./salt";

type V2 = THREE.Vector2;
// a path point with its unit tangent; `sharp` corners are mitred (the outline turns there, normals split)
interface PathPt {
  p: V2;
  t: V2;
  sharp?: { tIn: V2; tOut: V2 };
}
// a cross-section point: u outward from the outline (towards the open side), v along the panel's normal, and its normal
interface SecPt {
  u: number;
  v: number;
  nu: number;
  nv: number;
}

// Positions, normals and triangles; each triangle is wound to face its vertices' normals. With `wood`, each vertex
// also carries its place in the current piece's grain frame (`piece`, Lantern wood) as the attribute kitWoodP.
class Builder {
  pos: number[] = [];
  nor: number[] = [];
  idx: number[] = [];
  wp: number[] | null = null;
  piece: (p: THREE.Vector3) => THREE.Vector3 = (p) => p;
  vert(p: THREE.Vector3, n: THREE.Vector3) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    if (this.wp) {
      const q = this.piece(p);
      this.wp.push(q.x, q.y, q.z);
    }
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
    if (this.wp) g.setAttribute("kitWoodP", new THREE.Float32BufferAttribute(this.wp, 3));
    g.setIndex(this.idx);
    return g;
  }
}

// A wood piece's grain frame (Lantern wood): y along its length `along` from its centre `o`, shifted in the field by
// a fixed amount per piece `k`, so pieces cut from one board still differ
function pieceFrame(o: THREE.Vector3, along: THREE.Vector3, k: number) {
  const a = along.clone().normalize();
  const e1 = new THREE.Vector3().crossVectors(a, Math.abs(a.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize();
  const e2 = new THREE.Vector3().crossVectors(e1, a);
  const off = new THREE.Vector3((hash01(k, 1) - 0.5) * 10, hash01(k, 2) * 40, (hash01(k, 3) - 0.5) * 6).multiplyScalar(CM);
  return (p: THREE.Vector3) => {
    const d = p.clone().sub(o);
    return new THREE.Vector3(d.dot(e1), d.dot(a), d.dot(e2)).add(off);
  };
}

// A profile (r, y in cm; corners as a body's) turned about the axis, each run between corners its own smooth lathe
function latheRuns(profile: ProfilePoint[], seg: number, n: number) {
  const runs: THREE.Vector2[][] = [[]];
  profile.forEach(([r, y, corner], i) => {
    runs[runs.length - 1].push(new THREE.Vector2(r * CM, y * CM));
    if (corner && i < profile.length - 1) runs.push([new THREE.Vector2(r * CM, y * CM)]);
  });
  return runs.map((run) => new THREE.LatheGeometry(run.length > 2 ? new THREE.SplineCurve(run).getSpacedPoints(n) : run, seg));
}

// A rounded rectangle, counter-clockwise from the bottom edge, centred on (cx, cy); `r` per corner (bottom-right,
// top-right, top-left, bottom-left) or one for all, 0 for a sharp mitred corner. `seg` points per quarter circle.
function rrect(w: number, h: number, r: number | number[], seg: number, cx = 0, cy = 0): PathPt[] {
  const rs = typeof r === "number" ? [r, r, r, r] : r;
  const out: PathPt[] = [];
  const corners = [
    [w / 2, -h / 2, -Math.PI / 2],
    [w / 2, h / 2, 0],
    [-w / 2, h / 2, Math.PI / 2],
    [-w / 2, -h / 2, Math.PI],
  ] as const;
  corners.forEach(([x, y, a0], i) => {
    const rc = Math.min(rs[i], w / 2, h / 2);
    const tIn = new THREE.Vector2(-Math.sin(a0), Math.cos(a0));
    const tOut = new THREE.Vector2(-Math.sin(a0 + Math.PI / 2), Math.cos(a0 + Math.PI / 2));
    if (rc <= 0) {
      out.push({ p: new THREE.Vector2(cx + x, cy + y), t: tIn.clone().add(tOut).normalize(), sharp: { tIn, tOut } });
      return;
    }
    // the arc's centre, rc in from both edges
    const ox = cx + x - Math.sign(x) * rc;
    const oy = cy + y - Math.sign(y) * rc;
    for (let k = 0; k <= seg; k++) {
      const a = a0 + (k / seg) * (Math.PI / 2);
      out.push({ p: new THREE.Vector2(ox + rc * Math.cos(a), oy + rc * Math.sin(a)), t: new THREE.Vector2(-Math.sin(a), Math.cos(a)) });
    }
  });
  return out;
}

const reversed = (path: PathPt[]): PathPt[] =>
  [...path].reverse().map((q) => ({
    p: q.p,
    t: q.t.clone().negate(),
    sharp: q.sharp && { tIn: q.sharp.tOut.clone().negate(), tOut: q.sharp.tIn.clone().negate() },
  }));

// An open cross-section from the front face's edge (v = +d/2) round the outline to the back face's (v = -d/2):
// `front` and `back` are each a rounded edge of that radius, or a chamfer `c` (45°) with soft ends `r`
type Edge = number | { c: number; r: number };
function edgeSection(d: number, front: Edge, back: Edge, seg: number): SecPt[] {
  // corner polyline (u, v, radius), clockwise in (u, v): along the front face, down the wall, back along the back face
  const pts: [number, number, number][] = [];
  const end = (e: Edge, s: 1 | -1) => {
    const v = (s * d) / 2;
    if (typeof e === "number") return [[-e - 1e-4, v, 0], [0, v, e]] as [number, number, number][];
    return [[-e.c - e.r - 1e-4, v, 0], [-e.c, v, e.r], [0, v - s * e.c, e.r]] as [number, number, number][];
  };
  pts.push(...end(front, 1));
  pts.push(...end(back, -1).reverse());
  // straighten the start and end: the first and last points sit on the faces, past which the cap takes over
  return roundPolyline(pts, seg);
}

// A polyline with each interior corner rounded by its radius: points with outward normals (clockwise travel, so
// outward is to the left: (-ty, tx))
function roundPolyline(pts: [number, number, number][], seg: number): SecPt[] {
  const out: SecPt[] = [];
  const nrm = (ax: number, ay: number, bx: number, by: number) => {
    const l = Math.hypot(bx - ax, by - ay);
    return [-(by - ay) / l, (bx - ax) / l];
  };
  for (let i = 0; i < pts.length; i++) {
    const [u, v, r] = pts[i];
    if (i === 0 || i === pts.length - 1) {
      const [a, b] = i === 0 ? [pts[0], pts[1]] : [pts[i - 1], pts[i]];
      const [nu, nv] = nrm(a[0], a[1], b[0], b[1]);
      out.push({ u, v, nu, nv });
      continue;
    }
    const [pu, pv] = pts[i - 1];
    const [qu, qv] = pts[i + 1];
    const n1 = nrm(pu, pv, u, v);
    const n2 = nrm(u, v, qu, qv);
    if (r <= 0) {
      out.push({ u, v, nu: n1[0], nv: n1[1] }, { u, v, nu: n2[0], nv: n2[1] });
      continue;
    }
    // clockwise travel turns the normal clockwise: from n1 down to n2
    const a1 = Math.atan2(n1[1], n1[0]);
    let a2 = Math.atan2(n2[1], n2[0]);
    if (a2 > a1) a2 -= 2 * Math.PI;
    const half = (a1 - a2) / 2;
    const bis = a1 - half;
    const dist = r / Math.cos(half);
    const ou = u - Math.cos(bis) * dist;
    const ov = v - Math.sin(bis) * dist;
    for (let k = 0; k <= seg; k++) {
      const a = a1 + (a2 - a1) * (k / seg);
      out.push({ u: ou + r * Math.cos(a), v: ov + r * Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) });
    }
  }
  return out;
}

// The plane a panel lies in: 2D (x, y) -> origin + x X + y Y; N = X × Y is its front
interface Axes {
  o: THREE.Vector3;
  x: THREE.Vector3;
  y: THREE.Vector3;
  n: THREE.Vector3;
}
const axes = (o: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3): Axes => ({ o, x, y, n: x.clone().cross(y).normalize() });
const at = (A: Axes, x: number, y: number, v: number) => A.o.clone().addScaledVector(A.x, x).addScaledVector(A.y, y).addScaledVector(A.n, v);
const dir = (A: Axes, x: number, y: number) => A.x.clone().multiplyScalar(x).addScaledVector(A.y, y);

// The section swept round a closed outline (`u` to the right of travel). Returns each frame's first and last section
// point in 2D, the edges of the front and back caps.
function sweep(B: Builder, A: Axes, path: PathPt[], sec: SecPt[]) {
  type Fr = { p: V2; m: V2; n: V2 };
  const right = (t: V2) => new THREE.Vector2(t.y, -t.x);
  const frames: Fr[] = path.flatMap((q): Fr[] => {
    if (!q.sharp) return [{ p: q.p, m: right(q.t), n: right(q.t) }];
    // a mitre: both sides' section points on the bisecting plane, each side with its own normals
    const n1 = right(q.sharp.tIn);
    const n2 = right(q.sharp.tOut);
    const m = n1.clone().add(n2).normalize();
    const mm = m.multiplyScalar(1 / m.dot(n1));
    return [{ p: q.p, m: mm, n: n1 }, { p: q.p, m: mm, n: n2 }];
  });
  const rows = frames.map((f) =>
    sec.map((s) => {
      const pos = at(A, f.p.x + f.m.x * s.u, f.p.y + f.m.y * s.u, s.v);
      const nrm = dir(A, f.n.x * s.nu, f.n.y * s.nu).addScaledVector(A.n, s.nv).normalize();
      return B.vert(pos, nrm);
    })
  );
  for (let i = 0; i < frames.length; i++) {
    const j = (i + 1) % frames.length;
    // the two halves of a mitre share a position: no faces between them
    if (frames[i].p === frames[j].p) continue;
    for (let k = 0; k + 1 < sec.length; k++) {
      // a sharp section corner is two points at one place: no face across it
      if (sec[k].u === sec[k + 1].u && sec[k].v === sec[k + 1].v) continue;
      B.tri(rows[i][k], rows[j][k], rows[j][k + 1]);
      B.tri(rows[i][k], rows[j][k + 1], rows[i][k + 1]);
    }
  }
  const edge = (s: SecPt) =>
    frames
      .map((f) => new THREE.Vector2(f.p.x + f.m.x * s.u, f.p.y + f.m.y * s.u))
      .filter((p, i, a) => i === 0 || p.distanceTo(a[i - 1]) > 1e-7);
  return { front: edge(sec[0]), back: edge(sec[sec.length - 1]), v0: sec[0].v, v1: sec[sec.length - 1].v };
}

function cap(B: Builder, A: Axes, outer: V2[], holes: V2[][], v: number, front: boolean) {
  const n = A.n.clone().multiplyScalar(front ? 1 : -1);
  const tris = THREE.ShapeUtils.triangulateShape(outer, holes);
  const all = [outer, ...holes].flat();
  const ids = all.map((p) => B.vert(at(A, p.x, p.y, v), n));
  for (const [a, b, c] of tris) B.tri(ids[a], ids[b], ids[c]);
}

// A flat part `d` thick between v = ±d/2 in its plane: an outline with holes, edges rounded (`edge`) or, round the
// holes, as `hole` (a chamfered lip)
function panel(B: Builder, A: Axes, outline: PathPt[], holes: PathPt[][], d: number, edge: SecPt[], hole: SecPt[] = edge) {
  const o = sweep(B, A, outline, edge);
  const hs = holes.map((h) => sweep(B, A, reversed(h), hole));
  cap(B, A, o.front, hs.map((h) => h.front), d / 2, true);
  cap(B, A, o.back, hs.map((h) => h.back), -d / 2, false);
}

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

export interface LanternParts {
  metal: THREE.BufferGeometry;
  glass: THREE.BufferGeometry | null;
  // the candle's turned outline (cm), and the melt applied to its turned mesh
  candle: ProfilePoint[];
  melt: (geo: THREE.BufferGeometry) => THREE.BufferGeometry;
  // a turned stand-in for the lantern's base, for the kit's turned-body light and shadow tests (cm)
  shadow: ProfilePoint[];
  // the tallest point (cm)
  top: number;
  // parts in a fixed finish (Lantern boxes / turned `finish`): a black foot
  fixed: { geo: THREE.BufferGeometry; finish: string; rough?: number }[];
  // the posts' glowing opal strips (sides glow)
  glow: THREE.BufferGeometry | null;
}

export function lanternParts(L: Lantern, far: boolean): LanternParts {
  const B = new Builder();
  const seg = far ? 3 : 10;
  const bs = far ? 1 : 4;
  const c = (v: number) => v * CM;
  const b = c(L.bevel ?? 0.1);
  const W = c(L.w);
  const H = c(L.h);
  const y0 = c(L.base ?? L.plinth?.h ?? 0);
  // wood (Lantern wood): each piece its own grain frame, set before it is built
  if (L.wood) B.wp = [];
  let pieces = 0;
  const grainAlong = (o: THREE.Vector3, along: THREE.Vector3) => {
    if (B.wp) B.piece = pieceFrame(o, along, pieces++);
  };
  const plate = (w: number, t: number, y: number, r = 0) => {
    grainAlong(new THREE.Vector3(0, y + t / 2, 0), X);
    panel(B, axes(new THREE.Vector3(0, y + t / 2, 0), X, Z.clone().negate()), rrect(w, w, r, seg), [], t, edgeSection(t, b, b, bs));
  };
  // the plan's inside, between the sides
  let inner: number;
  let glassY: [number, number] = [0, 0];
  let top = H;
  const fixed: LanternParts["fixed"] = [];

  if (L.plinth) plate(W - 2 * c(L.plinth.inset), c(L.plinth.h), 0, b);
  for (const x of L.boxes ?? []) {
    const o = new THREE.Vector3(0, c(x.y + x.h / 2), 0);
    if (x.finish) {
      const F = new Builder();
      panel(F, axes(o, X, Z.clone().negate()), rrect(c(x.w), c(x.d ?? x.w), b, seg), [], c(x.h), edgeSection(c(x.h), b, b, bs));
      fixed.push({ geo: F.geometry(), finish: x.finish, rough: x.rough });
    } else {
      grainAlong(o, X);
      panel(B, axes(o, X, Z.clone().negate()), rrect(c(x.w), c(x.d ?? x.w), b, seg), [], c(x.h), edgeSection(c(x.h), b, b, bs));
    }
    top = Math.max(top, c(x.y + x.h));
  }
  for (const t of L.turned ?? []) {
    const geos = latheRuns(t.profile, far ? 24 : 96, far ? 12 : 48);
    if (t.finish) fixed.push({ geo: mergeGeometries(geos), finish: t.finish, rough: t.rough });
    else {
      grainAlong(new THREE.Vector3(0, c(t.profile[0][1]), 0), X);
      for (const g of geos) appendGeometry(B, g);
    }
    top = Math.max(top, ...t.profile.map((q) => c(q[1])));
  }

  const s = L.sides;
  if (s.style === "rings") {
    // one rounded-rectangle loop per side, `depth` thick inward; the side loops a hair narrower and further in, so the
    // front and back loops' faces cover the corners (no coplanar faces) and the joints read as seams
    const d = c(s.depth);
    const eps = c(0.02);
    const fh = H - y0;
    const ring = (w: number) => {
      const out = rrect(w, fh, c(s.round), seg);
      const hole = rrect(w - 2 * c(s.bar), fh - c(s.top) - c(s.bottom), c(s.inner), seg, 0, (c(s.bottom) - c(s.top)) / 2);
      const lip = s.lip ? { c: c(s.lip), r: b } : b;
      return { out, hole, edge: edgeSection(d, b, Math.min(b, c(0.05)), bs), lipSec: edgeSection(d, lip, Math.min(b, c(0.05)), bs) };
    };
    const fr = ring(W);
    const sr = ring(W - 2 * eps);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const r = i % 2 ? sr : fr;
      const off = W / 2 - d / 2 - (i % 2 ? eps : 0);
      const n = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
      const xa = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
      panel(B, axes(n.clone().multiplyScalar(off).setY(y0 + fh / 2), xa, Y), r.out, [r.hole], d, r.edge, r.lipSec);
    }
    inner = W - 2 * d;
  } else if (s.style === "bars") {
    // slats round a circle, outer faces on it (leaning in towards `rTop`), each its own piece with its grain along it
    const d = c(s.depth);
    const rT = c(s.rTop ?? L.w / 2);
    for (let i = 0; i < s.count; i++) {
      const a = ((s.angle ?? 0) * Math.PI) / 180 + (i * 2 * Math.PI) / s.count;
      const u = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
      const t = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
      const p0 = u.clone().multiplyScalar(W / 2).setY(y0);
      const p1 = u.clone().multiplyScalar(rT).setY(H);
      const ax = p1.clone().sub(p0).normalize();
      const inward = ax.clone().cross(t);
      const len = p0.distanceTo(p1);
      const o = p0.clone().add(p1).multiplyScalar(0.5).addScaledVector(inward, d / 2);
      grainAlong(o, ax);
      panel(B, axes(o, t, inward), rrect(c(s.bar), d, b, seg), [], len, edgeSection(len, 0, 0, 1));
    }
    inner = W - 2 * d;
  } else {
    // square-tube posts at the corners between a rail loop round the bottom and one round the top
    const p = c(s.post);
    const [r0, r1] = typeof s.rail === "number" ? [c(s.rail), c(s.rail)] : [c(s.rail[0]), c(s.rail[1])];
    const loop = (y: number, rail: number) => {
      grainAlong(new THREE.Vector3(0, y + rail / 2, 0), X);
      panel(B, axes(new THREE.Vector3(0, y + rail / 2, 0), X, Z.clone().negate()), rrect(W, W, 0, seg), [rrect(W - 2 * p, W - 2 * p, 0, seg)], rail, edgeSection(rail, b, b, bs));
    };
    loop(y0, r0);
    loop(H - r1, r1);
    // one number keeps the original arithmetic (the same mesh to the last bit)
    const len = typeof s.rail === "number" ? H - y0 - 2 * r0 : H - y0 - r0 - r1;
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const o = new THREE.Vector3(sx * (W / 2 - p / 2), y0 + r0 + len / 2, sz * (W / 2 - p / 2));
      grainAlong(o, Y);
      panel(B, axes(o, X, Z.clone().negate()), rrect(p, p, b, seg), [], len, edgeSection(len, 0, 0, 1));
    }
    // upright slats between the posts, evenly spaced, flush with their outer faces
    if (s.slats) {
      const sw = c(s.slats.w);
      const sd = c(s.slats.d);
      const gap = (W - 2 * p - s.slats.n * sw) / (s.slats.n + 1);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const n = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
        const xa = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
        for (let k = 0; k < s.slats.n; k++) {
          const o = n.clone().multiplyScalar(W / 2 - sd / 2).addScaledVector(xa, -W / 2 + p + gap * (k + 1) + sw * (k + 0.5)).setY(y0 + r0 + len / 2);
          grainAlong(o, Y);
          panel(B, axes(o, xa, n.clone().negate()), rrect(sw, sd, b, seg), [], len, edgeSection(len, 0, 0, 1));
        }
      }
    }
    inner = W - 2 * p;
    glassY = [y0 + r0, H - r1];
  }

  // floor and lid plates inside the sides, a little into them so no gap shows at the joint
  const into = c(0.05);
  const ft = c(L.floor.t ?? 0.4);
  if (s.style !== "bars") plate(inner + 2 * into, ft, c(L.floor.y) - ft);
  else if (ft > 0) {
    // a round plan's floor: a disc inside the bars
    grainAlong(new THREE.Vector3(0, c(L.floor.y) - ft / 2, 0), X);
    appendGeometry(B, new THREE.CylinderGeometry(inner / 2 + into, inner / 2 + into, ft, far ? 24 : 96).translate(0, c(L.floor.y) - ft / 2, 0));
  }
  if (L.lid) plate(inner + 2 * into, c(L.lid.t), H - c(L.lid.recess ?? 0) - c(L.lid.t));
  const lidTop = L.lid ? H - c(L.lid.recess ?? 0) : H;
  const T = L.top;
  if (T) {
    const ty = H + c(T.raise);
    plate(c(T.w), c(T.t), ty, b);
    top = ty + c(T.t);
    if (T.spacer) {
      const r = c(T.spacer.r);
      const g = new THREE.CylinderGeometry(r, r, ty - lidTop + 2 * into, far ? 8 : 24);
      const q = c(T.w) / 2 - c(T.spacer.inset);
      for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
        const m = g.clone().translate(sx * q, (ty + lidTop) / 2, sz * q);
        appendGeometry(B, m);
      }
    }
  }

  const hd = L.handle;
  const extra: THREE.BufferGeometry[] = [];
  if (hd?.style === "loop") {
    // an upright loop on the top, facing front; its bottom bar sunk into the plate under it (deep enough for the
    // opening's bevelled edge to stay inside the outline's)
    const sink = c(1);
    const hw = c(hd.w);
    const hh = c(hd.h) + sink;
    const bar = c(hd.bar);
    const out = rrect(hw, hh, [0, c(hd.round ?? hd.bar), c(hd.round ?? hd.bar), 0], seg);
    // the opening from inside the plate (a buried bottom bar half the sink tall) up to the top bar
    const hole = rrect(hw - 2 * bar, hh - bar - sink / 2, [0, c((hd.round ?? hd.bar) * 0.4), c((hd.round ?? hd.bar) * 0.4), 0], seg, 0, sink / 4 - bar / 2);
    panel(B, axes(new THREE.Vector3(0, top - sink + hh / 2, 0), X, Y), out, [hole], c(hd.depth), edgeSection(c(hd.depth), b * 2, b * 2, bs));
    top += c(hd.h);
  } else if (hd?.style === "bail") {
    // a wire bail pivoting on the raised plate's sides, standing up, facing front
    const pw = c(T?.w ?? L.w);
    const py = T ? H + c(T.raise) + c(T.t) / 2 : H;
    const hw = c(hd.w) / 2;
    const rw = c(hd.wire) / 2;
    const ytop = top + c(hd.h) - rw;
    const rc = c(0.5);
    const path = new THREE.CurvePath<THREE.Vector3>();
    const P = (x: number, y: number) => new THREE.Vector3(x, y, 0);
    path.add(new THREE.LineCurve3(P(-hw, py), P(-hw, ytop - rc)));
    path.add(new THREE.QuadraticBezierCurve3(P(-hw, ytop - rc), P(-hw, ytop), P(-hw + rc, ytop)));
    path.add(new THREE.LineCurve3(P(-hw + rc, ytop), P(hw - rc, ytop)));
    path.add(new THREE.QuadraticBezierCurve3(P(hw - rc, ytop), P(hw, ytop), P(hw, ytop - rc)));
    path.add(new THREE.LineCurve3(P(hw, ytop - rc), P(hw, py)));
    extra.push(new THREE.TubeGeometry(path, far ? 24 : 160, rw, far ? 6 : 12, false));
    // the pivots: a round boss on each side of the plate, the wire's ends in it
    const pr = c(hd.pivot ?? 0.4);
    const boss = new THREE.CylinderGeometry(pr, pr, hw - pw / 2 + rw * 2, far ? 8 : 24).rotateZ(Math.PI / 2);
    for (const sx of [1, -1]) extra.push(boss.clone().translate(sx * (pw / 2 + (hw - pw / 2 + rw * 2) / 2 - rw), py, 0));
    top = ytop + rw;
  }
  for (const e of extra) appendGeometry(B, e);

  // clear panes in the side openings, in the posts' middle plane; one surface each (the glass material is two-sided),
  // as a box's four faces stacked their reflections into a grey film
  let glass: THREE.BufferGeometry | null = null;
  if (L.glass && s.style === "posts") {
    const gh = glassY[1] - glassY[0] + 2 * into;
    const panes = [0, 1, 2, 3].map((i) => {
      const g = new THREE.PlaneGeometry(inner + 2 * into, gh);
      g.translate(0, (glassY[0] + glassY[1]) / 2, W / 2 - c(s.post) / 2);
      return g.rotateY((i * Math.PI) / 2);
    });
    glass = mergeGeometries(panes);
  }

  // a salt pile (Lantern salt) stands in as a candle as wide and tall as the pile, not drawn: the frame's light source
  // glowing post strips (sides glow): on the two inner faces of each corner post, each `width` of the face, 0.04 cm off
  // it (clear of the rings' side loops, set 0.02 in), between the rails (the openings' straight edges on rings)
  let glow: THREE.BufferGeometry | null = null;
  let glowY: [number, number] = [0, 0];
  let glowR = 0;
  if (s.style !== "bars" && s.glow) {
    const a = s.style === "posts" ? c(s.post) : c(s.bar);
    const d = s.style === "posts" ? c(s.post) : c(s.depth);
    glowY = s.style === "posts" ? glassY : [y0 + c(s.bottom + s.inner), H - c(s.top + s.inner)];
    const sw = d * (s.glow.width ?? 0.7);
    const strips: THREE.BufferGeometry[] = [];
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]])
      for (const along of ["x", "z"] as const) {
        const g = new THREE.PlaneGeometry(sw, glowY[1] - glowY[0]);
        // the face at x = sx (W/2 - a) facing -sx (its strip centred d/2 in from the side), or the same in z
        if (along === "x") g.rotateY((-sx * Math.PI) / 2).translate(sx * (W / 2 - a - c(0.04)), (glowY[0] + glowY[1]) / 2, sz * (W / 2 - d / 2));
        else g.rotateY(sz > 0 ? Math.PI : 0).translate(sx * (W / 2 - d / 2), (glowY[0] + glowY[1]) / 2, sz * (W / 2 - a - c(0.04)));
        strips.push(g);
      }
    glow = mergeGeometries(strips);
    glowR = (W / 2 - a) / CM;
  }
  // a salt pile (Lantern salt) or glowing posts stand in as a candle (as wide and tall as the pile, or the strips'
  // inside), not drawn: the frame's light source
  const cd =
    L.candle ??
    (glow ? { r: glowR, h: (glowY[1] - glowY[0]) / CM, transmission: 0 } : { r: (L.salt?.w ?? 0) / 2, h: L.salt?.h ?? 0, transmission: 0 });
  const cy0 = glow && !L.candle ? glowY[0] / CM : L.floor.y;
  const cy1 = cy0 + cd.h;
  const e = Math.min(0.25, cd.r * 0.08);
  const dip = cd.dip ?? 0.3;
  const candle: ProfilePoint[] = [
    [0, cy0], [cd.r - 0.1, cy0], [cd.r, cy0 + 0.1, 1],
    [cd.r, cy1 - e, 1], [cd.r - e * 0.3, cy1 - e * 0.25], [cd.r - e, cy1, 1],
    [cd.r * 0.7, cy1 - dip * 0.5], [cd.r * 0.35, cy1 - dip * 0.9], [0, cy1 - dip],
  ];
  // an uneven melted rim: the top lowered round the rim by a few waves of fixed phase, the centre left
  const melt = (geo: THREE.BufferGeometry) => {
    if (!cd.melt) return geo;
    const pos = geo.attributes.position;
    const zone = c(Math.max(cd.melt * 4, 1));
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const k = (y - (c(cy1) - zone)) / zone;
      if (k <= 0) continue;
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const a = Math.atan2(x, z);
      const w = 0.5 + 0.3 * Math.sin(2 * a + 0.7) + 0.2 * Math.sin(5 * a + 2.1) + 0.12 * Math.sin(9 * a + 4.3);
      const rr = Math.min(1, Math.hypot(x, z) / c(cd.r));
      pos.setY(i, y - c(cd.melt) * w * Math.min(1, k) * k * rr);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const metal = B.geometry();
  return {
    metal,
    glass,
    candle,
    melt,
    // the base as a disc as wide as the frame, its top a hair under the floor's, so the frame's own lit floor stays lit
    shadow: [[0, 0], [L.w / 2, 0, 1], [L.w / 2, L.floor.y - 0.15, 1], [0, L.floor.y - 0.15]],
    top: Math.max(top / CM, cy1),
    fixed,
    glow,
  };
}

// a three.js primitive (indexed or not) into the builder, normals kept
function appendGeometry(B: Builder, g: THREE.BufferGeometry) {
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const base = B.pos.length / 3;
  for (let i = 0; i < pos.count; i++) {
    B.pos.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    B.nor.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    if (B.wp) {
      const q = B.piece(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
      B.wp.push(q.x, q.y, q.z);
    }
  }
  const ix = g.index ? Array.from(g.index.array) : Array.from({ length: pos.count }, (_, i) => i);
  for (const i of ix) B.idx.push(base + i);
}
