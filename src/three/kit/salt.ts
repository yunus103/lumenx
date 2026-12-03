// Himalayan rock salt (Lantern salt): a seeded pile of faceted lumps filling a frame, glowing from the light inside it
// at night. Centimetres in the spec, metres here.
import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CM, type GlowUniforms } from "./materials";
import type { Salt } from "./specs";

// a fixed pseudo-random number in [0, 1) for a pair of integers
export function hash01(a: number, b: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// pale pink, salmon, orange, peach-white and a deeper orange lump (by day)
const PALETTE = ["#e8723a", "#e0622c", "#ec8650", "#d85a26", "#e8723a", "#f0986a", "#cf5020"];

// The pile: lumps in jittered layers from the floor `y0` up, each a convex hull of points on a rough ellipsoid, pushed
// back inside the plan (a square or a circle `w` across, `wTop` at the top) where it pokes out. Per vertex: the lump's
// colour (a whiter cleavage face here and there) and its glow share (kitSaltG: some lumps denser than others).
export function saltPile(S: Salt, y0: number, square: boolean): THREE.BufferGeometry {
  const rand = mulberry32(S.seed ?? 1);
  const size = S.size;
  const half = (y: number) => (S.w + ((S.wTop ?? S.w) - S.w) * Math.min(1, Math.max(0, (y - y0) / S.h))) / 2 - 0.12;
  const reach = (x: number, z: number) => (square ? Math.max(Math.abs(x), Math.abs(z)) : Math.hypot(x, z));
  const colors = (S.colors ?? PALETTE).map((c) => new THREE.Color(c));
  const white = new THREE.Color("#f4cdb8");
  const lumps: THREE.BufferGeometry[] = [];
  const step = size * 0.6;
  for (let y = y0 + size * 0.38; y < y0 + S.h - size * 0.2; y += step) {
    const hw = half(y);
    const pitch = size * 0.7;
    const n = Math.ceil((2 * hw) / pitch) + 1;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const cx = -hw + (i + (j % 2) * 0.5 + (rand() - 0.5) * 0.5) * pitch;
        const cz = -hw + (j + (rand() - 0.5) * 0.5) * pitch * 0.9;
        const cy = y + (rand() - 0.5) * size * 0.3;
        if (reach(cx, cz) > hw - size * 0.2) continue;
        const k = 0.75 + 0.5 * rand();
        const ax = [0.55, 0.47, 0.42].map((v) => v * size * k * (0.85 + 0.3 * rand()));
        const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), rand() * Math.PI * 2);
        const pts: THREE.Vector3[] = [];
        const count = 16 + Math.floor(rand() * 10);
        for (let p = 0; p < count; p++) {
          const u = 2 * rand() - 1;
          const a = 2 * Math.PI * rand();
          const s = Math.sqrt(1 - u * u);
          const rr = 0.9 + 0.18 * rand();
          pts.push(new THREE.Vector3(s * Math.cos(a) * ax[0] * rr, u * ax[1] * rr, s * Math.sin(a) * ax[2] * rr).applyQuaternion(q));
        }
        const geo = new ConvexGeometry(pts);
        const pos = geo.attributes.position;
        // rounded, worn lumps: each face's normal bent towards the lump's centre-out direction, so the facets read
        // softly as on the photos' tumbled salt instead of cut glass
        const nrm = geo.attributes.normal;
        const v = new THREE.Vector3();
        const f = new THREE.Vector3();
        for (let i = 0; i < nrm.count; i++) {
          v.fromBufferAttribute(pos, i).normalize();
          f.fromBufferAttribute(nrm, i).multiplyScalar(0.55).addScaledVector(v, 0.45).normalize();
          nrm.setXYZ(i, f.x, f.y, f.z);
        }
        // back inside the plan and above the floor: by the largest overflow on each side (square) or outward (circle)
        let px = 0;
        let nx = 0;
        let pz = 0;
        let nz = 0;
        let out = 0;
        let lift = 0;
        const ur = Math.hypot(cx, cz) > 1e-3 ? [cx / Math.hypot(cx, cz), cz / Math.hypot(cx, cz)] : [0, 1];
        for (let v = 0; v < pos.count; v++) {
          const x = cx + pos.getX(v);
          const yy = cy + pos.getY(v);
          const z = cz + pos.getZ(v);
          const lim = half(yy);
          lift = Math.max(lift, y0 + 0.05 - yy);
          px = Math.max(px, x - lim);
          nx = Math.max(nx, -lim - x);
          pz = Math.max(pz, z - lim);
          nz = Math.max(nz, -lim - z);
          out = Math.max(out, Math.hypot(x, z) - lim);
        }
        const dx = square ? nx - px : -ur[0] * out;
        const dz = square ? nz - pz : -ur[1] * out;
        geo.translate(cx + dx, cy + lift, cz + dz).scale(CM, CM, CM);
        const base = colors[Math.floor(rand() * colors.length)];
        const glow = 0.55 + 0.45 * rand();
        const col = new Float32Array(pos.count * 3);
        const g = new Float32Array(pos.count).fill(glow);
        for (let f = 0; f < pos.count; f += 3) {
          const c = base.clone().lerp(white, rand() < 0.2 ? 0.25 + 0.25 * rand() : 0).multiplyScalar(0.94 + 0.12 * rand());
          for (let v = f; v < f + 3; v++) col.set([c.r, c.g, c.b], v * 3);
        }
        geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
        geo.setAttribute("kitSaltG", new THREE.BufferAttribute(g, 1));
        geo.deleteAttribute("uv");
        lumps.push(geo);
      }
  }
  return mergeGeometries(lumps);
}

