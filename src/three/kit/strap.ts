// A leather strap handle (KitSpec strap): a flat strap with rounded edges and round ends swept along a hairpin loop
// or any centreline, dome rivets on its outer face. Centimetres in the spec, metres here.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CM } from "./materials";
import type { Strap } from "./specs";

type Loop = NonNullable<Strap["loop"]>;

// A hairpin loop's centreline in its own plane (u across, y up; cm): a tail below each fixing, legs rising from the
// fixings and swelling out to the widest point, a half-ellipse crown over the top
export function loopLine(l: Loop, t: number): [number, number][] {
  const tail = l.tail ?? 1;
  const W = l.width / 2 - t / 2;
  const crown = (l.crown ?? l.width / 2) - t / 2;
  const yc = Math.max(l.top - t / 2 - crown, l.y + 0.5);
  const k = (yc - l.y) * 0.45;
  const bez = (p0: number[], p1: number[], p2: number[], p3: number[], s: number) =>
    [0, 1].map((i) => (1 - s) ** 3 * p0[i] + 3 * (1 - s) ** 2 * s * p1[i] + 3 * (1 - s) * s ** 2 * p2[i] + s ** 3 * p3[i]) as [number, number];
  const left: [number, number][] = [];
  for (let i = 0; i <= 8; i++) left.push([-l.x, l.y - tail + (tail * i) / 8]);
  for (let i = 1; i <= 48; i++) left.push(bez([-l.x, l.y], [-l.x, l.y + k], [-W, yc - k], [-W, yc], i / 48));
  const top: [number, number][] = [];
  for (let i = 1; i < 64; i++) {
    const a = Math.PI - (Math.PI * i) / 64;
    top.push([W * Math.cos(a), yc + crown * Math.sin(a)]);
  }
  const right = left.map(([u, y]) => [-u, y] as [number, number]).reverse();
  return [...left, ...top, ...right];
}

// evenly spaced points along a polyline
function resample(pts: THREE.Vector3[], n: number) {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > 1e-9) curve.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return curve.getSpacedPoints(n);
}

export interface StrapParts {
  leather: THREE.BufferGeometry;
  rivets: THREE.BufferGeometry | null;
  top: number;
}

export function strapParts(S: Strap, far: boolean): StrapParts {
  const n = far ? 48 : 260;
  let line: THREE.Vector3[];
  let across: THREE.Vector3;
  let fixings: THREE.Vector3[];
  if (S.loop) {
    const a = (S.loop.angle * Math.PI) / 180;
    const u = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
    across = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
    line = resample(loopLine(S.loop, S.t).map(([x, y]) => u.clone().multiplyScalar(x).setY(y)), n);
    fixings = [-1, 1].map((sx) => u.clone().multiplyScalar(sx * S.loop!.x).setY(S.loop!.y));
  } else {
    line = new THREE.CatmullRomCurve3(S.path!.map((p) => new THREE.Vector3(...p))).getSpacedPoints(n);
    across = new THREE.Vector3(...(S.across ?? [0, 0, 1])).normalize();
    fixings = (S.rivets?.at ?? []).map((p) => new THREE.Vector3(...p));
  }
  const L = line.reduce((s, p, i) => (i ? s + p.distanceTo(line[i - 1]) : 0), 0);
  // the section: a w × t rounded rectangle, (across, out) offsets with their normals; `edge` 1 on the side edges
  const hw = S.w / 2;
  const ht = S.t / 2;
  const rc = Math.min(ht * 0.9, hw / 2);
  const cs = far ? 2 : 5;
  const sec: { a: number; o: number; na: number; no: number }[] = [];
  const corners: [number, number, number][] = [
    [1, 1, 0],
    [-1, 1, Math.PI / 2],
    [-1, -1, Math.PI],
    [1, -1, (3 * Math.PI) / 2],
  ];
  for (const [sa, so, a0] of corners)
    for (let k = 0; k <= cs; k++) {
      const a = a0 + ((Math.PI / 2) * k) / cs;
      sec.push({ a: sa * (hw - rc) + rc * Math.cos(a), o: so * (ht - rc) + rc * Math.sin(a), na: Math.cos(a), no: Math.sin(a) });
    }
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const uvw: number[] = [];
  const idx: number[] = [];
  let s = 0;
  const frames: { N: THREE.Vector3; W: THREE.Vector3; P: THREE.Vector3 }[] = [];
  line.forEach((P, i) => {
    if (i) s += P.distanceTo(line[i - 1]);
    const T = (i === 0 ? line[1].clone().sub(P) : i === line.length - 1 ? P.clone().sub(line[i - 1]) : line[i + 1].clone().sub(line[i - 1])).normalize();
    const W = across.clone().addScaledVector(T, -across.dot(T)).normalize();
    const N = new THREE.Vector3().crossVectors(W, T);
    frames.push({ N, W, P });
    // round ends: the width shrinks over the last half width at each end, the edge normal turning towards the tip
    const dEnd = Math.min(s, L - s);
    const sinE = Math.max(0, (hw - dEnd) / hw);
    const cosE = Math.sqrt(Math.max(0, 1 - sinE * sinE));
    const tip = s < L / 2 ? -1 : 1;
    for (const q of sec) {
      const a = q.a * cosE;
      const p = P.clone().addScaledVector(W, a).addScaledVector(N, q.o);
      const nrm = W.clone().multiplyScalar(q.na * cosE).addScaledVector(T, q.na * sinE * tip * Math.sign(q.a || 1)).addScaledVector(N, q.no).normalize();
      pos.push(p.x * CM, p.y * CM, p.z * CM);
      nor.push(nrm.x, nrm.y, nrm.z);
      // the cut edges take the dye darker; the faces' own colour from the material
      const e = 1 - 0.45 * Math.min(1, Math.abs(q.na) * 1.4);
      col.push(e, e, e);
      uvw.push(s, a, hw * cosE);
    }
  });
  const m = sec.length;
  for (let i = 0; i + 1 < line.length; i++)
    for (let k = 0; k < m; k++) {
      const k2 = (k + 1) % m;
      const a = i * m + k;
      const b = i * m + k2;
      const c = (i + 1) * m + k;
      const d = (i + 1) * m + k2;
      idx.push(a, c, b, b, c, d);
    }
  const leather = new THREE.BufferGeometry();
  leather.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  leather.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  leather.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  leather.setAttribute("kitStrap", new THREE.Float32BufferAttribute(uvw, 3));
  leather.setIndex(idx);
  fixWinding(leather);

  // dome rivets on the strap's outer face (away from the lamp's axis) at the fixings
  let rivets: THREE.BufferGeometry | null = null;
  if (S.rivets && fixings.length) {
    const { r, h } = S.rivets;
    const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h * 0.18)];
    for (let k = 1; k <= 12; k++) {
      const a = ((Math.PI / 2) * k) / 12;
      prof.push(new THREE.Vector2(r * Math.cos(a), h * 0.18 + h * 0.82 * Math.sin(a)));
    }
    const dome = new THREE.LatheGeometry(prof, far ? 12 : 40);
    rivets = mergeGeometries(
      fixings.map((F) => {
        const f = frames.reduce((best, fr) => (fr.P.distanceTo(F) < best.P.distanceTo(F) ? fr : best));
        const out = f.N.clone().multiplyScalar(Math.sign(f.N.dot(new THREE.Vector3(F.x, 0, F.z))) || 1);
        const g = dome.clone().scale(CM, CM, CM);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out));
        const at = f.P.clone().addScaledVector(out, ht - 0.02).multiplyScalar(CM);
        return g.translate(at.x, at.y, at.z);
      })
    );
  }
  return { leather, rivets, top: Math.max(...line.map((p) => p.y)) + ht };
}

