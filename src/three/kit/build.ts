// Lamp kit: builds a lamp from a product spec (plain data, centimetres). Geometry is turned (lathe) from the
// silhouette measured on the product photos; materials are shared between all products.
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lampColor } from "../color";
import { finish3D, shadeSlug, woodFromHex, type Finish3D, type WoodFinish } from "../finishes";
import {
  alabastered,
  brightnessLimited,
  insideLit,
  CM,
  LINEN_MEAN,
  LINEN_TILE,
  fabricMaterial,
  gimpSet,
  glassMaterial,
  ribbedGlassMaterial,
  knurlMaterial,
  linenSet,
  linerLit,
  marbled,
  opalMaterial,
  printed,
  decaled,
  radiusAt,
  ribbed,
  reliefGlow,
  stoned,
  ringShadowed,
  surfaceTreated,
  woodMaterial,
  woven,
  type LinerUniforms,
  type RingUniforms,
  type ShadeSpec,
  type WashSpec,
} from "./materials";
import { lanternParts } from "./lantern";
import { saltMaterial, saltPile } from "./salt";
import { leatherMaterial, strapParts } from "./strap";
import { groutMaterial, mosaicBoxParts, tileMaterial } from "./mosaic-box";
import { arcAttribute, arcProfile, mosaicMaps, mosaicked } from "./mosaic";
import { plateOutline, poseMatrix, posed, rodGeometry, tubeGeometry } from "./assembly";
import type { Part } from "./specs";
import type { BeadRing, BodySpec, Facets, FixedFinish, GlassPart, KitSpec, Mosaic, OpalShell, Plate, ProfilePoint, Relief, Ribs, StoneFinish, WoodZone } from "./specs";

const v2 = (r: number, y: number) => new THREE.Vector2(r * CM, y * CM);
// the stand-in body of an assembly with no body (KitSpec parts): never drawn
const BARE: ProfilePoint[] = [[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01]];

// Starting wood until the viewer applies the selected finish (before the first frame).
const INITIAL_WOOD: WoodFinish = { early: "#c97f3b", late: "#94501f", rough: 0.55, clearcoat: 0.12 };
const PAINT_BODY = 0.1;
// the brightest a metal or painted body gets, relative to display white
const BODY_LIMIT = 1.2;
// a painted hat inside (HatSpec inside) lit by its hidden LED: the light it gives off (the viewer's emitter gain) and
// how bright it may get. Lit paint near the LED is far brighter than white, so the knee turns it pale cream there and
// leaves it warm further out, as in Bella's night photo; the limit still keeps its edges from stepping.
const INSIDE_GAIN = 3;
const INSIDE_LIMIT = 4;
// The inside's light along each of its runs (the emissive map's v: the profile runs from the stem out): full at the
// inner end, by the LED in the housing's edge, falling to a third at the rim.
let insideFade: THREE.DataTexture | undefined;
function fadeOut() {
  if (insideFade) return insideFade;
  const n = 32;
  const px = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = Math.round(255 * (0.33 + 0.67 * (1 - i / (n - 1)) ** 1.5));
    px.set([v, v, v, 255], i * 4);
  }
  insideFade = new THREE.DataTexture(px, 1, n);
  insideFade.magFilter = insideFade.minFilter = THREE.LinearFilter;
  insideFade.needsUpdate = true;
  return insideFade;
}
// how strongly clear glass shows the lamp's light caught in its walls (glassMaterial)
const GLASS_GLOW = 0.003;
// how bright glass rods (GlassPart rods) glow with the LED's light they carry
const ROD_GLOW = 0.25;
// and how bright the points where it leaves their ends, against the lines along them
const ROD_ENDS = 2;
// how much darker a pleat face's glow reads seen edge-on (FabricOptions facing; plain walls 0.3)
const PLEAT_FACING = 0.6;

// Smooth Catmull-Rom through the measured points; corners at the ends stay where they are.
function smoothProfile(pts: [number, number][], n = 220) {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => v2(r, y)));
  return curve.getSpacedPoints(n);
}

// The profile cut at its hard edges, each stretch smooth on its own: polished metal shows any rounding of an edge.
function profileRuns(pts: ProfilePoint[], n: number) {
  const runs: [number, number][][] = [[]];
  pts.forEach(([r, y, corner], i) => {
    runs[runs.length - 1].push([r, y]);
    if (corner && i < pts.length - 1) runs.push([[r, y]]);
  });
  const length = (run: [number, number][]) => run.slice(1).reduce((s, [r, y], i) => s + Math.hypot(r - run[i][0], y - run[i][1]), 0);
  const total = runs.reduce((s, run) => s + length(run), 0);
  return runs.map((run) => smoothProfile(run, Math.max(1, Math.round((n * length(run)) / total))));
}

// One face of the conical wall, offset from the mid-surface. Point order sets the normal: bottom-up faces out.
function wallPoints(rB: number, rT: number, y0: number, y1: number, off: number, inward: boolean) {
  const pts = [v2(rB + off, y0), v2(rT + off, y1)];
  return inward ? pts.reverse() : pts;
}

// Binding tape folded over a rim: a U around the wall edge, slightly proud of both faces.
function tapePoints(rAt: (y: number) => number, yEdge: number, len: number, t: number, top: boolean, pad = t / 2 + 0.08) {
  const s = top ? -1 : 1;
  const pts = [v2(rAt(yEdge + s * len) - pad + 0.01, yEdge + s * len)];
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 10;
    pts.push(v2(rAt(yEdge) - Math.cos(a) * pad, yEdge - s * Math.sin(a) * pad));
  }
  pts.push(v2(rAt(yEdge + s * len) + pad - 0.01, yEdge + s * len));
  return top ? pts.reverse() : pts;
}