// Salt: a little glossy on its crystal faces, mottled inside; never lit by the viewer's point lights (they stand in
// the frame, round the pile). At night each lump glows in its own colour from the light, `strength` bright, fading
// over `fade` cm, near the light paler and further out deeper orange. Driven as a stone glow (GlowUniforms).
export function saltMaterial(strength: number, fade: number) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.3 });
  const u: GlowUniforms = {
    uGlowL: { value: new THREE.Vector3() },
    uGlowI: { value: 0 },
    uGlowColor: { value: new THREE.Color() },
    uGlowS: { value: strength },
    uGlowFade: { value: fade },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute float kitSaltG;\nvarying float vSaltG;\nvarying vec3 vSaltW, vSaltP;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvSaltG = kitSaltG;\nvSaltW = (modelMatrix * vec4(transformed, 1.)).xyz;\nvSaltP = position * 100.;"
      );
    s.fragmentShader =
      "varying float vSaltG;\nvarying vec3 vSaltW, vSaltP;\nuniform vec3 uGlowL, uGlowColor;\nuniform float uGlowI, uGlowS, uGlowFade;\n" +
      SALT_NOISE +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          // cloudy whiter flaws inside the crystal, a few mm to a cm across
          "#include <color_fragment>\nfloat kitFlaw = saltNoise(vSaltP * 1.3) * .65 + saltNoise(vSaltP * 4.1) * .35;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.98, .93, .9), smoothstep(.6, .9, kitFlaw) * .2);"
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float kitNear = exp(-distance(vSaltW, uGlowL) * 100. / uGlowFade);
          // thicker salt filters the light more: deep orange far from the light, paler near it
          vec3 kitFilt = pow(diffuseColor.rgb, vec3(mix(2.6, 1.2, kitNear)));
          totalEmissiveRadiance += uGlowColor * kitFilt * uGlowI * uGlowS * vSaltG * (kitNear + .08) * (.75 + .5 * kitFlaw) * RECIPROCAL_PI;`
        )
        .replace("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0")
        .replace("#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0");
  };
  m.customProgramCacheKey = () => "kit-salt";
  return { m, u };
}

const SALT_NOISE = /* glsl */ `
  float saltHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float saltNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3. - 2. * f);
    return mix(mix(mix(saltHash(i), saltHash(i + vec3(1, 0, 0)), f.x), mix(saltHash(i + vec3(0, 1, 0)), saltHash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(saltHash(i + vec3(0, 0, 1)), saltHash(i + vec3(1, 0, 1)), f.x), mix(saltHash(i + vec3(0, 1, 1)), saltHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
`;