// each triangle wound to face its vertices' normals
function fixWinding(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  const nn = g.attributes.normal;
  const ix = g.index!.array as Uint16Array | Uint32Array;
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const C = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    A.fromBufferAttribute(p, ix[i]);
    B.fromBufferAttribute(p, ix[i + 1]);
    C.fromBufferAttribute(p, ix[i + 2]);
    const f = B.sub(A).cross(C.sub(A));
    const s = nn.getX(ix[i]) * f.x + nn.getY(ix[i]) * f.y + nn.getZ(ix[i]) * f.z;
    if (s < 0) {
      const t = ix[i + 1];
      ix[i + 1] = ix[i + 2];
      ix[i + 2] = t;
    }
  }
}

// Leather: the strap's colour, darker on the cut edges (vertex colour), a fine pebbled grain in the relief and a
// little gloss; `stitch` (opt-in) a dashed thread line `inset` cm in from each edge on both faces.
export function leatherMaterial(color: string, stitch?: Strap["stitch"]) {
  const m = new THREE.MeshPhysicalMaterial({ color, vertexColors: true, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const u = { uStitch: { value: new THREE.Vector4(stitch?.inset ?? 0, 0.42, 0.035, 0) }, uStitchC: { value: new THREE.Color(stitch?.color ?? "#000000") } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute vec3 kitStrap;\nvarying vec3 vStrap, vLeatherP;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvStrap = kitStrap;\nvLeatherP = position * 100.;");
    s.fragmentShader =
      (stitch ? "#define KIT_STITCH\n" : "") +
      "varying vec3 vStrap, vLeatherP;\nuniform vec4 uStitch;\nuniform vec3 uStitchC;\n" +
      LEATHER_NOISE +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          // pebbled grain (cells ~.4 mm, fading out once finer than a pixel) and broad tone patches
          float lfw = length(fwidth(vLeatherP));
          float lg = mix(lNoise(vLeatherP * 24.), .5, smoothstep(.02, .06, lfw));
          float lp = lNoise(vLeatherP * .8 + 3.);
          diffuseColor.rgb *= (.93 + .1 * lp) * (.97 + .06 * lg);
          float leatherH = (lg - .5) * .00006;
          float leatherR = (lg - .5) * .12;
          #ifdef KIT_STITCH
          {
            float edge = vStrap.z - abs(vStrap.y);
            float sw = max(fwidth(edge), 1e-4);
            float line = 1. - smoothstep(uStitch.z - sw, uStitch.z + sw, abs(edge - uStitch.x));
            float dash = smoothstep(.15, .25, fract(vStrap.x / uStitch.y)) * (1. - smoothstep(.75, .85, fract(vStrap.x / uStitch.y)));
            diffuseColor.rgb = mix(diffuseColor.rgb, uStitchC, line * dash);
            leatherH += line * dash * .00012 - line * .00006;
          }
          #endif`
        )
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + leatherR, 0., 1.);")
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `#include <normal_fragment_maps>
          {
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
            vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
            float det = dot(sx, R1);
            normal = normalize(abs(det) * normal - sign(det) * (dFdx(leatherH) * R1 + dFdy(leatherH) * R2));
          }`
        );
  };
  m.customProgramCacheKey = () => "kit-leather" + (stitch ? "-stitch" : "");
  return m;
}

const LEATHER_NOISE = /* glsl */ `
  float lHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float lNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3. - 2. * f);
    return mix(mix(mix(lHash(i), lHash(i + vec3(1, 0, 0)), f.x), mix(lHash(i + vec3(0, 1, 0)), lHash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(lHash(i + vec3(0, 0, 1)), lHash(i + vec3(1, 0, 1)), f.x), mix(lHash(i + vec3(0, 1, 1)), lHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
`;