// Pleated wall (ShadeSpec pleats): 2 × count columns round the axis, ridges (on the wall line) and valleys (the depth
// further in) in turn; `rowsAt(a)` gives each column's wall points (r, y in metres) from the bottom rim up, the same
// count for every column (a hem moves a column's bottom point). Faces are flat across, with each row's normal taken
// across its own face, so the folds stay sharp. `off` shifts the wall radially (the liner a thickness inside),
// `inward` turns the faces in. Uneven pleats (`jitter`) come from a fixed hash, the same every build.
// `up(a)`: an upward hem (ShadeSpec hem.up), how far (cm) the bottom edge rises at angle a; each face is then split
// into columns so the edge curves across it. `pleats.rim` and `up` cut each column short along its own line.
function pleatedWall(
  rowsAt: (a: number) => THREE.Vector2[],
  p: NonNullable<ShadeSpec["pleats"]>,
  off: number,
  inward: boolean,
  y0: number,
  h: number,
  up?: (a: number) => number
) {
  const n = p.count;
  const j = p.jitter ?? 0;
  const hash = (k: number, seed: number) => {
    const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
    return 2 * (x - Math.floor(x)) - 1;
  };
  const ridge = (k: number) => ((k + 0.3 * j * hash(k % n, 1)) / n) * 2 * Math.PI;
  const cols: { a: number; valley: number }[] = [];
  for (let k = 0; k < n; k++) {
    const a0 = ridge(k);
    const a1 = k === n - 1 ? ridge(0) + 2 * Math.PI : ridge(k + 1);
    cols.push({ a: a0, valley: 0 });
    // a knife pleat's valley right after its ridge: the narrow step back in, the panel rising to the next ridge
    const at = p.style === "knife" ? (p.fold ?? 0.04) : 0.5 + 0.15 * j * hash(k, 2);
    cols.push({ a: a0 + (a1 - a0) * at, valley: 1 + 0.45 * j * hash(k, 3) });
  }
  const base = rowsAt(0);
  const r0 = base[0].x;
  const yA = base[0].y;
  const yB = base[base.length - 1].y;
  const depth = (r: number, y: number) =>
    p.depthTop === undefined ? (p.depth * CM * r) / r0 : (p.depth + (p.depthTop - p.depth) * ((y - yA) / (yB - yA))) * CM;
  const grid = cols.map(({ a, valley }) =>
    rowsAt(a).map((q) => {
      const r = q.x - valley * depth(q.x, q.y) + off;
      return new THREE.Vector3(r * Math.sin(a), q.y, r * Math.cos(a));
    })
  );
  const R = base.length;
  const C2 = cols.length;
  // the columns drawn: each face (f, from column f to f + 1) split into `sub`, `t` across it, points on the flat face
  // a knife pleat's panel (from its valley to the next ridge) follows the round instead, its normals smooth across
  const knife = p.style === "knife";
  const panel = (f: number) => knife && cols[f].valley > 0;
  const lines: { a: number; valley: number; f: number; t: number; P: THREE.Vector3[] }[] = [];
  for (let f = 0; f < C2; f++) {
    const g = (f + 1) % C2;
    const a1 = f + 1 < C2 ? cols[g].a : cols[0].a + 2 * Math.PI;
    const sub = up || panel(f) ? 8 : 1;
    for (let q = 0; q < sub; q++) {
      const t = q / sub;
      const round = (v: THREE.Vector3, i: number) => {
        const r = Math.hypot(v.x, v.z) + (Math.hypot(grid[g][i].x, grid[g][i].z) - Math.hypot(v.x, v.z)) * t;
        const a = cols[f].a + (a1 - cols[f].a) * t;
        return new THREE.Vector3(r * Math.sin(a), v.y + (grid[g][i].y - v.y) * t, r * Math.cos(a));
      };
      const P = q === 0 ? grid[f] : grid[f].map((v, i) => (panel(f) ? round(v, i) : v.clone().lerp(grid[g][i], t)));
      lines.push({ a: cols[f].a + (a1 - cols[f].a) * t, valley: cols[f].valley + (cols[g].valley - cols[f].valley) * t, f, t, P });
    }
  }
  if (p.rim || up)
    for (const l of lines) {
      const v = Math.min(1, Math.max(0, l.valley));
      const lo = (p.rim?.bottom ?? 0) * v + (up ? up(l.a) : 0);
      const hi = (p.rim?.top ?? 0) * v;
      if (lo > 0 || hi > 0) l.P = cutShort(l.P, lo * CM, hi * CM);
    }
  const L = lines.length;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  // `shadow` (ShadeSpec pleats): the faces darken towards the valleys, as vertex colours (the day's light only)
  const shadow = inward ? 0 : (p.shadow ?? 0);
  const col: number[] = [];
  // `ribs` (ShadeSpec pleats): each point's distance (cm) across its face from the fold the ribs lie on
  const rib: number[] = [];
  const onRib = (valley: number) => (valley > 0) === (p.ribs?.at === "valleys");
  for (let c = 0; c < L; c++) {
    const lA = lines[c];
    const lB = lines[(c + 1) % L];
    const A = lA.P;
    const B = lB.P;
    const uA = lA.a / (2 * Math.PI);
    const uB = c + 1 < L ? lB.a / (2 * Math.PI) : 1 + lB.a / (2 * Math.PI);
    const mid = (lA.a + (c + 1 < L ? lB.a : lB.a + 2 * Math.PI)) / 2;
    const out = new THREE.Vector3(Math.sin(mid), 0, Math.cos(mid));
    const normals = A.map((_, i) => {
      const lo = Math.max(i - 1, 0);
      const hi = Math.min(i + 1, R - 1);
      const along = A[hi].clone().sub(A[lo]).add(B[hi]).sub(B[lo]);
      const nrm = along.cross(B[i].clone().sub(A[i])).normalize();
      if ((nrm.dot(out) < 0) !== inward) nrm.negate();
      return nrm;
    });
    // a knife panel's normals across its neighbouring columns of the same panel, so it shades round, not faceted
    const smooth = (P: THREE.Vector3[], prev: THREE.Vector3[], next: THREE.Vector3[]) =>
      P.map((_, i) => {
        const along = P[Math.min(i + 1, R - 1)].clone().sub(P[Math.max(i - 1, 0)]);
        const nrm = along.cross(next[i].clone().sub(prev[i])).normalize();
        if ((nrm.dot(out) < 0) !== inward) nrm.negate();
        return nrm;
      });
    const lPrev = lines[(c + L - 1) % L];
    const lNext = lines[(c + 2) % L];
    const nA = panel(lA.f) ? smooth(A, lPrev.f === lA.f ? lPrev.P : A, B) : normals;
    const nB = panel(lA.f) ? smooth(B, A, lB.f === lA.f ? lNext.P : B) : normals;
    // a knife panel's shadow gathers under the fold it is tucked under
    const shade = (v: number) => (knife ? Math.pow(Math.min(1, v), 4) : Math.min(1, v));
    const kA = 1 - shadow * shade(lA.valley);
    const kB = 1 - shadow * shade(lB.valley);
    // this face's fold the ribs lie on: its first column or its last
    const f = lA.f;
    const ribAtStart = onRib(cols[f].valley);
    const tB = lB.f === f ? lB.t : 1;
    const vert = (P: THREE.Vector3, nrm: THREE.Vector3, atB: boolean, i: number) => {
      if (shadow) col.push(...Array<number>(3).fill(atB ? kB : kA));
      if (p.ribs) {
        const t = atB ? tB : lA.t;
        rib.push((ribAtStart ? t : 1 - t) * grid[f][i].distanceTo(grid[(f + 1) % C2][i]) / CM);
      }
      pos.push(P.x, P.y, P.z);
      nor.push(nrm.x, nrm.y, nrm.z);
      uv.push(atB ? uB : uA, (P.y - y0 * CM) / (h * CM));
    };
    for (let i = 0; i < R - 1; i++) {
      // front faces wind counter-clockwise seen from the side the normal points to
      const flip = B[i].clone().sub(A[i]).cross(B[i + 1].clone().sub(A[i])).dot(normals[i]) < 0;
      const quad: [THREE.Vector3, THREE.Vector3, boolean, number][] = [
        [A[i], nA[i], false, i],
        [B[i], nB[i], true, i],
        [B[i + 1], nB[i + 1], true, i + 1],
        [A[i + 1], nA[i + 1], false, i + 1],
      ];
      const order = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const o of order) vert(quad[o][0], quad[o][1], quad[o][2], quad[o][3]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (shadow) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  if (p.ribs) g.setAttribute("kitRib", new THREE.Float32BufferAttribute(rib, 1));
  return g;
}

// A pleat column (points rising from the bottom rim) cut `lo` above its bottom and `hi` below its top (metres, in
// height), its points spread along what is left as they were along the whole
function cutShort(P: THREE.Vector3[], lo: number, hi: number) {
  const len = [0];
  for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
  const sAt = (y: number) => {
    for (let i = 0; i < P.length - 1; i++)
      if (y <= P[i + 1].y) return len[i] + (len[i + 1] - len[i]) * Math.max(0, (y - P[i].y) / (P[i + 1].y - P[i].y || 1));
    return len[P.length - 1];
  };
  const at = (s: number) => {
    let i = 0;
    while (i < P.length - 2 && len[i + 1] < s) i++;
    return P[i].clone().lerp(P[i + 1], (s - len[i]) / (len[i + 1] - len[i] || 1));
  };
  const s0 = sAt(P[0].y + lo);
  const s1 = sAt(P[P.length - 1].y - hi);
  const total = len[P.length - 1];
  return P.map((_, i) => at(s0 + (len[i] / total) * (s1 - s0)));
}

// A plain cone wall with a scalloped hem (ShadeSpec hem, no pleats): `n` columns round the axis, each running up the
// cone line from its hem point `yb(a)` to the top rim, smooth normals across. `off` and `inward` as wallPoints'. uv
// as the lathe's: u round, v up from `y0` over `h`.
function hemmedCone(rAt: (y: number) => number, yb: (a: number) => number, y0: number, h: number, off: number, inward: boolean, n = 480) {
  const y1 = y0 + h;
  const slope = (rAt(y1) - rAt(y0)) / h;
  const k = 1 / Math.hypot(1, slope);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const [sn, cs] = [Math.sin(a), Math.cos(a)];
    const nr = (inward ? -1 : 1) * k;
    for (const y of [yb(a), y1]) {
      const r = rAt(y) + off;
      pos.push(r * sn * CM, y * CM, r * cs * CM);
      nor.push(nr * sn, (inward ? k : -k) * slope, nr * cs);
      uv.push(i / n, (y - y0) / h);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = 2 * i;
    if (inward) idx.push(p, p + 1, p + 2, p + 2, p + 1, p + 3);
    else idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// A braided cord (ShadeSpec cord): three strands wound round the closed curve `path` (metres), `r` its overall radius.
function cordGeometry(path: THREE.Vector3[], r: number) {
  const centre = new THREE.CatmullRomCurve3(path, true);
  const len = centre.getLength();
  const twist = 7 * r; // one turn of the strands every 7 radii
  const steps = Math.ceil((len / twist) * 10);
  const e = 0.45 * r;
  const frames = centre.computeFrenetFrames(steps, true);
  return mergeGeometries(
    [0, 1, 2].map((s) => {
      const pts = Array.from({ length: steps }, (_, i) => {
        const t = i / steps;
        const phi = (2 * Math.PI * t * len) / twist + (2 * Math.PI * s) / 3;
        return centre
          .getPointAt(t)
          .addScaledVector(frames.normals[i], e * Math.cos(phi))
          .addScaledVector(frames.binormals[i], e * Math.sin(phi));
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), steps * 2, 0.58 * r, 5, true);
    })
  );
}

// A band along the closed edge `yAt(a)` of the wall, in cm: its cross-section `section` ([s, n] pairs) runs `s` cm from
// the edge into the wall (`dir` +1 up the wall, -1 down; negative past the edge), offset at right angles to the edge
// within the wall so a scallop's slopes keep its width, and `n` cm out from `out` cm beyond the wall line. Faces out
// when `s` grows along the section. uv: u along (`perTile` cm per texture tile, a whole number of tiles), v across.
function bandGeometry(yAt: (a: number) => number, wallR: (y: number) => number, out: number, section: [number, number][], dir: number, perTile: number) {
  const N = 480;
  const J = section.length - 1;
  const at = (a: number, y: number) => new THREE.Vector3(wallR(y) * Math.sin(a), y, wallR(y) * Math.cos(a));
  const edge = Array.from({ length: N }, (_, i) => at((i / N) * 2 * Math.PI, yAt((i / N) * 2 * Math.PI)));
  let len = 0;
  for (let i = 0; i < N; i++) len += edge[i].distanceTo(edge[(i + 1) % N]);
  const tiles = Math.max(1, Math.round(len / perTile));
  const pos: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * 2 * Math.PI;
    const e = edge[i % N];
    const tan = edge[(i + 1) % N].clone().sub(edge[(i + N - 1) % N]).normalize();
    const up = at(a, e.y + 0.01).sub(e).normalize();
    const across = up.addScaledVector(tan, -up.dot(tan)).normalize();
    for (let j = 0; j <= J; j++) {
      const v = j / J;
      const p = e.clone().addScaledVector(across, dir * section[j][0]);
      const pa = Math.atan2(p.x, p.z);
      const r = wallR(p.y) + out + section[j][1];
      pos.push(r * Math.sin(pa) * CM, p.y * CM, r * Math.cos(pa) * CM);
      uv.push((i / N) * tiles, dir > 0 ? v : 1 - v);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < J; j++) {
      const p = i * (J + 1) + j;
      const q = p + J + 1;
      if (dir > 0) idx.push(p, q, p + 1, q, q + 1, p + 1);
      else idx.push(p, p + 1, q, q, p + 1, q + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the seam's two copies of the first column share one normal
  const nor = g.attributes.normal;
  const n = new THREE.Vector3();
  for (let j = 0; j <= J; j++) {
    const k = N * (J + 1) + j;
    n.fromBufferAttribute(nor, j).add(new THREE.Vector3().fromBufferAttribute(nor, k)).normalize();
    nor.setXYZ(j, n.x, n.y, n.z);
    nor.setXYZ(k, n.x, n.y, n.z);
  }
  return g;
}

// A flat gimp braid (ShadeSpec cord style "gimp"): a band `w` wide, a tenth of it past the edge and the rest on the
// fabric, its face bulging `t` out at the middle
const gimpSection = (w: number, t: number) =>
  Array.from({ length: 9 }, (_, j): [number, number] => [(j / 8 - 0.1) * w, t * Math.pow(Math.sin(Math.PI * (j / 8)), 0.5)]);

// A binding folded over the edge (ShadeSpec cord style "binding"): from its stitched end inside up to a plump round
// fold `t` thick past the edge and down the outside, `w` showing on each face, tucked into the fabric at both ends.
// `out` is the wall's half-thickness the inside leg mirrors.
function bindingSection(w: number, t: number, out: number): [number, number][] {
  const L = w - t;
  const leg = (q: number) => t * (1 - 0.4 * Math.pow(q, 3));
  const inside: [number, number][] = [[L + 0.3 * t, -2 * out]];
  for (let i = 8; i >= 0; i--) inside.push([(L * i) / 8, -2 * out - leg(i / 8)]);
  const fold: [number, number][] = [];
  for (let i = 1; i < 12; i++) {
    const th = Math.PI * (1 - i / 12);
    fold.push([-t * Math.sin(th), t * Math.cos(th) - out * (1 - Math.cos(th))]);
  }
  const outside: [number, number][] = [];
  for (let i = 0; i <= 8; i++) outside.push([(L * i) / 8, leg(i / 8)]);
  return [...inside, ...fold, ...outside, [L + 0.3 * t, 0]];
}

// How far down (0-1 of `drop`) a scalloped hem (ShadeSpec hem) hangs at angle a: |sin| arcs, with `round` the points
// between them rounded off
function hemLobe(hem: NonNullable<ShadeSpec["hem"]>, a: number) {
  const s = Math.abs(Math.sin((a * hem.scallops) / 2));
  if (!hem.round) return s;
  const k = hem.round;
  return (Math.hypot(s, k) - k) / (Math.hypot(1, k) - k);
}

const lathe = (pts: THREE.Vector2[], seg = 160) => new THREE.LatheGeometry(pts, seg);
const turned = (runs: THREE.Vector2[][], seg: number) => (runs.length === 1 ? lathe(runs[0], seg) : mergeGeometries(runs.map((run) => lathe(run, seg))));

// One run turned as an N-sided polygon (see Facets): `sv[i]` is how far point i is the polygon rather than the
// circle. Normals are flat across each side and smooth along the profile.
function facetedRun(run: THREE.Vector2[], sv: number[], seg: number, f: Facets) {
  const half = Math.PI / f.n;
  const toCorner = f.across === "flats" ? 1 / Math.cos(half) : 1;
  // a side is flat whatever its subdivision; a blend towards the circle needs the circle's
  const m = sv.every((v) => v === 1) ? 1 : Math.ceil(seg / f.n);
  const P = run.length;
  // the profile normal as LatheGeometry takes it: across the neighbours
  const pn = run.map((_, i) => {
    const d = run[Math.min(i + 1, P - 1)].clone().sub(run[Math.max(i - 1, 0)]);
    return new THREE.Vector2(d.y, -d.x).normalize();
  });
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  // columns per side: the chord's m + 1, or with `round` an arc into each corner and the flat between
  const A = 8;
  const C = f.round ? 2 * (A + 1) + (m > 1 ? m - 1 : 0) : m + 1;
  const cols = f.n * C;
  const n3 = new THREE.Vector3();
  for (let k = 0; k < f.n; k++) {
    const th = ((f.angle ?? 0) * Math.PI) / 180 + 2 * k * half;
    for (let j = 0; j < C; j++) {
      let t = j / m;
      let phi = th - half + 2 * half * t;
      // on the side's chord, for a unit circumradius, and the side's normal
      let cx = ((1 - t) * Math.sin(th - half) + t * Math.sin(th + half)) * toCorner;
      let cz = ((1 - t) * Math.cos(th - half) + t * Math.cos(th + half)) * toCorner;
      let fx = Math.sin(th);
      let fz = Math.cos(th);
      if (f.round) {
        // the polygon inset by the corner radius, grown back by it: arcs round the inset corners
        const a = toCorner * Math.cos(half) - f.round;
        const L = a * Math.tan(half);
        const [nx, nz, tx, tz] = [Math.sin(th), Math.cos(th), Math.cos(th), -Math.sin(th)];
        const mid = C - 2 * (A + 1);
        if (j <= A || j >= C - A - 1) {
          const end = j > A;
          const q = end ? (j - (C - A - 1)) / A : j / A;
          const psi = end ? th + half * q : th - half + half * q;
          const sgn = end ? 1 : -1;
          fx = Math.sin(psi);
          fz = Math.cos(psi);
          cx = a * nx + sgn * L * tx + f.round * fx;
          cz = a * nz + sgn * L * tz + f.round * fz;
        } else {
          const u = -L + (2 * L * (j - A)) / (mid + 1);
          cx = a * nx + u * tx + f.round * nx;
          cz = a * nz + u * tz + f.round * nz;
        }
        phi = Math.atan2(cx, cz);
        t = j / (C - 1);
      }
      for (let i = 0; i < P; i++) {
        const s = sv[i];
        const r = run[i].x;
        pos.push(r * (s * cx + (1 - s) * Math.sin(phi)), run[i].y, r * (s * cz + (1 - s) * Math.cos(phi)));
        const hx = s * fx + (1 - s) * Math.sin(phi);
        const hz = s * fz + (1 - s) * Math.cos(phi);
        const hl = Math.hypot(hx, hz);
        n3.set((pn[i].x * hx) / hl, pn[i].y, (pn[i].x * hz) / hl).normalize();
        nor.push(n3.x, n3.y, n3.z);
        uv.push((k * C + j) / (cols - 1), i / (P - 1));
      }
    }
  }
  const idx: number[] = [];
  for (let c = 0; c < cols - 1; c++) {
    // the next side starts on the same corner, with its own normal: no quad between them
    if (c % C === C - 1) continue;
    for (let i = 0; i < P - 1; i++) {
      const p = c * P + i;
      const q = p + P;
      idx.push(p, q, p + 1, q + 1, p + 1, q);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

// The runs turned round, or N-sided where `f` says. A flat step takes its sides from its neighbours, so it closes
// the gap between a faceted run and a round one (or the axis).
function shaped(runs: THREE.Vector2[][], seg: number, f?: Facets) {
  if (!f) return turned(runs, seg);
  const lo = ((f.from ?? -Infinity) - 1e-4) * CM;
  const hi = ((f.to ?? Infinity) + 1e-4) * CM;
  if (f.blend !== undefined) {
    // each point by its height: the polygon inside the range, fading smoothly to the circle over `blend` beyond it
    const fade = (y: number) => 1 - THREE.MathUtils.smoothstep(Math.max(lo - y, y - hi, 0), 0, f.blend! * CM);
    return mergeGeometries(
      runs.map((run) => {
        const sv = run.map((p) => fade(p.y));
        return sv.some((v) => v > 0) ? facetedRun(run, sv, seg, f) : lathe(run, seg);
      })
    );
  }
  const flat = runs.map((run) => run.every((p) => Math.abs(p.y - run[0].y) < 1e-9));
  const inside = runs.map((run, i) => !flat[i] && run.every((p) => p.y >= lo && p.y <= hi));
  return mergeGeometries(
    runs.map((run, i) => {
      const [a, b] = inside[i] ? [1, 1] : flat[i] ? [+!!inside[i - 1], +!!inside[i + 1]] : [0, 0];
      if (!a && !b) return lathe(run, seg);
      const len = [0];
      for (let k = 1; k < run.length; k++) len.push(len[k - 1] + run[k].distanceTo(run[k - 1]));
      return facetedRun(run, len.map((l) => a + (b - a) * (l / len[run.length - 1])), seg, f);
    })
  );
}

// A profile turned with a moulded relief (Relief), the mesh dense enough to carry it: points along the profile a
// fraction of a row (or ~1 mm) apart, columns a fraction of a repeat. Each point moves along the profile's normal by
// the relief's offset (crests on the profile, hollows `depth` inside); normals from the offset's slope, so the glaze's
// highlights follow each bump. `kitRelief` (0-1): how far into a hollow, for the glow (reliefGlow).
function reliefShell(profile: ProfilePoint[], rel: Relief) {
  const pts = profile.map(([r, y]) => [r, y]);
  const len = pts.slice(1).reduce((t, [r, y], i) => t + Math.hypot(r - pts[i][0], y - pts[i][1]), 0);
  const runs = profileRuns(profile, 400).map((run) => run.map((q) => [q.x / CM, q.y / CM] as [number, number]));
  // arc length (cm) along the whole profile, continuous across its runs
  const sOf: number[][] = [];
  let acc = 0;
  for (const run of runs) {
    sOf.push(run.map((q, i) => (acc += i ? Math.hypot(q[0] - run[i - 1][0], q[1] - run[i - 1][1]) : 0)));
  }
  const flat = runs.flat();
  const sFlat = sOf.flat();
  const sAtY = (y: number, last: boolean) => {
    const idx = flat.map((_, i) => i).filter((i) => (last ? flat[i][1] <= y : flat[i][1] >= y));
    return sFlat[last ? idx[idx.length - 1] : idx[0]];
  };
  const s0 = sAtY(rel.from, false);
  const s1 = sAtY(rel.to, true);
  const bumps = rel.pattern === "bumps";
  const rows = rel.rows ?? 1;
  const pitch = (s1 - s0) / rows;
  // a bump's half-size in repeats round and rows along
  const [hu, hv] = (typeof rel.size === "object" ? rel.size : [rel.size ?? 0.9, rel.size ?? 0.9]).map((v) => v / 2);
  const [fa, fb] = typeof rel.fade === "object" ? rel.fade : [rel.fade ?? 0, rel.fade ?? 0];
  const turn = ((rel.angle ?? 0) / 360) * rel.count;
  const win = (s: number) =>
    (fa ? THREE.MathUtils.smoothstep(s, s0, s0 + fa) : +(s >= s0)) * (fb ? 1 - THREE.MathUtils.smoothstep(s, s1 - fb, s1) : +(s <= s1));
  // crest height 0-1 at arc length s, angle a (radians from the front towards +x)
  const crest = (s: number, a: number) => {
    const u = (a / (2 * Math.PI)) * rel.count - turn;
    // broad round crests, narrower soft hollows
    if (!bumps) return Math.abs(Math.cos(Math.PI * u)) ** 1.5;
    const v = (s - s0) / pitch - 0.5;
    let best = 0;
    for (let j = Math.round(v) - 1; j <= Math.round(v) + 1; j++) {
      if (j < 0 || j >= rows) continue;
      const o = rel.stagger !== false && j % 2 ? 0.5 : 0;
      const du = u - o - Math.round(u - o);
      const dv = (v - j) / hv;
      // domes easing into the hollows, round on top
      for (const k of [-1, 0, 1]) best = Math.max(best, Math.max(0, 1 - ((du + k) / hu) ** 2 - dv * dv) ** 1.5);
    }
    return best;
  };
  const off = (s: number, a: number) => rel.depth * win(s) * (crest(s, a) - 1);
  const seg = rel.count * (bumps ? 14 : 10);
  const geos = runs.map((run, ri) => {
    // resampled evenly, dense where the relief is
    const step = bumps ? pitch / 14 : 0.1;
    const rl = sOf[ri][run.length - 1] - sOf[ri][0];
    const P = Math.max(2, Math.ceil(rl / Math.min(step, len / 40)) + 1);
    const at = (t: number) => {
      const target = sOf[ri][0] + t * rl;
      let i = 1;
      while (i < run.length - 1 && sOf[ri][i] < target) i++;
      const f = (target - sOf[ri][i - 1]) / (sOf[ri][i] - sOf[ri][i - 1] || 1);
      return [run[i - 1][0] + (run[i][0] - run[i - 1][0]) * f, run[i - 1][1] + (run[i][1] - run[i - 1][1]) * f, target];
    };
    const prof = Array.from({ length: P }, (_, k) => at(k / (P - 1)));
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const hol: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * 2 * Math.PI;
      const [sa, ca] = [Math.sin(a), Math.cos(a)];
      for (let k = 0; k < P; k++) {
        const [r, y, s] = prof[k];
        const [r0, y0] = prof[Math.max(k - 1, 0)];
        const [r1, y1] = prof[Math.min(k + 1, P - 1)];
        const tl = Math.hypot(r1 - r0, y1 - y0) || 1;
        const [tr, ty] = [(r1 - r0) / tl, (y1 - y0) / tl];
        // the profile's outward normal (as LatheGeometry's), and the offset's slope along it and round
        const [nr, ny] = [ty, -tr];
        const d = off(s, a);
        const e = 0.002;
        const ds = (off(s + e, a) - off(s - e, a)) / (2 * e);
        const da = r > 1e-4 ? (off(s, a + e / r) - off(s, a - e / r)) / (2 * e) : 0;
        const rr = r + nr * d;
        pos.push(rr * sa * CM, (y + ny * d) * CM, rr * ca * CM);
        // n - ds t - da e_a
        const [mr, my] = [nr - ds * tr, ny - ds * ty];
        const n = new THREE.Vector3(mr * sa + da * -ca, my, mr * ca - da * -sa).normalize();
        nor.push(n.x, n.y, n.z);
        uv.push(i / seg, k / (P - 1));
        hol.push(rel.depth ? -d / rel.depth : 0);
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < seg; i++)
      for (let k = 0; k < P - 1; k++) {
        const b = k + i * P;
        idx.push(b, b + P, b + 1, b + P + 1, b + 1, b + P);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("kitRelief", new THREE.Float32BufferAttribute(hol, 1));
    geo.setIndex(idx);
    return geo;
  });
  return geos.length === 1 ? geos[0] : mergeGeometries(geos);
}

// A relief shell's glaze: the room's reflections at full strength, as the metals', and sharper than plain opal's
// unless the spec makes it satin
function glaze(m: THREE.MeshPhysicalMaterial, rough?: number) {
  m.userData.envI = 1;
  if (rough === undefined) m.roughness = 0.15;
  return m;
}

// Embossed ribs (Ribs) on one profile run: resampled every 0.4 mm along it, each point moved out along the profile's
// normal by the ribs there (inward for sunk flutes); normals from the offset's slope along the run and round, as reliefShell's.
function ribbedRun(run: THREE.Vector2[], ribs: Ribs[]) {
  const pts = run.map((q) => [q.x / CM, q.y / CM]);
  const sOf = [0];
  for (let i = 1; i < pts.length; i++) sOf.push(sOf[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = sOf[sOf.length - 1];
  const at = (s: number) => {
    s = Math.min(Math.max(s, 0), len);
    let i = 1;
    while (i < pts.length - 1 && sOf[i] < s) i++;
    const f = (s - sOf[i - 1]) / (sOf[i] - sOf[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  };
  // a rib's height at profile height y, angle a; narrowing and lowering into a round tip at each end
  const rib = (f: Ribs, y: number, a: number) => {
    if (y <= f.from || y >= f.to) return 0;
    const [tb, tt] = typeof f.tips === "object" ? f.tips : [f.tips ?? 0.3, f.tips ?? 0.3];
    const end = (e: number, t: number) => (t > 0 ? Math.sqrt(1 - (1 - Math.min(1, e / t)) ** 2) : 1);
    const k = Math.min(end(y - f.from, tb), end(f.to - y, tt));
    const hw = ((f.width ?? 0.6) / 2) * k;
    const v = (a / (2 * Math.PI) - (f.angle ?? 0) / 360) * f.count;
    const u = v - Math.round(v);
    return Math.abs(u) < hw ? f.depth * k * (1 - (u / hw) ** 2) ** 0.7 : 0;
  };
  const off = (y: number, a: number) => ribs.reduce((t, f) => t + rib(f, y, a), 0);
  const P = Math.max(2, Math.ceil(len / 0.04) + 1);
  const seg = Math.min(720, Math.max(...ribs.map((f) => f.count)) * 16);
  const e = 0.002;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * 2 * Math.PI;
    const [sa, ca] = [Math.sin(a), Math.cos(a)];
    for (let k = 0; k < P; k++) {
      const s = (k / (P - 1)) * len;
      const [r, y] = at(s);
      const [r0, y0] = at(s - 0.01);
      const [r1, y1] = at(s + 0.01);
      const tl = Math.hypot(r1 - r0, y1 - y0) || 1;
      const [tr, ty] = [(r1 - r0) / tl, (y1 - y0) / tl];
      const [nr, ny] = [ty, -tr];
      const d = off(y, a);
      const ds = (off(at(s + e)[1], a) - off(at(s - e)[1], a)) / (2 * e);
      const da = r > 1e-4 ? (off(y, a + e / r) - off(y, a - e / r)) / (2 * e) : 0;
      const rr = r + nr * d;
      pos.push(rr * sa * CM, (y + ny * d) * CM, rr * ca * CM);
      const [mr, my] = [nr - ds * tr, ny - ds * ty];
      const n = new THREE.Vector3(mr * sa - da * ca, my, mr * ca + da * sa).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push(i / seg, k / (P - 1));
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < seg; i++)
    for (let k = 0; k < P - 1; k++) {
      const b = k + i * P;
      idx.push(b, b + P, b + 1, b + P + 1, b + 1, b + P);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

// Bead rings (BeadRing) as one geometry: ellipsoids centred on the surface, their outer half standing proud
function beadsGeometry(rings: BeadRing[], prof: THREE.Vector2[]) {
  const unit = new THREE.SphereGeometry(1, 12, 8);
  return mergeGeometries(
    rings.flatMap((b) => {
      const [w, h] = typeof b.size === "number" ? [b.size, b.size] : b.size;
      const r = b.r ?? radiusAt(prof, b.y * CM) / CM;
      const d = b.depth ?? Math.min(w, h) / 2;
      const tilt = ((b.tilt ?? 0) * Math.PI) / 180;
      return Array.from({ length: b.count }, (_, i) =>
        unit
          .clone()
          .scale((w / 2) * CM, (h / 2) * CM, d * CM)
          .rotateZ(tilt)
          .translate(0, b.y * CM, r * CM)
          .rotateY((i / b.count) * 2 * Math.PI)
      );
    })
  );
}

// A flat plate (Plate) from its outline loops, even-odd, extruded through its thickness with bevelled edges kept
// inside the outline; the edges' facets smoothed where the outline bends gently, sharp at its cusps
function plateGeometry(p: Plate) {
  const k = (p.width / p.w) * CM;
  const loops = p.d
    .split(/M/i)
    .filter((l) => l.trim())
    .map((l) => {
      const n = l.replace(/[LZ]/gi, " ").trim().split(/[\s,]+/).map(Number);
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i + 1 < n.length; i += 2) pts.push(new THREE.Vector2((n[i] - p.w / 2) * k, (p.h - n[i + 1]) * k));
      return pts;
    });
  const inside = (q: THREE.Vector2, poly: THREE.Vector2[]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = [poly[i], poly[j]];
      if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  };
  const around = loops.map((l, i) => loops.map((_, j) => j).filter((j) => j !== i && inside(l[0], loops[j])));
  const shapes = loops.flatMap((l, i) => {
    if (around[i].length % 2) return [];
    const shape = new THREE.Shape(l);
    loops.forEach((h, j) => {
      if (around[j].length === around[i].length + 1 && around[j].includes(i)) shape.holes.push(new THREE.Path(h));
    });
    return [shape];
  });
  const t = p.thickness * CM;
  const bevel = (p.bevel ?? p.thickness / 6) * CM;
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: t - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 1 });
  geo.translate(0, 0, -(t - 2 * bevel) / 2);
  geo.rotateY(((p.angle ?? 0) * Math.PI) / 180);
  geo.translate(0, p.y * CM, 0);
  return toCreasedNormals(geo, Math.PI / 5);
}

// The lamp and its copies on the background tables carry the same plate, so they share one: smoothing its edges is slow
// (Dubhe's finial, cut twelve times over, froze a phone for seconds)
const plates = new WeakMap<Plate, THREE.BufferGeometry>();
export function sharedPlate(p: Plate) {
  let geo = plates.get(p);
  if (!geo) plates.set(p, (geo = plateGeometry(p)));
  return geo;
}

// A tapered or rounded rubber foot (KitSpec body.foot): the wall runs from rBottom at the floor up to r, its bottom
// edge rounded with a fillet tangent to the floor and the wall.
function footGeometry({ r, h, rBottom = r * 0.97, round = 0 }: BodySpec["foot"]) {
  const wall = new THREE.Vector2(r - rBottom, h).normalize();
  // the fillet touches the floor this far in from the corner, under its centre
  const t = round / Math.tan(Math.acos(-wall.x) / 2);
  const end = Math.atan2(wall.y * t - round, t + wall.x * t);
  const edge = Array.from({ length: round > 0 ? 9 : 1 }, (_, i) => {
    const a = -Math.PI / 2 + ((end + Math.PI / 2) * i) / 8;
    return round > 0 ? v2(rBottom - t + round * Math.cos(a), round + round * Math.sin(a)) : v2(rBottom, 0);
  });
  return turned([[v2(0, 0), edge[0]], [...edge, v2(r, h)], [v2(r, h), v2(0, h)]], 64);
}

// A glass wall (GlassPart): the outer surface's runs, the inner one offset `thickness` inward along the normal (at a
// corner along the mitre, so both runs meet), and a half-round rim over each open end. Every face's normal points out
// of the glass, so the inner surface faces the axis.
function glassGeometry({ profile, thickness }: GlassPart, n: number, seg: number) {
  const runs = profileRuns(profile, n);
  const t = thickness * CM;
  // outward: right of the bottom-up direction of travel
  const out = (a: THREE.Vector2, b: THREE.Vector2) => new THREE.Vector2(b.y - a.y, a.x - b.x).normalize();
  const normals = runs.map((run) => run.map((_, i) => out(run[Math.max(i - 1, 0)], run[Math.min(i + 1, run.length - 1)])));
  const inner = runs.map((run, k) =>
    run.map((p, i) => {
      const nrm = normals[k][i];
      const other = i === 0 && k > 0 ? normals[k - 1].at(-1)! : i === run.length - 1 && k < runs.length - 1 ? normals[k + 1][0] : nrm;
      const mitre = nrm.clone().add(other).normalize();
      return p.clone().addScaledVector(mitre, -t / mitre.dot(nrm));
    })
  );
  // from the outer end round to the inner one, bulging along `along` (away from the profile)
  const rim = (p: THREE.Vector2, nrm: THREE.Vector2, along: THREE.Vector2, toInner: boolean) => {
    const c = p.clone().addScaledVector(nrm, -t / 2);
    const pts = Array.from({ length: 13 }, (_, i) => {
      const a = (Math.PI * i) / 12;
      return c.clone().addScaledVector(nrm, (Math.cos(a) * t) / 2).addScaledVector(along, (Math.sin(a) * t) / 2);
    });
    return toInner ? pts : pts.reverse();
  };
  const first = runs[0];
  const last = runs.at(-1)!;
  const pieces = [...runs, ...inner.map((run) => [...run].reverse())];
  if (last.at(-1)!.x > 1e-6) pieces.push(rim(last.at(-1)!, normals.at(-1)!.at(-1)!, last.at(-1)!.clone().sub(last.at(-2)!).normalize(), true));
  if (first[0].x > 1e-6) pieces.push(rim(first[0], normals[0][0], first[0].clone().sub(first[1]).normalize(), false));
  return turned(pieces, seg);
}

// Glass rods (GlassPart rods): `count` solid cylinders round the axis, each rod's outer edge on the profile's line from
// its first to its last point. aAxP / aAxD carry each rod's axis (a point, the direction) to ribbedGlassMaterial.
function rodsGeometry({ profile, rods }: GlassPart, seg: number) {
  const { count, r } = rods!;
  const [r0, y0] = profile[0];
  const [r1, y1] = profile.at(-1)!;
  const a = new THREE.Vector3(0, y0 * CM, (r0 - r) * CM);
  const dir = new THREE.Vector3(0, y1 * CM, (r1 - r) * CM).sub(a);
  const len = dir.length();
  dir.normalize();
  const base = new THREE.CylinderGeometry(r * CM, r * CM, len, seg, 1)
    .translate(0, len / 2, 0)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir))
    .translate(a.x, a.y, a.z);
  base.deleteAttribute("uv");
  const n = base.attributes.position.count;
  const each = (v: THREE.Vector3) => new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [v.x, v.y, v.z]).flat(), 3);
  return mergeGeometries(
    Array.from({ length: count }, (_, k) => {
      const turn = new THREE.Matrix4().makeRotationY((2 * Math.PI * k) / count);
      const g = base.clone().applyMatrix4(turn);
      g.setAttribute("aAxP", each(a.clone().applyMatrix4(turn)));
      g.setAttribute("aAxD", each(dir.clone().transformDirection(turn)));
      return g;
    })
  );
}

// A fluted glass tube (GlassPart flutes): the outer face cut into `count` ribs round the axis, ridges on the profile
// and valleys `depth` inside, each rib face its own strip so the valleys (and a pleat's ridges) stay sharp; a round
// rib is a circular arc across its chord. Also the smooth inner face, `thickness` inside the ridges, and the flat
// rings closing the ends.
function flutedGeometry({ profile, thickness, flutes }: GlassPart, n: number, seg: number) {
  const { count, depth, shape = "round" } = flutes!;
  const pts = profileRuns(profile, n).flatMap((run, i) => (i ? run.slice(1) : run));
  const out = pts.map((_, j) => {
    const a = pts[Math.max(j - 1, 0)];
    const b = pts[Math.min(j + 1, pts.length - 1)];
    return new THREE.Vector2(b.y - a.y, a.x - b.x).normalize();
  });
  const inner = pts.map((p, j) => p.clone().addScaledVector(out[j], -thickness * CM));
  const hw = Math.PI / count;
  const d = depth * CM;
  // x across a rib: -1 one valley, 0 the ridge, 1 the next valley
  const sag = (x: number, w: number) => {
    if (shape === "pleat") return -d * Math.abs(x);
    const rho = (w * w + d * d) / (2 * d);
    return Math.sqrt(Math.max(rho * rho - x * x * w * w, 0)) - rho;
  };
  const at = (j: number, k: number, x: number) => {
    const p = pts[j];
    const o = sag(x, p.x * Math.sin(hw));
    const r = p.x + out[j].x * o;
    const phi = 2 * hw * k + x * hw;
    return new THREE.Vector3(r * Math.sin(phi), p.y + out[j].y * o, r * Math.cos(phi));
  };
  const strips: [number, number, number][] = shape === "pleat" ? [[-1, 0, 2], [0, 1, 2]] : [[-1, 1, 12]];
  const pos: number[] = [];
  const nrm: number[] = [];
  const idx: number[] = [];
  const capPos: number[] = [];
  const last = pts.length - 1;
  for (let k = 0; k < count; k++)
    for (const [x0, x1, cols] of strips) {
      const start = pos.length / 3;
      for (let j = 0; j <= last; j++)
        for (let c = 0; c <= cols; c++) {
          const x = x0 + ((x1 - x0) * c) / cols;
          const p = at(j, k, x);
          const across = at(j, k, Math.min(x + 1e-3, x1)).sub(at(j, k, Math.max(x - 1e-3, x0)));
          const along = at(Math.min(j + 1, last), k, x).sub(at(Math.max(j - 1, 0), k, x));
          const q = across.cross(along).normalize();
          pos.push(p.x, p.y, p.z);
          nrm.push(q.x, q.y, q.z);
        }
      for (let j = 0; j < last; j++)
        for (let c = 0; c < cols; c++) {
          const v = start + j * (cols + 1) + c;
          idx.push(v, v + 1, v + cols + 2, v, v + cols + 2, v + cols + 1);
        }
      // the end rings: from the ribbed edge in to the inner face, one quad per column
      for (const j of [0, last])
        for (let c = 0; c < cols; c++) {
          const ring = (cc: number) => {
            const x = x0 + ((x1 - x0) * cc) / cols;
            const phi = 2 * hw * k + x * hw;
            const i = inner[j];
            return [at(j, k, x), new THREE.Vector3(i.x * Math.sin(phi), i.y, i.x * Math.cos(phi))];
          };
          const [o0, i0] = ring(c);
          const [o1, i1] = ring(c + 1);
          const quad = j === 0 ? [o0, i0, i1, o0, i1, o1] : [o0, o1, i1, o0, i1, i0];
          for (const v of quad) capPos.push(v.x, v.y, v.z);
        }
    }
  const ribs = new THREE.BufferGeometry();
  ribs.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  ribs.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  ribs.setIndex(idx);
  const caps = new THREE.BufferGeometry();
  caps.setAttribute("position", new THREE.Float32BufferAttribute(capPos, 3));
  caps.computeVertexNormals();
  return { ribs, inside: lathe([...inner].reverse(), seg), caps };
}

// An assembly part's mesh in its own frame (KitSpec parts)
function partGeometry(p: Part, far: boolean, seg: number): THREE.BufferGeometry {
  if (p.kind === "turned") return shaped(profileRuns(p.profile, far ? 32 : 160), seg, p.facets);
  if (p.kind === "tube") return tubeGeometry(p);
  if (p.kind === "rod") return rodGeometry(p);
  // a plate's outline centred on the origin
  const o = plateOutline(p);
  return plateGeometry({ d: o.d, w: o.w, h: o.h, width: p.w, y: 0, thickness: p.t, bevel: p.bevel }).translate(0, (-p.w * o.h * CM) / o.w / 2, 0);
}

function opalSource({ profile }: OpalShell): ShadeSpec {
  const ys = profile.map((p) => p[1]);
  const r = Math.max(...profile.map((p) => p[0]));
  const y = Math.min(...ys);
  return { y, h: Math.max(...ys) - y, rBottom: r, rTop: r, thickness: 0, tape: 0, transmission: 0, liner: 0 };
}

const within = (run: THREE.Vector2[], from: number, to: number) => run.every((p) => p.y >= (from - 1e-4) * CM && p.y <= (to + 1e-4) * CM);

// The viewer only talks to the lamp through this.
export interface KitLamp {
  group: THREE.Group;
  lampPos: THREE.Vector3;
  color: THREE.Color;
  cd: number;
  dimmer: number[];
  // the metals and the lacquered wood reflect the lit scene, so the viewer hands them its probe capture (taken
  // with the body hidden: the probe sits in front of it)
  reflect: THREE.MeshStandardMaterial[];
  // of `reflect`, the ribbed glass (GlassPart rods / flutes): it refracts the room, so it takes a capture without the
  // strip-light cards metal reflects (through it they read as chrome)
  clearEnv: THREE.MeshStandardMaterial[];
  // left out of the probe capture: the probe sits in front of them
  probeHide: THREE.Mesh[];
  // LEDs the viewer drives directly, with their brightness
  emitters: { m: THREE.MeshStandardMaterial; gain: number }[];
  // a fabric shade glows upward too; a metal hat only lights downward
  glows: boolean;
  // this lamp's own light colour (KitSpec light.color), used by the viewer instead of the colour temperature
  tint?: THREE.Color;
  // a turned wood body (BodySpec grain)
  wood: boolean;
  footprint: number;
  exit: { y: number; r: number };
  // where it stands (KitSpec mount)
  mount: "table" | "wall" | "floor" | "console";
  // a wall lamp's wall plane in its frame (m, KitSpec wall), when set: the viewer cuts away what is behind it
  wallZ?: number;
  // a fabric shade's colour, for the light it lets through onto a wall
  glowTint?: THREE.Color;
  // an assembly's exit rings, one per head: `exit` in the head's frame, `m` that frame in the lamp's
  exits?: { y: number; r: number; m: THREE.Matrix4 }[];
  height: number;
  // the finish shown for the viewer's: the lamp's own (KitSpec finish) when the product lists none
  ownFinish(f: Finish3D): Finish3D;
  receive(m: THREE.Material): void;
  setFinish(f: Finish3D): void;
  // the selected Sanity shade option's colour (ShadeSpec optionColor), null for none; a no-op on other lamps
  setShade(hex: string | null): void;
  setExposure(exposure: number): void;
  // 0-1: how much of the room's tint the metal's reflections lose (grey metals in the warm lamp-lit room)
  setNeutral(amount: number): void;
  setLight(intensity: number, worldPos: THREE.Vector3, c?: THREE.Color): void;
}

// `far`: a copy seen from metres away on a background table, no details and a sixth of the facets. Eleven lamps at
// full detail were most of the scene's triangles, and of the time to build it.
export function buildLamp(spec: KitSpec, far = false): KitLamp {
  const round = far ? 24 : 160;
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  /* body */
  // a frame lantern (KitSpec lantern) is built from its own parts; its base as a turned disc stands in for the body in
  // the turned-body light and shadow tests, and nothing turned is drawn
  const lantern = spec.lantern ? lanternParts(spec.lantern, far) : null;
  // a mosaic box (KitSpec mosaicBox) likewise: its corners' circle stands in for it
  const box = spec.mosaicBox ? mosaicBoxParts(spec.mosaicBox, far) : null;
  // an assembly with no body (KitSpec parts only): a hair-thin disc stands in for it, not drawn
  const bare = !spec.body && !lantern && !box;
  // a wood lantern (Lantern wood) is a wood body to the finish and the lighting
  const b: BodySpec = spec.body ?? { profile: lantern?.shadow ?? box?.shadow ?? BARE, foot: { r: 0, h: 0 }, grain: spec.lantern?.wood };
  const runs = profileRuns(b.profile, far ? 32 : 220);
  const prof = runs.flat();
  const top = Math.max(...prof.map((p) => p.y));
  const lit: LinerUniforms[] = [];
  // under a hat the source is the LED disc: to the liner's lighting, a very flat cone looking down
  const hat = spec.hat;
  // with no hat or shade, the lamp's own opal part (KitSpec opal, a lantern's candle) is the source: to the liner, a
  // straight shade as tall and wide as it
  const source =
    spec.shade ??
    (hat
      ? { y: hat.led.y - 0.1, h: 0.1, rBottom: hat.led.rOut, rTop: 0, thickness: 0, tape: 0, transmission: 0, liner: 0 }
      : opalSource(lantern ? { profile: lantern.candle, transmission: 0 } : box ? { profile: box.shadow, transmission: 0 } : spec.opal!));
  const spill = !!spec.light.spill;
  const byLiner = <M extends THREE.Material>(m: M, wash?: WashSpec) => {
    lit.push(linerLit(m, source, prof, top, wash, spill, !!lantern));
    return m;
  };
  const wood = b.grain ? woodMaterial(INITIAL_WOOD, b.grain, !!lantern) : null;
  // far copies of a metal lamp skip the liner's highlight: on a few blurred pixels it only sparkles
  const metal = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.3 });
  // the stem that hides part of the LED disc: the thinnest part of the body's upper half
  const wash: WashSpec | undefined = hat?.led.wash && {
    y: hat.led.y * CM,
    rIn: hat.led.rIn * CM,
    rOut: hat.led.rOut * CM,
    stem: Math.min(...prof.filter((p) => p.x > 0 && p.y > top / 2).map((p) => p.x)),
    metal: hat.led.wash.metal,
  };
  // wood takes the wash only when the spec asks (HatSpec led.wash.wood), scaled from paint's share of the lamp light
  const woodWash = wash && hat?.led.wash?.wood ? { ...wash, gain: hat.led.wash.wood * PAINT_BODY } : undefined;
  const surface: THREE.MeshPhysicalMaterial = wood ? byLiner(wood, woodWash) : far ? metal : byLiner(metal, wash);
  const neutral = { value: 0 };
  const bodyLimit = wood || far ? null : brightnessLimited(surface, neutral);
  // the body stays out of the exit lights' shadow maps (point lights render distance materials); the table takes
  // its shadow from ringShadowed. Daylight shadows are unaffected.
  const noRing = new THREE.MeshDistanceMaterial({ colorWrite: false, depthWrite: false });
  // wood is a satin lacquer: the lit table shows in it towards the silhouette, as in the photos, but only faintly.
  // Metal shows everything around it.
  surface.userData.envI = wood ? 0.2 : 1;
  // a wood hat turned from its own blank (HatSpec grain): its own grain field, in the body's finish
  const hatWood = wood && hat?.grain ? byLiner(woodMaterial(INITIAL_WOOD, hat.grain)) : null;
  if (hatWood) hatWood.userData.envI = 0.2;
  // each wood material's own ring contrast and coat roughness, restored when no woodTone applies
  const woodBase = (wood ? (hatWood ? [wood, hatWood] : [wood]) : []).map(
    (m) => [m, { rings: m.userData.uniforms.uRings.value, coatRough: m.clearcoatRoughness }] as const
  );
  const woodTones = Object.entries(spec.woodTone ?? {}).map(([slug, t]) => [finish3D({ slug: { current: slug } }).wood, t] as const);
  // parts in a fixed finish (FixedFinish, button rings and centres): one material per finish, lit as metal or paint
  // by its own metalness, as the body is by the selected finish's
  const fixed = new Map<string, { m: THREE.MeshPhysicalMaterial; u?: LinerUniforms; limit?: { value: number }; top: number; wood?: boolean }>();
  // `lit`: its own material, which the viewer also drives as an emitter (HatSpec inside). `brush`: patched for the
  // zone's brushing lines (FixedFinish brush). Far copies treat it as their metal body: no liner, roughness 0.55 or more.
  const fixedMat = (slug: string, rough?: number, lit = false, brush = false) => {
    const key = (rough === undefined ? slug : `${slug}@${rough}`) + (lit ? "@lit" : "") + (brush ? "@brush" : "");
    let z = fixed.get(key);
    if (!z) {
      const f = finish3D({ slug: { current: slug } });
      const r = rough ?? f.rough;
      const m = new THREE.MeshPhysicalMaterial({ color: f.hex, metalness: f.metal, roughness: far ? Math.max(r, 0.55) : r });
      m.userData.envI = 1;
      if (lit) m.emissiveMap = fadeOut();
      z = far ? { m, top: BODY_LIMIT } : { m, u: linerLit(m, source, prof, top, wash, spill, !!lantern), limit: brightnessLimited(m, neutral), top: lit ? INSIDE_LIMIT : BODY_LIMIT };
      if (brush) surfaceTreated(m).uBrushOn.value = +(f.metal > 0.5 && r >= 0.2);
      fixed.set(key, z);
    }
    return z.m;
  };
  // a stone zone (StoneFinish): paint in its own colour with its speckle, pores and veins, lit as a fixed zone; one
  // with a glow also takes the lamp's light from inside (driven with the fabrics in setLight). Far copies: plain.
  const glowing: ReturnType<typeof insideLit>[] = [];
  const stoneMat = (st: StoneFinish["stone"]) => {
    const key = "stone:" + JSON.stringify(st);
    let z = fixed.get(key);
    if (!z) {
      const r = st.rough ?? 0.9;
      const m = new THREE.MeshPhysicalMaterial({ color: st.color, metalness: 0, roughness: far ? Math.max(r, 0.55) : r });
      m.userData.envI = 1;
      if (!far) {
        const v = st.veins;
        if (v) marbled(m, v.color, v.scale, v.width / 10, v.style, undefined, v.specks).uMarble.value = 1;
        stoned(m, st.speckle ?? 0, st.pores ?? 0, st);
        if (st.print) printed(m, st.print);
        if (st.decal) decaled(m, st.decal);
        if (st.glow) glowing.push(insideLit(m, st.glow.strength, st.glow.fade, st.glow.up));
      }
      z = far ? { m, top: BODY_LIMIT } : { m, u: linerLit(m, source, prof, top, wash, spill, !!lantern), limit: brightnessLimited(m), top: BODY_LIMIT };
      fixed.set(key, z);
    }
    return z.m;
  };
  // a wood zone (WoodZone): turned wood in its own finish whatever the selected one, lit as a wood body
  const woodZoneMat = (wz: WoodZone["wood"]) => {
    const key = "wood:" + JSON.stringify(wz);
    let z = fixed.get(key);
    if (!z) {
      const m = woodMaterial(wz.tone ?? finish3D({ slug: { current: wz.finish } }).wood!, wz.grain);
      m.userData.uniforms.uRings.value *= wz.tone?.contrast ?? 1;
      if (wz.tone?.coatRough !== undefined) m.clearcoatRoughness = wz.tone.coatRough;
      m.userData.envI = 0.2;
      z = { m, u: linerLit(m, source, prof, top, woodWash, spill, !!lantern), top: BODY_LIMIT, wood: true };
      fixed.set(key, z);
    }
    return z.m;
  };
  // the runs of each fixed-finish zone as their own meshes, the rest in the selected finish. A part with no runs
  // (a hat wholly in fixed zones) gets no mesh: an empty geometry can't be built.
  type Zone = { runs: THREE.Vector2[][]; brush: number; mat: THREE.Material; by?: (readonly [Finish3D, THREE.Material])[] };
  const zoned = (all: THREE.Vector2[][], zones: ((FixedFinish & { lit?: boolean }) | StoneFinish | WoodZone)[] = []) => ({
    rest: all.filter((run) => !zones.some((z) => within(run, z.from, z.to))),
    zones: zones.flatMap((z): Zone[] => {
      const runs = all.filter((run) => within(run, z.from, z.to));
      if ("stone" in z) return runs.length ? [{ runs, brush: 0, mat: stoneMat(z.stone) }] : [];
      if ("wood" in z) return runs.length ? [{ runs, brush: 0, mat: woodZoneMat(z.wood) }] : [];
      const brush = far ? 0 : (z.brush ?? 0);
      if (!runs.length) return [];
      if (z.finish !== "body") return [{ runs, brush, mat: fixedMat(z.finish, z.rough, z.lit, brush > 0) }];
      const by = Object.entries(z.byFinish ?? {}).map(([as, slug]) => [finish3D({ slug: { current: as } }), fixedMat(slug, z.rough, false, brush > 0)] as const);
      return [{ runs, brush, mat: surface, by }];
    }),
  });
  // body-finish zones with per-finish overrides (FixedFinish byFinish): their meshes swap material in setFinish
  const followers: { mesh: THREE.Mesh; by: NonNullable<Zone["by"]> }[] = [];
  // a knurled grip is its own mesh: the runs between its two corners, in the same finish with the knurl's maps
  const k = wood || far ? undefined : b.knurl;
  const inGrip = (run: THREE.Vector2[]) => !!k && within(run, k.from, k.to);
  // embossed ribs (body.ribs): the runs they cross are their own dense meshes; far copies keep them plain
  const ribs = far ? [] : (b.ribs ?? []);
  const inRibs = (run: THREE.Vector2[]) => ribs.some((f) => run.some((p) => p.y > f.from * CM && p.y < f.to * CM));
  const bodyZones = zoned(runs.filter((run) => !inGrip(run) && !inRibs(run)), b.fixed);
  // brushed or antique metal (body.brush, hat.brush, antique): one patch on the body's material, each part's brush
  // strength as a vertex attribute
  const surf = wood || far || !(b.brush || hat?.brush || spec.antique) ? null : surfaceTreated(surface);
  const brushAttr = (geo: THREE.BufferGeometry, v: number) =>
    geo.setAttribute("kitBrush", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(v), 1));
  const brushed = (geo: THREE.BufferGeometry, v = 0) => (surf ? brushAttr(geo, v) : geo);
  // a fixed zone's mesh: brushed when the zone says so, on its own patched material
  const zoneMesh = (z: Zone, geo: THREE.BufferGeometry) => {
    const mesh = add(z.brush ? brushAttr(geo, z.brush) : z.by ? brushed(geo) : geo, z.mat);
    if (z.by) followers.push({ mesh, by: z.by });
    return mesh;
  };
  const antiques = (surf ? [spec.antique ?? []].flat() : []).map((a) => [a, finish3D({ slug: { current: a.finish } })] as const);
  // a marble print (KitSpec marble): one patch on the body's material, which the hat and a body-finish button share
  const marble = wood ? undefined : spec.marble;
  const marb = marble && marbled(surface, marble.vein, marble.scale, marble.width / 10, marble.style, undefined, marble.specks);
  const marbleAs = marble && finish3D({ slug: { current: marble.finish } });
  const probeHide: THREE.Mesh[] = [];
  if (bodyZones.rest.length && !lantern && !box && !bare) {
    const bodyMesh = add(brushed(shaped(bodyZones.rest, far ? 24 : 200, b.facets), b.brush), surface);
    bodyMesh.customDistanceMaterial = noRing;
    probeHide.push(bodyMesh);
  }
  for (const z of bodyZones.zones) {
    const zone = zoneMesh(z, shaped(z.runs, far ? 24 : 200, b.facets));
    zone.customDistanceMaterial = noRing;
    probeHide.push(zone);
  }
  let grip: THREE.MeshPhysicalMaterial | null = null;
  let gripLimit: { value: number } | null = null;
  if (k) {
    const gripRuns = runs.filter(inGrip);
    // a whole number of grooves around, so the pattern closes on itself
    const a = (k.angle * Math.PI) / 180;
    const r = Math.max(...gripRuns.flat().map((p) => p.x)) / CM;
    const n = Math.max(1, Math.round((2 * Math.PI * r * Math.cos(a)) / k.pitch));
    const around = (2 * Math.PI * r) / n;
    const along = around / Math.tan(a);
    grip = byLiner(knurlMaterial(around, along, around * Math.cos(a), k.cross ?? 1), wash);
    gripLimit = brightnessLimited(grip, neutral);
    grip.userData.envI = 1;
    const geo = turned(gripRuns, 200);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * n, pos.getY(i) / CM / along);
    const gripMesh = add(geo, grip);
    gripMesh.customDistanceMaterial = noRing;
    probeHide.push(gripMesh);
  }
  // ribbed runs, bead rings and a plate (body.ribs, body.beads, plate), in the body's finish
  const bodyPart = (geo: THREE.BufferGeometry, mat: THREE.Material = surface) => {
    const m = add(brushed(geo, b.brush), mat);
    m.customDistanceMaterial = noRing;
    probeHide.push(m);
  };
  for (const run of runs.filter(inRibs)) bodyPart(ribbedRun(run, ribs));
  if (!far && b.beads) bodyPart(beadsGeometry(b.beads, prof));
  if (spec.plate) bodyPart(sharedPlate(spec.plate), spec.plate.finish ? fixedMat(spec.plate.finish) : surface);
  if (!far && b.foot.balls) {
    // metal ball feet instead of the rubber foot: `n` balls on the floor, the first at the back, their centres
    // `inset` cm in from the base's edge just above the foot's height
    const { n, r, inset, finish } = b.foot.balls;
    const at = radiusAt(prof, (b.foot.h + 0.2) * CM) / CM - inset;
    const ball = new THREE.SphereGeometry(r * CM, 32, 16);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (2 * Math.PI * i) / n;
      const m = add(ball, finish ? fixedMat(finish) : surface);
      m.position.set(at * Math.sin(a) * CM, r * CM, at * Math.cos(a) * CM);
      m.customDistanceMaterial = noRing;
    }
  } else if (!far && !lantern && !box && !bare && b.foot.h > 0) {
    const rubber = new THREE.MeshStandardMaterial({ color: "#141312", roughness: 0.85 });
    const plain = b.foot.rBottom === undefined && !b.foot.round;
    const foot = add(plain ? new THREE.CylinderGeometry(b.foot.r * CM, b.foot.r * CM * 0.97, b.foot.h * CM, 64) : footGeometry(b.foot), rubber);
    if (plain) foot.position.y = (b.foot.h * CM) / 2;
    foot.customDistanceMaterial = noRing;
  }
  // a lantern's frame, plates and handle: one mesh in the body's finish, lit by the candle
  if (lantern) bodyPart(lantern.metal);
  // its parts in a fixed finish (a black foot)
  for (const f of lantern?.fixed ?? []) bodyPart(f.geo, fixedMat(f.finish, f.rough));
  // a leather strap handle (KitSpec strap) and its rivets
  const st = spec.strap ? strapParts(spec.strap, far) : null;
  if (spec.strap && st) {
    const leather = byLiner(leatherMaterial(spec.strap.color, far ? undefined : spec.strap.stitch));
    leather.userData.envI = 0.3;
    bodyPart(st.leather, leather);
    if (st.rivets) bodyPart(st.rivets, fixedMat(spec.strap.rivets!.finish));
  }
  // a mosaic box's slab and feet, in their own finish
  if (box) bodyPart(box.base, fixedMat(spec.mosaicBox!.base.finish ?? "beyaz", 0.35));
  // assembly parts (KitSpec parts), each placed by its pose; unlike the body they cast their shadows from the exit
  // lights (the table's ring shadow knows only the turned body)
  for (const p of spec.parts ?? []) {
    const geo = partGeometry(p, far, round).applyMatrix4(poseMatrix(p));
    probeHide.push(add(brushed(geo, b.brush), p.finish ? fixedMat(p.finish, p.rough) : surface));
  }

  /* details on the body surface */
  const brass = new THREE.MeshPhysicalMaterial({ color: "#d9b26a", metalness: 1, roughness: 0.28 });
  const black = byLiner(new THREE.MeshStandardMaterial({ color: "#0c0c0d", roughness: 0.55 }));
  const steel = byLiner(new THREE.MeshStandardMaterial({ color: "#8d9096", metalness: 1, roughness: 0.35 }));
  const bodyBrass = byLiner(brass.clone());
  for (const d of far ? [] : spec.details || []) {
    const y = d.y * CM;
    const r = radiusAt(prof, y);
    const ang = Math.asin(Math.min(1, (d.x * CM) / r)) + (d.side === "back" ? Math.PI : 0);
    const dy = 0.002;
    const slope = (radiusAt(prof, y + dy) - radiusAt(prof, y - dy)) / (2 * dy);
    const n = new THREE.Vector3(Math.sin(ang), -slope, Math.cos(ang)).normalize();
    const holder = new THREE.Group();
    holder.position.set(Math.sin(ang) * r, y, Math.cos(ang) * r);
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    g.add(holder);
    const rr = d.r * CM;
    if (d.type === "button" && d.centre) {
      // a ring with a flat top round a centre sunk a hair below it, a fine groove between them
      const rc = d.centre.r;
      const ring = [[v2(d.r, -0.3), v2(d.r, 0.02)], [v2(d.r, 0.02), v2(d.r * 0.92, 0.06)], [v2(d.r * 0.92, 0.06), v2(rc, 0.06)], [v2(rc, 0.06), v2(rc, 0.03)]];
      holder.add(new THREE.Mesh(turned(ring, 48), d.ring ? fixedMat(d.ring) : bodyBrass));
      const ri = rc - 0.015;
      const centre = [[v2(ri, 0.03), v2(ri, 0.05)], [v2(ri, 0.05), v2(ri * 0.94, 0.055)], [v2(ri * 0.94, 0.055), v2(0, 0.055)]];
      holder.add(new THREE.Mesh(turned(centre, 48), fixedMat(d.centre.finish)));
    } else if (d.type === "button") {
      const geo = lathe([v2(0, -0.3), v2(d.r, -0.3), v2(d.r, 0.02), v2(d.r * 0.92, 0.06), v2(0, 0.06)], 48);
      holder.add(new THREE.Mesh(geo, d.ring ? fixedMat(d.ring) : bodyBrass));
    } else if (d.type === "usbc") {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.006, 48), black);
      disc.position.y = -0.0028;
      holder.add(disc);
      const slot = new THREE.Mesh(new THREE.CapsuleGeometry(rr * 0.14, rr * 0.62, 4, 12), steel);
      slot.rotation.z = Math.PI / 2;
      slot.scale.x = 0.45;
      slot.position.y = 0.0003;
      holder.add(slot);
    } else if (d.type === "hole") {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.004, 24), black);
      hole.position.y = -0.0019;
      holder.add(hole);
    }
  }

  // a mosaic shell (Mosaic): turned plain, carrying each vertex's arc length for the maps; the maps are laid out on the
  // fine profile whatever the copy's detail. Reflects the room as a glaze does (the mirror tiles above all).
  const mosaicShell = (profile: ProfilePoint[], n: number) => {
    const runs = profileRuns(profile, n);
    return arcAttribute(turned(runs, round), runs, round);
  };
  const mosaicOn = (m: THREE.MeshPhysicalMaterial, mz: Mosaic, profile: ProfilePoint[]) => {
    mosaicked(m, mosaicMaps(mz, arcProfile(profileRuns(profile, 160))), mz.glow ?? 1, far);
    return glaze(m, 0.06);
  };

  // what is built from here to the light is the head, which a pose may place (KitSpec head)
  const headFrom = g.children.length;

  /* shade */
  const fabrics: ReturnType<typeof fabricMaterial>[] = [];
  // moulded glazed shells (Relief) reflect the lit scene as the metals do: the glaze's highlights on every crest
  const glazed: THREE.MeshStandardMaterial[] = [];
  let shadeColor: (hex: string | null) => void = () => {};
  const s = spec.shade;
  if (s) {
    const y0 = s.y;
    const y1 = s.y + s.h;
    const circ = Math.PI * (s.rBottom + s.rTop);
    // pleated walls: far copies keep the plain cone (a few pixels of pleats only shimmer)
    const pleats = far ? undefined : s.pleats;
    const smooth = s.fabric === "smooth";
    const facing = pleats ? PLEAT_FACING : undefined;
    // a scalloped hem (cone walls, plain or pleated; an upward one on a pleated profile too); far copies keep the
    // straight rim
    const hem = far || (s.profile && !(s.hem?.up && pleats)) ? undefined : s.hem;
    const hemUp = hem?.up ? (a: number) => hem.drop * hemLobe(hem, a) : undefined;
    const outer = s.opal
      ? opalMaterial(s.transmission)
      : s.weave
        ? fabricMaterial({ color: s.weave.color, transmission: s.transmission })
        : fabricMaterial({ color: s.color ?? "#eee4cc", transmission: s.transmission, facing, leak: s.glowLeak, ...(smooth ? { smooth } : linenSet([Math.round(circ / LINEN_TILE), s.h / LINEN_TILE])) });
    if (pleats?.shadow) outer.vertexColors = true;
    if (pleats?.ribs) ribbed(outer, pleats.ribs);
    if (s.weave && !s.opal) {
      const slant = Math.hypot(s.h, s.rBottom - s.rTop);
      woven(outer, [Math.round(circ / s.weave.pitch), slant / s.weave.pitch], s.weave.open, s.weave.irregular, s.weave.night);
    }
    const inner = s.opal ? opalMaterial(s.liner, true) : fabricMaterial({ color: s.linerColor ?? s.color ?? "#efe6d2", transmission: s.liner, inward: true, facing, smooth, leak: s.glowLeak });
    if (pleats?.ribs) ribbed(inner, pleats.ribs);
    const own = typeof s.optionColor === "object" ? s.optionColor : {};
    if (s.optionColor && !s.opal)
      shadeColor = (hex) =>
        [outer, inner].forEach((m, i) => {
          const slug = hex === null ? undefined : shadeSlug(hex);
          m.color.set((slug && own[slug]) ?? hex ?? s.color ?? (i ? "#efe6d2" : "#eee4cc"));
          if (smooth) m.sheenColor.copy(m.color.multiplyScalar(LINEN_MEAN));
        });
    if (s.opal && s.alabaster) for (const m of [outer, inner]) alabastered(m, s.alabaster.scale, s.alabaster.strength, s.alabaster.tint);
    if (s.opal && s.decal && !far) decaled(outer, s.decal);
    // the tape is folded over the rim: three layers of fabric, so lit from inside it reads as a band a little darker
    // and warmer than the wall (~0.7x in the photos), not grey. Same weave scale as the wall, across the U.
    const tapeLen = 2 * s.tape + Math.PI * (s.thickness / 2 + 0.08);
    fabrics.push(outer, inner);
    // The fabric casts shadows from its outer faces only: daylight from outside is blocked, but the glow light inside
    // still gets out through the walls, as the light the fabric transmits does
    // (tape and cap, a few millimetres of fabric, cast none: lit from inside they glow too)
    // On a wall (KitSpec mount) the wall stands a few cm behind the shade: the fabric blocks the exit lights both
    // ways, and the light it lets through comes from the viewer's tinted glow light (KitLamp glowTint)
    outer.shadowSide = spec.mount === "wall" ? THREE.DoubleSide : THREE.FrontSide;
    const t2 = s.thickness / 2;
    const rAt = (y: number) => s.rBottom + ((s.rTop - s.rBottom) * (y - y0)) / s.h;
    if (s.profile && pleats) {
      // pleated over the profile, wall and liner as on the cone (a few dozen rows: the faces are flat across)
      const rows = profileRuns(s.profile, 48).flat().filter((q, i, a) => i === 0 || q.distanceTo(a[i - 1]) > 1e-6);
      add(pleatedWall(() => rows, pleats, t2 * CM, false, y0, s.h, hemUp), outer);
      add(pleatedWall(() => rows, pleats, -t2 * CM, true, y0, s.h, hemUp), inner, false);
    } else if (s.profile) {
      // one turned surface: the outer material on its front faces, the liner on its back faces (their normals point
      // out, so the liner takes its glow as an outer face does)
      const rel = far || !s.opal ? undefined : s.relief;
      const mz = rel || !s.opal ? undefined : s.mosaic;
      const shell = rel ? reliefShell(s.profile, rel) : mz ? mosaicShell(s.profile, far ? 32 : 160) : shaped(profileRuns(s.profile, far ? 32 : 160), round);
      if (mz) glazed.push(mosaicOn(outer, mz, s.profile));
      if (rel) for (const m of [outer, inner]) reliefGlow(m, rel.night ?? 0.4);
      if (rel || (!far && s.opal && s.glaze)) glazed.push(glaze(outer));
      add(shell, outer);
      inner.side = THREE.BackSide;
      add(shell, inner, false);
    } else if (pleats) {
      // ridges on the wall line, as the plain wall's faces are; the hem lowers each column's bottom point along it
      const yb = (a: number) => (hem && !hem.up ? y0 - hem.drop * hemLobe(hem, a) : y0);
      const rows = (a: number) => [v2(rAt(yb(a)), yb(a)), v2(s.rTop, y1)];
      add(pleatedWall(rows, pleats, t2 * CM, false, y0, s.h, hemUp), outer);
      add(pleatedWall(rows, pleats, -t2 * CM, true, y0, s.h, hemUp), inner, false);
    } else if (hem) {
      const yb = (a: number) => y0 + (hem.up ? 1 : -1) * hem.drop * hemLobe(hem, a);
      add(hemmedCone(rAt, yb, y0, s.h, t2, false), outer);
      add(hemmedCone(rAt, yb, y0, s.h, -t2, true), inner, false);
    } else {
      add(lathe(wallPoints(s.rBottom, s.rTop, y0, y1, t2, false), round), outer);
      add(lathe(wallPoints(s.rBottom, s.rTop, y0, y1, -t2, true), round), inner, false);
    }
    // the rims' trims follow the wall: the cone, or a fabric profile's own ends (ShadeSpec profileTapes)
    const rimmed = !!s.profile && !!s.profileTapes && !s.opal;
    const profPts = rimmed ? profileRuns(s.profile!, 160).flat() : [];
    // past the profile's end rims (a band's edge overhang) its end radius, not radiusAt's 0
    const [yLo, yHi] = rimmed ? [Math.min(...profPts.map((q) => q.y)), Math.max(...profPts.map((q) => q.y))] : [0, 0];
    const wallR = rimmed ? (y: number) => radiusAt(profPts, Math.min(yHi, Math.max(yLo, y * CM))) / CM : rAt;
    const ya = rimmed ? s.profile![0][1] : y0;
    const yz = rimmed ? s.profile![s.profile!.length - 1][1] : y1;
    // an opal wall is moulded: no tape, just its rims (a profiled one has them in its profile)
    if (s.profile && !rimmed) {
      // nothing to add
    } else if (s.opal) {
      add(lathe([v2(s.rBottom - t2, y0), v2(s.rBottom + t2, y0)], round), outer, false);
      add(lathe([v2(s.rTop + t2, y1), v2(s.rTop - t2, y1)], round), outer, false);
    } else {
      const tape = fabricMaterial({ color: s.tapeColor ?? "#e6d6b6", transmission: s.transmission * 0.6, ...(smooth ? { smooth } : linenSet([Math.round(circ / LINEN_TILE), tapeLen / LINEN_TILE])) });
      fabrics.push(tape);
      // over pleats the tape wraps ridges and valleys: centred between them, wider by half the depth each side
      const pad = s.tapeRoll ?? s.thickness / 2 + 0.08;
      const dAt = (y: number) => (!pleats ? 0 : pleats.depthTop === undefined ? (pleats.depth * wallR(y)) / wallR(ya) : y > ya ? pleats.depthTop : pleats.depth);
      const tapeAt = (yEdge: number, top: boolean) => {
        const d = dAt(yEdge);
        const pts = tapePoints((y) => wallR(y) - d / 2, yEdge, s.tape, s.thickness, top, pad + d / 2);
        add(lathe(pts.filter((_, i, a) => !far || i % 3 === 0 || i === a.length - 1), round), tape, false);
      };
      // `tape: 0` on a pleated wall: bare rims; a cord or a hem takes the tape's place on its rim
      const taped = !(pleats && s.tape === 0);
      if (taped && (!s.cord || s.cord.bottom === false) && !hem) tapeAt(ya, false);
      if (taped && !s.cord?.top) tapeAt(yz, true);
    }
    if (s.cord && !s.opal && (!s.profile || rimmed) && !far) {
      const c = s.cord;
      // a scroll gimp is the gimp's band with its own tile
      const gimp = c.style === "gimp" || c.style === "scroll";
      const band = gimp || c.style === "binding";
      const cw = c.width ?? 1;
      const velvet = c.fabric === "velvet";
      // a scroll's own loop pitch, in band widths (ShadeSpec cord pitch)
      const scroll = c.style === "scroll";
      const pitch = scroll && c.pitch ? c.pitch / cw : undefined;
      const open = scroll && !!c.open;
      const cordMat = fabricMaterial({ color: c.color, transmission: s.transmission * (c.glow ?? 0.3), ...(gimp ? gimpSet(1, scroll ? "scroll" : "gimp", pitch, open) : {}), ...(velvet ? { smooth: true } : {}) });
      // the frames' jittered samples soften the cut edges (no MSAA here, so no alpha to coverage)
      if (open) cordMat.alphaTest = 0.5;
      if (velvet) {
        // velvet's pile: a soft sheen at grazing angles in its own colour and almost no white gloss, which greyed the
        // dark colours by day
        cordMat.sheen = 1;
        cordMat.sheenRoughness = 0.5;
        cordMat.sheenColor.copy(cordMat.color);
        cordMat.roughness = 0.9;
        cordMat.specularIntensity = 0.1;
      }
      fabrics.push(cordMat);
      const hemAt = (a: number) => (hem ? (hem.up ? ya : y0) + (hem.up ? 1 : -1) * hem.drop * hemLobe(hem, a) : ya);
      const loop = (yAt: (a: number) => number) =>
        Array.from({ length: 240 }, (_, i) => {
          const a = (i / 240) * 2 * Math.PI;
          const y = yAt(a);
          const r = wallR(y) + t2 + c.r * 0.6;
          return new THREE.Vector3(r * Math.sin(a) * CM, y * CM, r * Math.cos(a) * CM);
        });
      // a gimp's herringbone tile spans four strands, each about a third of the band's width along it
      const out = t2 + (pleats ? 0 : 0.01);
      const section = gimp ? gimpSection(cw, c.r) : bindingSection(cw, c.r, out);
      // a tile per 1.3 band widths, or six loops of a scroll's own pitch
      const perTile = pitch ? 6 * pitch * cw : cw * 1.3;
      if (c.bottom === false) {
        // the bottom rim keeps its tape
      } else if (band) add(bandGeometry(hemAt, wallR, out, section, 1, perTile), cordMat, false);
      else add(cordGeometry(loop((a) => hemAt(a) + c.r * 0.3), c.r * CM), cordMat, false);
      if (c.top && band) add(bandGeometry(() => yz, wallR, out, section, -1, perTile), cordMat, false);
      else if (c.top) add(cordGeometry(loop(() => yz - c.r * 0.3), c.r * CM), cordMat, false);
    }
    if (s.ring && !s.opal && (!s.profile || rimmed)) {
      // a metal band round the top rim, outside the tape, following the wall's slope
      const { h: rh, t: rt, lip = 0, recess } = s.ring;
      // a lip's inner edge runs down to a sunk cap, closing the gap over the pleats' top edge
      const drop = Math.max(rt, s.cap && recess ? recess : 0);
      const pad = s.tape === 0 && pleats ? t2 : (s.tapeRoll ?? s.thickness / 2 + 0.08);
      const ri = (y: number) => wallR(y) + pad;
      const yb = yz + pad - rh;
      const yt = yz + pad;
      const band = lathe([
        v2(ri(yb), yb), v2(ri(yb) + rt * 0.6, yb), v2(ri(yb) + rt, yb + rt * 0.4),
        v2(ri(yt) + rt, yt - rt * 0.4), v2(ri(yt) + rt * 0.6, yt), v2(ri(yt) - pad - lip, yt),
        // a lip turned inward: its inner edge and underside
        ...(lip ? [v2(ri(yt) - pad - lip, yt - drop), v2(ri(yt) - pad, yt - drop)] : []),
      ], round);
      add(s.ring.finish ? band : brushed(band, b.brush), s.ring.finish ? fixedMat(s.ring.finish) : surface);
    }
    if (s.cap) {
      const capT = s.thickness;
      // a ring's `recess` sinks the cap below the band's top edge (the band's top as the ring block sets it)
      const recess = s.ring?.recess && !s.opal ? s.ring.recess : 0;
      // top spikes (pleats.rim.top): the cap sits down at the valleys' cut edge, inside the valleys
      const spikes = !recess && pleats?.rim?.top ? pleats.rim.top : 0;
      const cy = recess ? y1 + (s.tape === 0 && pleats ? t2 : (s.tapeRoll ?? s.thickness / 2 + 0.08)) - recess - capT / 2 : y1 - spikes;
      const capR = recess ? rAt(cy) - 0.05 : spikes ? rAt(cy) - (pleats!.depthTop ?? (pleats!.depth * s.rTop) / s.rBottom) - t2 : s.rTop - 0.05;
      const capGeo = lathe([v2(0, cy - capT / 2), v2(capR, cy - capT / 2), v2(capR, cy + capT / 2), v2(0, cy + capT / 2)], far ? 24 : 120);
      const cap = s.opal
        ? opalMaterial(s.transmission * 1.6)
        : fabricMaterial({ color: s.capColor ?? "#eee4cc", transmission: s.transmission * 1.6, ...(smooth ? { smooth } : linenSet([(2 * s.rTop) / LINEN_TILE, (2 * s.rTop) / LINEN_TILE])) });
      fabrics.push(cap);
      add(capGeo, cap, false);
      // Planar UVs for the disc so the weave doesn't pinch towards the centre
      const pos = capGeo.attributes.position;
      const uv = capGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) / (s.rTop * CM)) * 0.5 + 0.5, (pos.getZ(i) / (s.rTop * CM)) * 0.5 + 0.5);
    }
    const tb = spec.topButton;
    if (!far && tb && (s.cap || s.profile)) {
      const geo = tb.shape
        ? turned(profileRuns(tb.shape.map(([r, y, c]): ProfilePoint => [r * tb.r, y * tb.h, c]), 60), 64)
        : lathe([v2(0, 0), v2(tb.r, 0), v2(tb.r, tb.h * 0.2), v2(tb.r * 0.9, tb.h * 0.6), v2(tb.r * 0.55, tb.h * 0.92), v2(0, tb.h)], 64);
      const btn = add(brushed(geo, b.brush), tb.finish === "body" ? surface : tb.finish ? fixedMat(tb.finish) : brass);
      btn.position.y = (s.profile ? Math.max(...s.profile.map((p) => p[1])) : y1 + s.thickness / 2) * CM;
    }
  }

  // an opal part turned from its own profile, as a profiled shade: one surface, its back faces the inside
  // `geo`: its mesh made elsewhere (a lantern's candle with its melted rim)
  const opalShell = (o: OpalShell, geo?: THREE.BufferGeometry) => {
    const rel = far ? undefined : o.relief;
    const shell = geo ?? (rel ? reliefShell(o.profile, rel) : o.mosaic ? mosaicShell(o.profile, far ? 16 : 120) : shaped(profileRuns(o.profile, far ? 16 : 120), round));
    const out = opalMaterial(o.transmission, false, o.rough, o.tint);
    if (o.mosaic && !rel) glazed.push(mosaicOn(out, o.mosaic, o.profile));
    const inside = opalMaterial(o.transmission, false, o.rough, o.tint);
    inside.side = THREE.BackSide;
    if (rel) for (const m of [out, inside]) reliefGlow(m, rel.night ?? 0.4);
    if (rel || (!far && o.glaze)) glazed.push(glaze(out, o.rough));
    if (o.alabaster) for (const m of [out, inside]) alabastered(m, o.alabaster.scale, o.alabaster.strength, o.alabaster.tint);
    const v = far ? undefined : o.veins;
    if (v) for (const m of [out, inside]) marbled(m, v.color, v.scale, v.width / 10, v.style, v.glow, v.specks).uMarble.value = 1;
    fabrics.push(out, inside);
    add(shell, out, false);
    add(shell, inside, false);
  };
  if (spec.opal) opalShell(spec.opal);
  if (box) {
    // the glass tiles and the grout glow from the light inside, as a shade does; the probe stands in front of them
    const mb = spec.mosaicBox!;
    const tiles = tileMaterial(mb, [mb.tiles, ...Object.values(mb.byFinish ?? {})]);
    const grout = groutMaterial(mb);
    fabrics.push(tiles, grout);
    glazed.push(tiles);
    tiles.userData.envI = 1;
    probeHide.push(add(box.tiles, tiles), add(box.grout, grout));
  }
  if (lantern) {
    const L = spec.lantern!;
    const c = L.candle;
    // the viewer's reflection probe stands inside a lantern's frame: the candle stays out of its capture, or every
    // face of the frame would mirror it from a few cm
    const n = g.children.length;
    if (c) {
      const candle: OpalShell = { profile: lantern.candle, transmission: c.transmission, rough: c.rough, tint: c.tint, alabaster: c.alabaster };
      opalShell(candle, lantern.melt(shaped(profileRuns(candle.profile, far ? 16 : 120), round)));
    }
    // a salt pile (Lantern salt) instead: glowing from the light inside it, casting no shadow (it is the source)
    if (L.salt) {
      const salt = saltMaterial(L.salt.glow.strength, L.salt.glow.fade);
      glowing.push(salt.u);
      add(saltPile(L.salt, L.floor.y, L.sides.style !== "bars"), salt.m, false);
    }
    probeHide.push(...(g.children.slice(n) as THREE.Mesh[]));
  }

  /* clear glass */
  const reflectGlass: THREE.MeshStandardMaterial[] = [];
  const lensGlass: THREE.MeshStandardMaterial[] = [];
  // ribbed glass (GlassPart rods / flutes) drawn as lenses; far copies keep the plain wall
  const gp = spec.glass;
  const lens = !far && gp && (gp.rods ?? gp.flutes);
  if (gp && lens) {
    const gy = gp.profile.map((p) => p[1] * CM);
    const fl = gp.rods ? undefined : flutedGeometry(gp, 160, round);
    const geo = gp.rods ? rodsGeometry(gp, 24) : fl!.ribs;
    // the far half first: the same geometry, so the same bounds, and the earlier mesh draws first
    for (const front of [false, true]) {
      const m = ribbedGlassMaterial({
        rods: !!gp.rods,
        front,
        glow: (gp.rods ? ROD_GLOW : GLASS_GLOW) * (lens.glow ?? 1),
        ends: ROD_ENDS * (gp.rods?.ends ?? 1),
        y0: Math.min(...gy),
        y1: Math.max(...gy),
        rodR: gp.rods && gp.rods.r * CM,
        frost: gp.frost,
      });
      fabrics.push(m);
      reflectGlass.push(m);
      lensGlass.push(m);
      add(geo, m, false);
    }
    if (fl) {
      const glass = glassMaterial(GLASS_GLOW, gp.frost);
      fabrics.push(glass);
      reflectGlass.push(glass);
      add(fl.inside, glass, false);
      add(fl.caps, glass, false);
    }
  } else if (gp) {
    const glass = glassMaterial(GLASS_GLOW, gp.frost);
    fabrics.push(glass);
    reflectGlass.push(glass);
    add(glassGeometry(gp, far ? 32 : 160, round), glass, false);
  }
  if (lantern?.glass) {
    const glass = glassMaterial(GLASS_GLOW);
    fabrics.push(glass);
    reflectGlass.push(glass);
    probeHide.push(add(lantern.glass, glass, false));
  }

  /* metal hat over an LED disc */
  const emitters: KitLamp["emitters"] = [];
  // a lantern's glowing post strips (sides glow): opal, driven as an LED
  const sg = spec.lantern && spec.lantern.sides.style !== "bars" ? spec.lantern.sides.glow : undefined;
  if (lantern?.glow && sg) {
    const strip = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0, side: THREE.DoubleSide });
    probeHide.push(add(lantern.glow, strip, false));
    emitters.push({ m: strip, gain: sg.strength });
  }
  if (hat) {
    const inside = far ? undefined : hat.inside;
    const hatZones = zoned(profileRuns(hat.profile, far ? 16 : 120), [...(hat.fixed ?? []), ...(inside ? [{ ...inside, lit: true }] : [])]);
    if (hatZones.rest.length) probeHide.push(add(brushed(shaped(hatZones.rest, round, hat.facets), hat.brush), hatWood ?? surface));
    for (const z of hatZones.zones) probeHide.push(zoneMesh(z, shaped(z.runs, round, hat.facets)));
    if (inside) emitters.push({ m: fixedMat(inside.finish, inside.rough, true), gain: INSIDE_GAIN });
    else {
      const led = new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.6, emissive: "#ffffff", emissiveIntensity: 0 });
      const disc = add(new THREE.RingGeometry(hat.led.rIn * CM, hat.led.rOut * CM, round).rotateX(Math.PI / 2), led, false);
      disc.position.y = hat.led.y * CM;
      emitters.push({ m: led, gain: 6 });
    }
    const o = hat.opal;
    if (o && "profile" in o) opalShell(o);
    else if (o) {
      const band = opalMaterial(o.transmission);
      fabrics.push(band);
      add(turned([[v2(hat.led.rOut, o.y), v2(o.r, o.y)], [v2(o.r, o.y), v2(o.r, o.y + o.h)]], round), band, false);
    }
  }

  // a posed head (KitSpec head): its meshes in their own group, placed by the pose
  const headM = spec.head && posed(spec.head) ? poseMatrix(spec.head) : null;
  if (headM) {
    const hg = new THREE.Group();
    hg.add(...g.children.slice(headFrom));
    hg.applyMatrix4(headM);
    g.add(hg);
  }
  // more heads (KitSpec heads): each a lamp of its own with no body, placed by its pose
  const subs = (spec.heads ?? []).map((h) => {
    const sub = buildLamp({ ...h, parts: [], mount: spec.mount } as KitSpec, far);
    sub.group.applyMatrix4(poseMatrix(h));
    g.add(sub.group);
    return sub;
  });
  const assembly = !!(spec.parts || spec.head || spec.heads || spec.mount);

  /* light */
  const L = spec.light;
  const lampPos = new THREE.Vector3(0, L.y * CM, 0);
  // the liner and ring tests see the head upright at its light: their frame's origin is this far under the light
  const axisPos = lampPos.clone();
  if (headM) lampPos.applyMatrix4(headM);
  const color = lampColor(L.kelvin);
  const cd = L.lumen / (4 * Math.PI);
  // below a hat, far enough from it to clear the shadow camera's near plane: the hat stops the light going upward
  // an own opal part (no shade, no hat) lets its light out as a shade does, through the bottom of `source`
  // a source shut inside an opaque glowing body (KitSpec light.closed): the ring stands just outside the body's wall,
  // at half its height at least (lower, each point burns its own hot spot into the table), so the table takes a soft
  // glow round the base and nothing leaks out from under it
  const closedY = Math.max(L.y * CM, top / 2);
  // on a wall (KitSpec mount) the ring stands at the light inside the shade, which blocks it (see the shade): the
  // openings cast the light's scallops on the wall, curved as a real lamp's, not cut level at the rim
  const exit = spec.mount === "wall" && s
    ? { y: L.y * CM, r: Math.min(s.rBottom, s.rTop) * 0.15 * CM }
    : L.closed
    ? { y: closedY, r: radiusAt(prof, closedY) + 0.4 * CM }
    : lantern
      ? // a lantern's candle: its light leaves sideways over the floor, from the candle's middle
        { y: (source.y + source.h / 2) * CM, r: (source.rBottom + 0.3) * CM }
      : hat && !s
      ? { y: (hat.led.y - 0.5) * CM, r: hat.led.rOut * 0.86 * CM }
      : { y: (source.y - 0.05) * CM, r: source.rBottom * 0.86 * CM };
  const rings: RingUniforms[] = [];
  // the exit ring's height in that frame
  const ringExit = headM ? { y: new THREE.Vector3(0, exit.y, 0).applyMatrix4(headM).y - lampPos.y + axisPos.y, r: exit.r } : exit;
  // the lamp's own finish when the product lists none (KitSpec finish): the viewer's default finish3D({}) stands for none
  const own = spec.finish ? finish3D({ slug: { current: spec.finish } }) : null;
  const ownFinish = (f: Finish3D) => (own && f.hex === "#888888" && f.metal === 0 && !f.wood ? own : f);
  // the tallest part (Beliz's finial tops the body's profile, above its opal; Karo's hat stands 4.3 cm above its shade)
  const ys = (p?: ProfilePoint[]) => p?.map((q) => q[1]) ?? [];
  const heightCm = Math.max(st?.top ?? 0, s
    ? Math.max((s.profile ? Math.max(...s.profile.map((p) => p[1])) : s.y + s.h + s.thickness) + (spec.topButton?.h || 0), ...ys(hat?.profile))
    : Math.max(...ys(b.profile), ...ys(hat?.profile), ...ys(hat?.opal && "profile" in hat.opal ? hat.opal.profile : undefined), ...ys(spec.opal?.profile), ...ys(spec.glass?.profile), ...(spec.plate ? [spec.plate.y + (spec.plate.width * spec.plate.h) / spec.plate.w] : []), ...(lantern ? [lantern.top] : []), ...(box ? [box.top] : [])));
  // an assembly's top, whatever reaches it
  const height = assembly ? new THREE.Box3().setFromObject(g).max.y : heightCm * CM;

  return {
    group: g,
    lampPos,
    color,
    cd,
    dimmer: L.dimmer,
    // far copies of metal and paint lamps take the probe capture too: under the room environment (a bright neutral
    // studio) they read milky white, chrome most of all. Far wood keeps the room's, as before; its fixed zones take the capture.
    reflect: [
      ...(far && wood
        ? [...fixed.values()].map((z) => z.m)
        : [...(grip ? [brass, bodyBrass, steel, surface, grip] : [brass, bodyBrass, steel, surface]), ...(hatWood ? [hatWood] : []), ...[...fixed.values()].map((z) => z.m), ...reflectGlass, ...glazed]),
      ...subs.flatMap((h) => h.reflect),
    ],
    clearEnv: [...lensGlass, ...subs.flatMap((h) => h.clearEnv)],
    probeHide: [...probeHide, ...subs.flatMap((h) => h.probeHide)],
    emitters: [...emitters, ...subs.flatMap((h) => h.emitters)],
    glows: !!s || !hat || subs.some((h) => h.glows),
    tint: L.color ? new THREE.Color(L.color) : undefined,
    wood: !!wood,
    footprint: Math.max(...prof.map((p) => p.x)),
    // where the viewer puts the light leaving the opening: just inside it and near the wall. Low enough that the
    // rim doesn't cut the pool into petals (the liner spreads the light, there is no sharp cut-off), far enough
    // from the neck that it isn't lit from millimetres.
    exit,
    mount: spec.mount ?? "table",
    wallZ: spec.mount === "wall" && spec.wall ? spec.wall.z * CM : undefined,
    glowTint: s && !s.opal ? new THREE.Color(s.weave?.color ?? s.color ?? "#eee4cc") : undefined,
    exits: assembly ? [{ ...exit, m: headM ?? new THREE.Matrix4() }, ...subs.flatMap((h) => h.exits!.map((e) => ({ ...e, m: h.group.matrix.clone().multiply(e.m) })))] : undefined,
    height,
    // a surface under the lamp (the table) takes the body's shadow from the whole exit ring
    receive(m) {
      rings.push(ringShadowed(m, prof, top, ringExit, !!L.closed));
    },
    ownFinish,
    setFinish(f0) {
      const f = ownFinish(f0);
      for (const h of subs) h.setFinish(f);
      box?.setFinish(f);
      // matched by value, as the finish may arrive as a copy
      for (const { mesh, by } of followers) mesh.material = by.find(([as]) => as.hex === f.hex && as.metal === f.metal)?.[1] ?? surface;
      if (!wood) {
        // antique keeps the finish's metalness here, so setLight lights it as the finish (paint: no gold shine at
        // night); the shader raises it for the reflections
        const ant = antiques.find(([, as]) => f.hex === as.hex && f.metal === as.metal)?.[0];
        const mar = !!marb && !!marbleAs && f.hex === marbleAs.hex && f.metal === marbleAs.metal;
        for (const m of grip ? [surface, grip] : [surface]) {
          m.color.set(ant ? ant.hex : f.hex);
          m.metalness = f.metal;
          m.roughness = far ? Math.max(f.rough, 0.55) : ant ? ant.rough : mar ? (marble.rough ?? f.rough) : f.rough;
        }
        if (marb) marb.uMarble.value = +mar;
        if (surf) {
          surf.uBrushOn.value = +(f.metal > 0.5 && f.rough >= 0.2);
          surf.uAntique.value = +!!ant;
          surf.uAMetal.value = ant ? ant.metal : 1;
          surf.uPatina.value = ant ? ant.patina : 0;
          surf.uSpin.value = b.spin ?? 0;
        }
        return;
      }
      // this lamp's photo stain for a calibrated wood finish (KitSpec woodTone); matched by value, as the finish may
      // arrive as a copy
      const tone = woodTones.find(([as]) => as?.early === f.wood?.early && as?.late === f.wood?.late)?.[1];
      const w = tone ?? f.wood ?? woodFromHex(f.hex);
      for (const [m, base] of woodBase) {
        m.userData.uniforms.uEarly.value.set(w.early);
        m.userData.uniforms.uLate.value.set(w.late);
        m.userData.uniforms.uRings.value = base.rings * (tone?.contrast ?? 1);
        m.roughness = w.rough;
        m.clearcoat = w.clearcoat;
        m.clearcoatRoughness = tone?.coatRough ?? base.coatRough;
      }
    },
    setShade(hex) {
      shadeColor(hex);
      for (const h of subs) h.setShade(hex);
    },
    setExposure(exposure) {
      for (const h of subs) h.setExposure(exposure);
      if (bodyLimit) bodyLimit.value = BODY_LIMIT / exposure;
      if (gripLimit) gripLimit.value = BODY_LIMIT / exposure;
      for (const z of fixed.values()) if (z.limit) z.limit.value = z.top / exposure;
    },
    setNeutral(amount) {
      neutral.value = amount;
      for (const h of subs) h.setNeutral(amount);
    },
    // intensity in the viewer's light units (0 = off), position in world space; colour defaults to the spec's
    setLight(intensity, worldPos, c = color) {
      for (const m of fabrics) {
        const u = m.userData.uniforms;
        u.uLampI.value = intensity;
        u.uLamp.value.copy(worldPos);
        u.uLampColor.value.copy(c);
      }
      // metal only takes a highlight from the LED (and its `wash` share as diffuse); paint takes all of it as diffuse
      const body = wood || surface.metalness > 0.5 ? L.body : L.body * PAINT_BODY;
      const liner = (u: LinerUniforms, k: number) => {
        u.uLampI.value = intensity * k;
        u.uBounce.value = L.bounce;
        if (u.uSpill) u.uSpill.value = L.spill;
        u.uLampColor.value.copy(c);
        u.uBase.value.copy(worldPos).sub(axisPos);
      };
      for (const u of lit) liner(u, body);
      for (const { m, u, wood } of fixed.values()) if (u) liner(u, wood || m.metalness > 0.5 ? L.body : L.body * PAINT_BODY);
      for (const u of glowing) {
        u.uGlowI.value = intensity;
        u.uGlowL.value.copy(worldPos);
        u.uGlowColor.value.copy(c);
      }
      for (const u of rings) u.uBase.value.copy(worldPos).sub(axisPos);
      if (subs.length) {
        g.updateWorldMatrix(true, true);
        for (const h of subs) h.setLight(intensity, h.group.localToWorld(h.lampPos.clone()), c);
      }
    },
  };
}
