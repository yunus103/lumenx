// Kit materials: turned wood, backlit fabric, and the two shader patches that light the lamp's parts from its
// lit liner and shade the table from its whole exit ring. Shader text is the demo's, unchanged.
import * as THREE from "three";
import { ASSETS, coarse } from "../env";
import type { Decal, DecalArt, Mosaic, Print, ProfilePoint, Relief } from "./specs";

export const CM = 0.01;

/* ---------- textures ---------- */

// Loaded once before any lamp is built (a lamp built before its maps arrive renders without them); each use
// is a clone with its own repeat, sharing the uploaded image.
const LINEN = ["linen-diff", "linen-nor-gl", "linen-rough"] as const;
const base: Partial<Record<(typeof LINEN)[number], THREE.Texture>> = {};
let kitLoad: Promise<void[]> | null = null;
export function loadKitTextures() {
  const loader = new THREE.TextureLoader();
  return (kitLoad ||= Promise.all(
    LINEN.map((f, i) =>
      loader.loadAsync(`${ASSETS}/tex/${f}.webp`).then((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        if (i === 0) t.colorSpace = THREE.SRGBColorSpace;
        base[f] = t;
      })
    )
  ).catch((err) => {
    kitLoad = null;
    throw err;
  }));
}

// one linen tile covers this many centimetres (threads ~0.6 mm apart); mean light blocking of the tile, as
// printed by the demo's tools/make-linen.py
export const LINEN_TILE = 8.7;
const LINEN_DENSITY = 0.528;
// the linen diffuse map's mean (linear): a smooth fabric's colour is scaled by it to read as bright as the linen
export const LINEN_MEAN = 0.778;

export interface LinenSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

export function linenSet(repeat: [number, number]): LinenSet {
  const [map, normalMap, roughnessMap] = LINEN.map((f) => {
    const t = base[f]!.clone();
    t.repeat.set(...repeat);
    return t;
  });
  return { map, normalMap, roughnessMap };
}

// A flat herringbone (gimp) braid's tile (ShadeSpec cord style "gimp"): u along the braid, four strand pitches; v
// across it. Two rows of slanted oval strands meet at the middle in chevrons; the grooves between them are darker.
// `scroll` (style "scroll"): a looped scroll gimp's tile instead, two rows of six round loops each, a strand rolling
// along each row (a prolate trochoid) crossing over itself, the lower row half a loop on from the upper; the gaps
// between the loops near black, as on Lilia's photo. `pitch` (ShadeSpec cord pitch, in band widths): the loops that far
// apart, wider loops for a larger pitch; `open`: the gaps cut out (alpha) and the strands kept light.
const gimpBase: Record<string, { map: THREE.DataTexture; normalMap: THREE.DataTexture }> = {};
const W_GIMP = 256;
const H_GIMP = 128;
// a pitched scroll's widest sideways swing (band widths): wider, the loops grow past the band's edges
const SCROLL_SWING = 0.32;

function gimpHeight() {
  const ht = new Float32Array(W_GIMP * H_GIMP);
  for (let y = 0; y < H_GIMP; y++)
    for (let x = 0; x < W_GIMP; x++) {
      const v = (y + 0.5) / H_GIMP;
      const w = v < 0.5 ? v * 2 : (v - 0.5) * 2;
      const f = (((x + 0.5) / W_GIMP) * 4 + (v < 0.5 ? 1 - w : w) * 1.3) % 1;
      ht[y * W_GIMP + x] = Math.pow(Math.sin(Math.PI * f), 0.7) * Math.pow(Math.sin(Math.PI * w), 0.4);
    }
  return ht;
}

function scrollHeight(W: number, p?: number) {
  // in band widths: the tile is 1.3 long (as the band's uv: a tile per 1.3 widths) and 1 across; with `p` six loops
  // of that pitch long, the loops' sideways swing growing with it (still crossing over themselves)
  const ht = new Float32Array(W * H_GIMP);
  const [len, pitch, b, a, rs] = p === undefined ? [1.3, 1.3 / 6, 0.1, 0.15, 0.06] : [6 * p, p, Math.min(0.4 * p, SCROLL_SWING), 0.18, 0.09];
  const [sx, sy] = [W / len, H_GIMP];
  // a pitched scroll curls its loops at the band's edges, the long sweeps meeting in the middle (Dulcet's braid)
  const out = p === undefined ? 1 : -1;
  for (const [yc, flip, shift] of [[0.28, out, 0], [0.72, -out, 0.5]]) {
    const steps = 6 * 128;
    for (let k = 0; k <= steps; k++) {
      const t = (k / 128 - 1) * 2 * Math.PI;
      const cx = pitch * (t / (2 * Math.PI) + shift) - b * Math.sin(t);
      const cy = yc + flip * a * Math.cos(t);
      // stamp the strand's round section: its height falls off with the distance from the curve
      for (let y = Math.floor((cy - rs) * sy); y <= Math.ceil((cy + rs) * sy); y++) {
        if (y < 0 || y >= H_GIMP) continue;
        for (let x = Math.floor((cx - rs) * sx); x <= Math.ceil((cx + rs) * sx); x++) {
          const d = Math.hypot((x + 0.5) / sx - cx, (y + 0.5) / sy - cy) / rs;
          if (d >= 1) continue;
          const i = y * W + (((x % W) + W) % W);
          // where a loop crosses itself the rising pass lies over the falling one
          ht[i] = Math.max(ht[i], Math.sqrt(1 - d * d) * (0.82 + 0.18 * Math.sin(t)));
        }
      }
    }
  }
  return ht;
}

export function gimpSet(repeat: number, style: "gimp" | "scroll" = "gimp", pitch?: number, open = false) {
  const key = `${style}:${pitch ?? ""}:${open}`;
  if (!gimpBase[key]) {
    // the same texel density along the band as the default tile
    const [W, H] = [pitch === undefined ? W_GIMP : Math.round((6 * pitch * W_GIMP) / 1.3), H_GIMP];
    const ht = style === "scroll" ? scrollHeight(W, pitch) : gimpHeight();
    const col = new Uint8Array(W * H * 4);
    const nor = new Uint8Array(W * H * 4);
    const at = (x: number, y: number) => ht[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const h = at(x, y);
        const c = Math.round(255 * (open ? 0.75 + 0.25 * h : style === "scroll" ? 0.12 + 0.88 * h : 0.5 + 0.5 * h));
        // a soft edge, so the mip levels keep the strands' coverage
        col.set([c, c, c, open ? Math.round(255 * Math.min(1, h / 0.3)) : 255], i);
        // the scroll's round strands in stronger relief
        const dx = (at(x + 1, y) - at(x - 1, y)) * (style === "scroll" ? 4 : 2.5);
        const dy = (at(x, y + 1) - at(x, y - 1)) * (style === "scroll" ? 4 : 2.5);
        const l = Math.hypot(dx, dy, 1);
        nor.set([Math.round(127.5 * (1 - dx / l)), Math.round(127.5 * (1 - dy / l)), Math.round(127.5 * (1 + 1 / l)), 255], i);
      }
    const tex = (d: Uint8Array<ArrayBuffer>, srgb: boolean) => {
      const t = new THREE.DataTexture(d, W, H);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    gimpBase[key] = { map: tex(col, true), normalMap: tex(nor, false) };
  }
  const set = gimpBase[key];
  const [map, normalMap] = [set.map, set.normalMap].map((b) => {
    const t = b.clone();
    t.repeat.set(repeat, 1);
    t.needsUpdate = true;
    return t;
  });
  return { map, normalMap };
}

/* ---------- uniform holders ---------- */

type U<T> = { value: T };

export interface WoodUniforms {
  uEarly: U<THREE.Color>;
  uLate: U<THREE.Color>;
  uRings: U<number>;
  [k: string]: U<unknown>;
}

export interface FabricUniforms {
  uLamp: U<THREE.Vector3>;
  uLampI: U<number>;
  uLampColor: U<THREE.Color>;
  [k: string]: U<unknown>;
}

export interface LinerUniforms {
  uBase: U<THREE.Vector3>;
  uLampColor: U<THREE.Color>;
  uLampI: U<number>;
  uBounce: U<number>;
  [k: string]: U<unknown>;
}

export interface RingUniforms {
  uBase: U<THREE.Vector3>;
  [k: string]: U<unknown>;
}

/* ---------- shader snippets ---------- */

const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n3(p); p *= 2.03; a *= .5; } return s; }
`;

// The lamp's own parts take no light from the viewer's point and spot lights: those sit centimetres away inside
// the shade, where inverse square blows up and cuts hard terminators. Bodies are lit by the liner instead
// (linerLit), the fabric by its own transmitted glow. Daylight (directional, environment) still applies.
const NO_LOCAL = THREE.ShaderChunk.lights_fragment_begin
  .replace("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0")
  .replace("#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0");
const skipLocal = (s: THREE.WebGLProgramParametersWithUniforms) => {
  s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", NO_LOCAL);
};

// The real source under the shade is the whole lit liner. It is sampled as patches on its lower part; each one is
// seen through the bottom opening and around the body (the neck hides the far side, tested against the turned
// profile), so the light wraps softly over the shoulders. Light bounced off the lit table fills the lower half.
const ROWS = coarse ? 2 : 3;
const COLS = coarse ? 6 : 8;
const LINER = /* glsl */ `
  uniform vec3 uBase, uLampColor;
  uniform float uLampI, uBounce, uProf[17];
  uniform vec4 uShade; // bottom radius, top radius, bottom y, height (m, lamp-local)
  uniform float uTop;
  uniform ivec2 uGrid; // patch rows, columns
  varying vec3 vLinerW;
  // radius of the turned body at height y (0 above it)
  float bodyR(float y) { float f = clamp(y / uTop, 0., 1.) * 16.; int i = int(min(f, 15.)); return y > uTop ? 0. : mix(uProf[i], uProf[i + 1], f - float(i)); }
#ifdef KIT_WASH
  uniform vec4 uWash; // LED disc height, inner and outer radius, stem radius (m, lamp-local)
  uniform float uWashMetal, uWashGain;
  uniform int uWashN;
  // integral over the angle of max(u cos a + v, 0) / (A - B cos a)^2, from 0 to acos(c)
  float washF(float c, float u, float v, float A, float B, float AmB, float ApB) {
    float AB2 = AmB * ApB;
    float I0 = 2. * inversesqrt(AB2) * atan(sqrt(ApB * max(1. - c, 0.)), sqrt(AmB * max(1. + c, 0.)));
    float J = (B * sqrt(max(1. - c * c, 0.)) / (A - B * c) + A * I0) / AB2;
    return u * (A * J - I0) / max(B, 1e-9) + v * J;
  }
  // Irradiance from the LED disc, a Lambertian ring facing down, in the patches' units. Close under the disc the
  // patches can't resolve it (and their distance floor caps it), so it is integrated exactly around the axis: on a
  // turned surface the normal lies in the plane through the axis. The surface's own tangent plane and the stem (a
  // cylinder through the whole height) hide the rest. Rings are smoothstep-spaced to resolve both edges of the disc.
  float ledWash(vec3 P, vec3 n) {
    float p = max(length(P.xz), 1e-5), H = uWash.x - P.y;
    if (H <= 0.) return 0.;
    float nr = dot(n.xz, P.xz) / p, rs = uWash.w, E = 0.;
    for (int k = 0; k < uWashN; k++) {
      float t = (float(k) + .5) / float(uWashN);
      float rho = uWash.y + (uWash.z - uWash.y) * t * t * (3. - 2. * t);
      float dRho = 6. * t * (1. - t) * (uWash.z - uWash.y) / float(uWashN);
      float u = nr * rho, v = n.y * H - nr * p;
      u = abs(u) < 1e-7 ? 1e-7 : u;
      float A = rho * rho + p * p + H * H, B = 2. * rho * p;
      float AmB = (rho - p) * (rho - p) + H * H, ApB = (rho + p) * (rho + p) + H * H;
      // cosines bounding the lit angles: the tangent plane, and the tangents from the point to the stem
      float ct = clamp(-v / u, -1., 1.);
      float cb = clamp((rs * rs - sqrt(max((p * p - rs * rs) * (rho * rho - rs * rs), 0.))) / (p * rho), -1., 1.);
      float cLo = u > 0. ? 1. : ct, cHi = u > 0. ? max(ct, cb) : cb;
      E += float(cHi < cLo) * 2. * (washF(cHi, u, v, A, B, AmB, ApB) - washF(cLo, u, v, A, B, AmB, ApB)) * rho * dRho;
    }
    return E * H * float(uGrid.x * uGrid.y) / (3.14159265 * (uWash.z * uWash.z - uWash.y * uWash.y));
  }
#endif
`;
// Diffuse is summed exactly over the patches; the specular highlight uses one light from their weighted mean
// direction (an area source gives one broad highlight anyway), which keeps the shader small: one BRDF evaluation
// instead of one per patch.
const LINER_LIGHT = /* glsl */ `
  {
    vec3 P = vLinerW - uBase;
    vec3 nW = inverseTransformDirection(geometryNormal, viewMatrix);
    float rB = uShade.x, y0 = uShade.z, slope = (uShade.x - uShade.y) / uShade.w, span = uShade.w * .6;
    float irr = 0.; vec3 dir = vec3(0.);
    // uniform loop bounds: the compiler keeps the loop instead of unrolling it 24 times (seconds of compile on
    // Windows, where ANGLE translates to D3D)
    for (int j = 0; j < uGrid.x; j++) {
      float y = y0 + span * (float(j) + .5) / float(uGrid.x);
      float r = rB - slope * (y - y0) - .002;
      for (int i = 0; i < uGrid.y; i++) {
        float a = (float(i) + .5 * float(j)) * 6.2831853 / float(uGrid.y);
        vec3 S = vec3(cos(a) * r, y, sin(a) * r);
        vec3 nS = normalize(vec3(-cos(a), -slope, -sin(a)));
        vec3 d = S - P; float d2 = dot(d, d); vec3 L = d * inversesqrt(d2);
        float w = max(dot(-L, nS), 0.) * max(dot(nW, L), 0.);
        // branch-free on purpose: loops with branches take seconds to compile on Windows (ANGLE/D3D)
        vec2 q = P.xz + d.xz * max(y0 - P.y, 0.) / max(d.y, 1e-4);
        w *= 1. - smoothstep(rB - .004, rB + .001, length(q));
        vec3 X1 = P + d * .2, X2 = P + d * .4, X3 = P + d * .6;
        float gap = min(min(length(X1.xz) - bodyR(X1.y), length(X2.xz) - bodyR(X2.y)), length(X3.xz) - bodyR(X3.y));
        w *= smoothstep(-.001, .004, gap) / max(d2, 6e-3);
        irr += w; dir += L * w;
      }
    }
    if (irr > 0.) {
      directLight.direction = normalize((viewMatrix * vec4(dir, 0.)).xyz);
      float nl = max(dot(geometryNormal, directLight.direction), .05);
      directLight.color = uLampColor * (uLampI * irr / nl);
      vec3 keep = reflectedLight.directDiffuse;
      RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
#ifdef KIT_WASH
      reflectedLight.directDiffuse = keep;
#else
      reflectedLight.directDiffuse = keep + uLampColor * uLampI * irr * BRDF_Lambert(material.diffuseColor);
#endif
    }
#ifdef KIT_WASH
    reflectedLight.directDiffuse += uLampColor * uLampI * uWashGain * ledWash(P, nW) * BRDF_Lambert(material.diffuseColor + diffuseColor.rgb * metalnessFactor * uWashMetal);
#endif
    // close to the table a downward face only sees the table in the body's own shadow
    float under = max(-nW.y, 0.), seen = mix(1., smoothstep(0., .06, P.y), under);
    // the table is wood: what it bounces back is the lamp's colour filtered by its orange-brown
    reflectedLight.indirectDiffuse += uLampColor * vec3(1., .58, .32) * uLampI * uBounce * (.2 + .8 * under + .25 * (1. - abs(nW.y))) * seen * BRDF_Lambert(material.diffuseColor);
#ifdef KIT_SPILL
    // an opaque base under a glowing dome (KitSpec light.spill): the patches can't reach its outward wall, but the
    // dome's lower edge and the room it lights do. Mostly desaturated (the night photos are white-balanced to the
    // lamp), facing up most, strongest in the first couple of cm under the dome's foot.
    vec3 spillC = mix(vec3(dot(uLampColor, vec3(.2126, .7152, .0722))), uLampColor, .35);
    float below = max(uShade.z - P.y, 0.);
    reflectedLight.indirectDiffuse += spillC * uLampI * uSpill * (.3 + .7 * exp(-below / .02)) * (.6 + .4 * nW.y) * BRDF_Lambert(material.diffuseColor);
#endif
  }
`;

// A frame lantern's candle (KitSpec lantern) lights the frame round it: the patches cover the candle's whole wall and
// face out, with no opening to pass; the turned-body test (the lantern's base as a disc) still shades the table side.
const CANDLE_LIGHT = LINER_LIGHT.replace("slope = (uShade.x - uShade.y) / uShade.w, span = uShade.w * .6;", "slope = 0., span = uShade.w;")
  .replace("float r = rB - slope * (y - y0) - .002;", "float r = rB + .002;")
  .replace("vec3 nS = normalize(vec3(-cos(a), -slope, -sin(a)));", "vec3 nS = vec3(cos(a), 0., sin(a));")
  .replace("w *= 1. - smoothstep(rB - .004, rB + .001, length(q));", "");

/* ---------- profile helpers ---------- */

export function radiusAt(pts: THREE.Vector2[], y: number) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return 0;
}

const profUniform = (prof: THREE.Vector2[], top: number) => Array.from({ length: 17 }, (_, i) => radiusAt(prof, (top * i) / 16) + 0.0004);

export interface ShadeSpec {
  y: number;
  h: number;
  rBottom: number;
  rTop: number;
  thickness: number;
  tape: number;
  cap?: boolean;
  // the cap's fabric colour (the wall's linen colour when left out), e.g. a white disc on a woven shade (Kamelya)
  capColor?: string;
  // Opt-in: a coarse open basket weave on the wall instead of linen (Kamelya, Lila): flat ribbons `color` on a square
  // grid `pitch` cm apart, open square holes `open` (0-1) of the pitch wide between them. By day the holes show the
  // shaded liner, darker; at night each hole glows near white and the ribbons warm, darker where they cross. The
  // shade's `transmission` still sets the mean glow. The tape and cap stay linen.
  // Opt-in `irregular`: a hand-made weave of uneven paper or raffia ribbons (Lila) instead of the perfect grid, each
  // 0-1: `jitter` each ribbon's own width and place (spacing), `wave` how much each meanders and swells along its
  // length, `fray` ragged edges and stronger fibre streaks along it.
  // Opt-in `night`: the glow's own weave, for thin paper ribbons whose translucent edges glow with the holes (Lila):
  // `open` the hole's share of the pitch in the glow (the day's `open` when left out), `ribbon` the light a ribbon lets
  // through against a hole (0.6 when left out). The mean glow stays the shade's `transmission`.
  weave?: { pitch: number; open: number; color: string; irregular?: { jitter?: number; wave?: number; fray?: number }; night?: WeaveNight };
  // Opt-in: smooth white opal (milky acrylic) instead of linen: no weave, no tape, glossy; the same glow
  opal?: boolean;
  // Opt-in, with `opal`: the wall turned from this profile (r, y in cm; a bell closed at the top) instead of the cone,
  // its inside seen through the opening. y, h, rBottom and rTop still describe the inside the light fills and the
  // opening it leaves by; `cap` and `tape` are unused, `topButton` sits on the profile's top.
  profile?: ProfilePoint[];
  // Opt-in, with `opal`: alabaster instead of plain opal (Carina): soft clouds `scale` cm across, faint grey-beige by
  // day, and at night denser, paler patches and darker streaks in the glow; `strength` (0-1) scales both. Opt-in
  // `tint`: in sparse upright streaks the dense patches glow this colour instead of paler (rust clouds: Sera), faint
  // by day.
  alabaster?: { scale: number; strength: number; tint?: string };
  // Opt-in, with `opal`: figurative painted decoration on the outer wall (see Decal in specs)
  decal?: Decal;
  // Opt-in, with `opal` and `profile`: glazed porcelain, glossy and reflecting the lit scene as a Relief shell does,
  // without the relief
  glaze?: boolean;
  // Opt-in, with `opal` and `profile`: moulded bumps or flutes on the wall (Nehir), see Relief in specs
  relief?: Relief;
  // Opt-in, with `opal` and `profile`: a glass mosaic on the outer wall, see Mosaic in specs
  mosaic?: Mosaic;
  // Opt-in: an accordion-pleated wall (Siena, Alderamin, Avena): `count` sharp vertical pleats, the ridges on the cone
  // (or the `profile`, which then needs no `opal`) and the valleys `depth` cm further in at the bottom rim, the depth
  // shrinking with the radius up the wall (`depthTop` sets the top rim's instead, linear between). Flat faces with
  // sharp folds, inside and out; at night each face glows by how squarely it faces the eye, so the pleats show as
  // light and dark bands. `jitter` (0-1) makes the pleats uneven in width and depth (soft gathered fabric, Siena).
  // `tape: 0` leaves both rims bare (a paper pleat's free zigzag edge).
  // `shadow` (0-1): by day each face darkens towards its valley, to that share at the valley (the folds shading each
  // other), for pleats that read strongly light/dark in the photos (paper accordions); the night glow is unchanged.
  // `ribs`: a dark line along every ridge (`at: "valleys"`: every valley), a wire rib inside the fabric (Bagonvil's
  // lantern): `width` cm wide, `day` (0-1) how much it darkens the fabric by day, `night` (0-1) how much of the glow
  // it blocks (dark lines against the lit fabric)
  // `rim`: paper pleats whose valleys stop short of the rims (cm, in height): `bottom` cuts V notches up into the
  // bottom rim between the ridges' points, `top` lowers the valleys under the top rim so the ridges stand up past it
  // as spikes (Alderamin, Avena, Ladin, Arven, Avior); straight cuts across each face, the ridges keep the full height
  // `style: "knife"`: knife pleats instead of the accordion, `count` wide flat panels each tucked under the next, a
  // sawtooth: each panel rises from `depth` cm inside at one fold to the outline at the next, where a narrow step
  // (`fold`, its share of the pleat's width round the axis, 0.04 when left out) turns back in (Dulcet)
  pleats?: {
    count: number;
    depth: number;
    depthTop?: number;
    jitter?: number;
    shadow?: number;
    ribs?: { width: number; day: number; night: number; at?: "ridges" | "valleys" };
    rim?: { bottom?: number; top?: number };
    style?: "knife";
    fold?: number;
  };
  // Opt-in: the wall's (and liner's) fabric colour by day, a hex (Defne's linen #eee4cc when left out)
  color?: string;
  // Opt-in: the inside's own colour (a dark drum lined in white or gold: Linden)
  linerColor?: string;
  // Opt-in: the selected Sanity shade option's colour (finishes.ts SHADES) replaces `color`, for lamps sold with a
  // choice of shades (Alderamin's krem/kirmizi); with none selected `color` stays. A map (shade slug -> hex) sets this
  // lamp's own fabric colour for those options, where its photos differ from the SHADES calibration (Alpha)
  optionColor?: boolean | Partial<Record<string, string>>;
  // Opt-in: the binding tape's colour (#e6d6b6 when left out) and `tapeRoll`, the half-thickness (cm) of the tape's
  // U round the rim: larger, it stands proud of the wall as a rolled piping (Siena)
  tapeColor?: string;
  tapeRoll?: number;
  // Opt-in: a thin metal band round the top rim, outside the tape, `h` cm tall and `t` cm thick, in the body's finish
  // or a fixed `finish` slug (Ülger's rim follows the body)
  // `lip` (cm): the band's top turned flat inward over the rim, that wide; `recess` (cm): the `cap` sunk that far below
  // the band's top edge (Ülger's white disc inside its band)
  ring?: { h: number; t: number; finish?: string; lip?: number; recess?: number };
  // Opt-in: a scalloped bottom hem, `scallops` arcs round the rim hanging `drop` cm below `y` at their middles (the
  // points between them at `y`), cone shades, plain or pleated (Levan, Dalia)
  // `round` (0-1): the points between the arcs rounded off instead of sharp cusps (Levan ~0.3)
  // `up`: the arcs rise `drop` cm above `y` between the points instead, the points lowest (a fabric edge drawn up
  // between a lantern's ribs: Bagonvil); also on a pleated `profile`, where the points fall on the ridges when
  // `scallops` = `count`
  hem?: { scallops: number; drop: number; round?: number; up?: boolean };
  // Opt-in: a braided cord of three twisted strands, `r` cm thick overall, along the bottom edge (the hem's curve when
  // there is one) and with `top` round the top rim too; replaces the tape on those rims (Levan)
  // `style: "gimp"`: a flat herringbone braid instead, a band `width` cm wide lying on the wall over the edge, `r` cm
  // thick at its middle (Levan, Lilia). `style: "binding"`: a plump smooth band folded over the edge, `width` cm
  // showing on each face, the fold `r` cm thick (Dalia's velvet). `bottom: false` leaves the bottom rim to the tape
  // (a cord on the top rim only: Bagonvil). `fabric: "velvet"`: the cord dyed through, its sheen in its own colour
  // (the default linen's near-white sheen turns dark cords grey or mauve by day). `style: "scroll"`: a looped scroll
  // gimp, the gimp's band drawn as two rows of chunky round loops rolling along it (Lilia). `glow`: the cord's night
  // transmission as a share of the wall's (0.3 when left out); a thick velvet cord near the light lets little through
  // (Zelal 0.03: its scroll gimp glowed as a flat bright red band)
  // Scroll only: `pitch` (cm) the loop spacing along the band (0.22 × `width` when left out), the loops' shape
  // redrawn for it; `open`: the gaps between the loops cut out, showing the wall behind (an open-work braid, Dulcet)
  cord?: { r: number; color: string; top?: boolean; bottom?: boolean; style?: "gimp" | "scroll" | "binding"; width?: number; fabric?: "velvet"; glow?: number; pitch?: number; open?: boolean };
  // Opt-in: `"smooth"` fine fabric with no visible weave (chiffon, satin: Siena, Ülger, Levan) on the wall, liner,
  // tape and cap, a little silkier than linen; the colours keep the linen's mean brightness
  fabric?: "smooth";
  // Opt-in, on a fabric `profile` (no `opal`): the tape (`tape`, `tapeColor`, `tapeRoll`), `ring` and `cord` on the
  // profile's first and last points, as on a cone's rims (a bowed pleated drum: Siena). Profile the open wall from its
  // bottom rim up to its top rim; `hem` stays cone-only
  profileTapes?: boolean;
  // Opt-in: light that gets through the wall and liner undyed (thin spots, between the fibres), added to the dyed glow.
  // It comes the direct way (inverse square, cosine), not evened out by the bounces inside, and mostly straight on, so
  // it peaks where the wall is nearest the light and where the light stands behind it from the eye; a saturated shade's
  // dyed channel clips first, so the glow bleaches there towards the light's colour, a pale hot spot over deep panels
  // (Zelal). `amount` its strength, `color` its tint (white when left out: a
  // crimson dye passes some blue, so a pink tint keeps the panels pink, not orange). By day the colour is unchanged
  glowLeak?: { amount: number; color?: string };
  transmission: number;
  liner: number;
}

// The LED disc under a hat, for ledWash (m, lamp-local); `metal` as in HatSpec.led.wash.
export interface WashSpec {
  y: number;
  rIn: number;
  rOut: number;
  stem: number;
  metal: number;
  // scales the wash against the material's other lamp light (1 when left out)
  gain?: number;
}

// `candle`: the source is a lantern's candle (CANDLE_LIGHT), `shade` its wall
export function linerLit<M extends THREE.Material>(m: M, shade: ShadeSpec, prof: THREE.Vector2[], top: number, wash?: WashSpec, spill = false, candle = false): LinerUniforms {
  const u: LinerUniforms = {
    uBase: { value: new THREE.Vector3() },
    uLampColor: { value: new THREE.Color() },
    uLampI: { value: 0 },
    uBounce: { value: 0 },
    uShade: { value: new THREE.Vector4(shade.rBottom * CM, shade.rTop * CM, shade.y * CM, shade.h * CM) },
    uProf: { value: profUniform(prof, top) },
    uTop: { value: top },
    uGrid: { value: new THREE.Vector2(ROWS, COLS) },
  };
  if (wash) {
    u.uWash = { value: new THREE.Vector4(wash.y, wash.rIn, wash.rOut, wash.stem) };
    u.uWashMetal = { value: wash.metal };
    u.uWashGain = { value: wash.gain ?? 1 };
    u.uWashN = { value: 16 };
  }
  if (spill) u.uSpill = { value: 0 };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vLinerW;\n" +
      s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvLinerW = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader =
      (wash ? "#define KIT_WASH\n" : "") +
      (spill ? "#define KIT_SPILL\nuniform float uSpill;\n" : "") +
      LINER +
      s.fragmentShader.replace("#include <lights_fragment_begin>", NO_LOCAL + (candle ? CANDLE_LIGHT : LINER_LIGHT));
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + (wash ? "-liner-wash" : "-liner") + (spill ? "-spill" : "") + (candle ? "-candle" : "");
  return u;
}

// The body's shadow on the table, from the whole exit ring at once. The viewer's exit lights are a few points on
// that ring; shadow-mapped, each one cast its own hard copy of the body (three dark spokes). The body is left out
// of their shadow maps and the table takes the ring's visibility instead: each ring sample is tested against the
// turned profile at a few heights, like the liner. What the ring can't reach is still lit a little by the bounce
// off the lit table and body around it.
const RING_N = coarse ? 10 : 16;
const RING = /* glsl */ `
  uniform vec3 uBase;
  uniform vec2 uExit; // ring radius, height (m, lamp-local)
  uniform float uProf[17], uTop, uFill;
  uniform int uRingN;
  varying vec3 vRingW;
  float bodyR(float y) { float f = clamp(y / uTop, 0., 1.) * 16.; int i = int(min(f, 15.)); return y > uTop ? 0. : mix(uProf[i], uProf[i + 1], f - float(i)); }
  float ringVis(vec3 P) {
    float v = 0.;
    for (int i = 0; i < uRingN; i++) {
      float a = float(i) * 6.2831853 / float(uRingN);
      vec3 d = vec3(cos(a) * uExit.x, uExit.y, sin(a) * uExit.x) - P;
      float gap = 1.;
      for (int k = 0; k < 6; k++) {
        float y = uTop * (.08 + .14 * float(k)), t = clamp((y - P.y) / d.y, 0., 1.);
        vec3 X = P + d * t;
        gap = min(gap, length(X.xz) - bodyR(y));
      }
      v += smoothstep(-.002, .005, gap);
    }
    return mix(uFill, 1., v / float(uRingN));
  }
`;
const CLOSED_ROUGH = 0.6;
// `closed` (KitSpec light.closed): the ring is the glowing wall of a closed body, a broad source standing on the table,
// so its highlight there is a soft sheen round the base, not three sharp copies of the points.
export function ringShadowed(m: THREE.Material, prof: THREE.Vector2[], top: number, exit: { r: number; y: number }, closed = false): RingUniforms {
  const u: RingUniforms = {
    uBase: { value: new THREE.Vector3() },
    uExit: { value: new THREE.Vector2(exit.r, exit.y) },
    uFill: { value: 0.14 },
    uProf: { value: profUniform(prof, top) },
    uTop: { value: top },
    uRingN: { value: RING_N },
  };
  let lights = THREE.ShaderChunk.lights_fragment_begin.replace(
    "getPointLightInfo( pointLight, geometryPosition, directLight );",
    "getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color *= kitVis;"
  );
  // the first RE_Direct is the point lights' loop
  if (closed)
    lights = lights.replace(
      "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",
      `{
        PhysicalMaterial kitSoft = material;
        kitSoft.roughness = max(material.roughness, ${CLOSED_ROUGH.toFixed(2)});
        #ifdef USE_CLEARCOAT
        kitSoft.clearcoatRoughness = max(material.clearcoatRoughness, ${CLOSED_ROUGH.toFixed(2)});
        #endif
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, kitSoft, reflectedLight );
      }`
    );
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vRingW;\n" +
      s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvRingW = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader =
      RING +
      s.fragmentShader
        .replace("#include <lights_fragment_begin>", "float kitVis = ringVis(vRingW - uBase);\n#include <lights_fragment_begin>")
        .replace("#include <lights_fragment_begin>", lights);
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + (closed ? "-ring-closed" : "-ring");
  return u;
}

// MSAA resolves before exposure and the knee, so where a surface many times brighter than white meets a dark room, a
// pixel it barely touches still comes out white, and a nearly upright edge shows in steps at any sample count. Limited
// to about white before the resolve, the edge can grade. Hue is kept; the knee would flatten this light anyway.
// `neutral` (0-1): how much of the environment reflection's colour is taken out, towards its luminance. The lamp-lit
// room turned chrome and nickel copper; the eye (and a camera's white balance) still sees them silver.
export function brightnessLimited<M extends THREE.Material>(m: M, neutral?: { value: number }) {
  const limit = { value: 1 };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.uLimit = limit;
    s.fragmentShader =
      "uniform float uLimit;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        "outgoingLight *= min(1., uLimit / max(max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)), 1e-4));\n#include <opaque_fragment>"
      );
    if (neutral) {
      s.uniforms.uNeutral = neutral;
      s.fragmentShader =
        "uniform float uNeutral;\n" +
        s.fragmentShader.replace(
          "#include <lights_fragment_maps>",
          "#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\nradiance = mix(radiance, vec3(dot(radiance, vec3(0.2126, 0.7152, 0.0722))), uNeutral);\n#endif"
        );
    }
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + (neutral ? "-limited-neutral" : "-limited");
  return limit;
}

/* ---------- knurl ---------- */

// A diamond knurl: two helices of V grooves with rounded crests, as a normal map (with an occlusion map for the
// grooves) rather than geometry. One tile is one groove spacing around by the axial distance between crossings, in
// cm, so the pattern is to scale. Mipmaps keep it from shimmering; where they average the grooves away, the shorter
// mean normal becomes roughness (Toksvig), so far away it reads as a duller band instead of turning back into a
// mirror-smooth tube.
const KNURL_TILE = 128;
const KNURL_SS = 4;
// tooth height over pitch: flanks up to ~45 degrees
const KNURL_DEPTH = 0.25;
const TOKSVIG = /* glsl */ `
  {
    float nl = length(texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.);
    float a = roughnessFactor * roughnessFactor;
    roughnessFactor = sqrt(sqrt(a * a + .6 * (1. - nl) / max(nl, .5)));
  }
`;

function knurlMaps(around: number, along: number, pitch: number, cross: number) {
  const nor = new Uint8Array(KNURL_TILE * KNURL_TILE * 4);
  const ao = new Uint8Array(KNURL_TILE * KNURL_TILE * 4);
  const depth = KNURL_DEPTH * pitch;
  const frac = (x: number) => x - Math.floor(x);
  for (let py = 0; py < KNURL_TILE; py++)
    for (let px = 0; px < KNURL_TILE; px++) {
      let nx = 0;
      let ny = 0;
      let nz = 0;
      let occ = 0;
      for (let k = 0; k < KNURL_SS * KNURL_SS; k++) {
        const s = (px + ((k % KNURL_SS) + 0.5) / KNURL_SS) / KNURL_TILE;
        const t = (py + (Math.floor(k / KNURL_SS) + 0.5) / KNURL_SS) / KNURL_TILE;
        // the lower of the two helices' teeth (tooth 4q(1-q): groove at q = 0, crest at 0.5); the second one's
        // grooves only `cross` as deep
        const q1 = frac(s + t);
        const q2 = frac(s - t);
        const first = 4 * q1 * (1 - q1) < 1 - cross * (1 - 4 * q2 * (1 - q2));
        const [q, dir, c] = first ? [q1, 1, 1] : [q2, -1, cross];
        const slope = c * depth * (4 - 8 * q);
        const gx = -slope / around;
        const gy = (-slope * dir) / along;
        const len = Math.hypot(gx, gy, 1);
        nx += gx / len;
        ny += gy / len;
        nz += 1 / len;
        occ += 0.3 + 0.7 * Math.sqrt(1 - c * (1 - 4 * q * (1 - q)));
      }
      const n = KNURL_SS * KNURL_SS;
      const i = (py * KNURL_TILE + px) * 4;
      nor[i] = Math.round((nx / n) * 127.5 + 127.5);
      nor[i + 1] = Math.round((ny / n) * 127.5 + 127.5);
      nor[i + 2] = Math.round((nz / n) * 127.5 + 127.5);
      nor[i + 3] = 255;
      ao[i] = ao[i + 1] = ao[i + 2] = Math.round((occ / n) * 255);
      ao[i + 3] = 255;
    }
  return [nor, ao].map((data) => {
    const t = new THREE.DataTexture(data, KNURL_TILE, KNURL_TILE);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  });
}

// `around`, `along`: the tile's size on the surface (cm); `pitch`: the grooves' spacing across them (cm); `cross` as in
// the spec
export function knurlMaterial(around: number, along: number, pitch: number, cross: number) {
  const [normalMap, aoMap] = knurlMaps(around, along, pitch, cross);
  const m = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, normalMap, aoMap });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + TOKSVIG);
  };
  m.customProgramCacheKey = () => "knurl";
  return m;
}

/* ---------- brushed and antique metal ---------- */

export interface SurfaceUniforms {
  uBrushOn: U<number>;
  uAntique: U<number>;
  uAMetal: U<number>;
  uPatina: U<number>;
  uSpin: U<number>;
}

// Brushing lines run round the axis: a function of (r, y) only, so they follow the turning on walls, cones and flat
// tops alike. Each octave is two independent line sets swapped along the circle, so lines end and others start
// instead of closing into rings. Octaves finer than the pixel footprint fade out (no shimmer while the view moves);
// what they took away goes into roughness, so far off the part reads as satin rather than turning to a mirror.
// A line shifts the reflectance most, roughness and the normal only a little: more of either broke the night LED's
// broad highlight into rings, and a tilted normal displaces highlights into smears rather than streaks.
const SURFACE = /* glsl */ `
  uniform float uBrushOn, uAntique, uAMetal, uPatina, uSpin;
  varying vec3 vKitP, vKitC;
  varying float vKitB, vKitUp;
  float kitLines(vec2 q, vec3 P, float fw, out float lost) {
    float s = 0.;
    lost = 0.;
    for (int i = 0; i < 4; i++) {
      float f = 13. * exp2(float(i)), o = float(i) * 7.31;
      float fade = 1. - smoothstep(.4, .8, fw * f), finer = 1. - smoothstep(.4, .8, fw * f * 2.);
      float m = smoothstep(.2, .8, n3(P * f / 12. + o));
      float l = mix(n3(vec3(q * f, o)), n3(vec3(q * f + 41.7, o + 3.)), m) - .5;
      // mostly the finest lines the pixel resolves: brushing reads as a grain at the limit of what is seen, close up
      // or far off; coarser lines would show as blotches
      s += fade * (1. - .75 * finer) * l * .45;
      lost += 1. - fade;
    }
    return s;
  }
  // antique patina: soft dark patches where the dark tone stayed in the brushing (deeper in its grooves, so the lines
  // show through), a few cm long round the part and a third of that tall; not contoured streaks, which read as wood
  // grain, and not drawn along the profile, which closes them into rings on flat tops
  float kitPatina(vec3 P) {
    vec3 S = P * vec3(1., 3., 1.);
    return smoothstep(.3, .75, n3(S * .3 + 3.) * .7 + n3(S * .9 + 13.) * .3);
  }
`;

export function surfaceTreated(m: THREE.MeshPhysicalMaterial): SurfaceUniforms {
  const u: SurfaceUniforms = { uBrushOn: { value: 0 }, uAntique: { value: 0 }, uAMetal: { value: 1 }, uPatina: { value: 0 }, uSpin: { value: 0 } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute float kitBrush;\nvarying vec3 vKitP, vKitC;\nvarying float vKitB, vKitUp;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvKitP = transformed * 100.;\nvKitC = (modelViewMatrix * vec4(-transformed.z, 0., transformed.x, 0.)).xyz;\nvKitB = kitBrush;\nvKitUp = objectNormal.y;"
      );
    s.fragmentShader =
      NOISE +
      SURFACE +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `
          #include <color_fragment>
          vec2 kitQ = vec2(length(vKitP.xz), vKitP.y);
          float kitFw = length(fwidth(kitQ)), kitLost;
          float kitB = vKitB * max(uBrushOn, uAntique);
          float kitL = kitLines(kitQ, vKitP, kitFw, kitLost) * kitB;
          float kitDark = kitPatina(vKitP) * clamp(.8 + kitL * 1.5, 0., 1.) * uPatina * uAntique;
          diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .38, .3), kitDark) * (1. - kitL * .4);
        `
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor = clamp(sqrt(roughnessFactor * roughnessFactor + kitB * kitLost * .012) + kitL * .12 + kitDark * .18, .02, 1.);"
        )
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, uAMetal, uAntique);")
        // each line tilts the normal slightly along the profile (across the lines)
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          #include <normal_fragment_maps>
          {
            vec3 kitT = cross(normalize(vKitC + 1e-7), normal);
            normal = normalize(normal + kitT * kitL * .08);
          }
        `
        )
        .replace(
          "#include <lights_fragment_maps>",
          /* glsl */ `
          #include <lights_fragment_maps>
          #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          {
            float kitS = uSpin * kitB * smoothstep(.9, .99, vKitUp);
            if (kitS > 0.) {
              vec3 kitR = normalize(cross(normalize(vKitC + 1e-7), geometryNormal));
              vec3 kitAcc = vec3(0.);
              for (int i = -4; i <= 4; i++) kitAcc += getIBLRadiance(geometryViewDir, normalize(geometryNormal + kitR * float(i) * .2), material.roughness);
              radiance = mix(radiance, kitAcc / 9., kitS);
            }
          }
          #endif
        `
        );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-surface";
  return u;
}

/* ---------- marble and alabaster ---------- */

// Gradient noise: smooth, without value noise's lattice-aligned creases, which show in warped strands and clouds.
// Guarded: one material may take several patches that use it (an opal shell with alabaster and veins).
const GNOISE = /* glsl */ `
#ifndef KIT_GNOISE
#define KIT_GNOISE
  float kgh(vec3 p) { p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  vec3 kgg(vec3 p) { return vec3(kgh(p), kgh(p + 17.1), kgh(p + 31.7)) * 2. - 1.; }
  float kgc(vec3 i, vec3 f, vec3 o) { return dot(kgg(i + o), f - o); }
  float gn(vec3 x) {
    vec3 i = floor(x), f = fract(x), u = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(mix(kgc(i, f, vec3(0, 0, 0)), kgc(i, f, vec3(1, 0, 0)), u.x), mix(kgc(i, f, vec3(0, 1, 0)), kgc(i, f, vec3(1, 1, 0)), u.x), u.y),
               mix(mix(kgc(i, f, vec3(0, 0, 1)), kgc(i, f, vec3(1, 0, 1)), u.x), mix(kgc(i, f, vec3(0, 1, 1)), kgc(i, f, vec3(1, 1, 1)), u.x), u.y), u.z);
  }
#endif
`;

// Veins: six sets of thin sheets, each set roughly parallel (bent by its own warp) across one of six evenly spread
// directions; where a sheet cuts the surface it draws a strand. Every slot of a set's spacing holds a strand or none,
// shifted within the slot, with its own width and ink, cut into pieces by its own noise, so the strands start and stop
// independently and the six sets cross at every angle as the print's thrown strands do. All share a warp that bends
// them, one that meanders them, a finer smooth one that curls them like thrown hairs (creased, it kinked them into
// cracks) and a faint creased one that roughens their edges. Solid in object space: no seam
// round the turning. Each strand is box-filtered over the pixel from its distance in pixels, so one thinner than a
// pixel draws fainter instead of breaking into dashes; detail and whole sets whose spacing shrinks to a few pixels
// fade to their mean tone.
const MARBLE = /* glsl */ `
  uniform float uMarble, uMScale, uMWidth;
  uniform vec3 uVein;
  varying vec3 vMarbP, vMarbN;
  vec3 mh3(float x) { vec3 p = fract(x * vec3(.1031, .103, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.xxy + p.yzz) * p.zyx); }
  vec3 marbleWarp(vec3 q, float o) { return vec3(gn(q + o), gn(q + o + 5.3), gn(q + o + 11.7)); }
  float marbleVeins(vec3 P) {
    vec3 dx0 = dFdx(P), dy0 = dFdy(P);
    float px = max(max(length(dx0), length(dy0)), 1e-5);
    // the pixel's footprint on the surface (metric of the screen axes), to turn a field's screen gradient into its
    // gradient along the surface: strands are filtered across themselves, so a grazing face keeps the ones running
    // into the view
    float m11 = dot(dx0, dx0), m12 = dot(dx0, dy0), m22 = dot(dy0, dy0), mdet = max(m11 * m22 - m12 * m12, 1e-14);
    vec3 q = P / uMScale;
    // fades for detail of period p (in units of the scale): gone before it would alias
    #define MFADE(p) smoothstep(3., 8., uMScale * (p) / px)
    vec3 Pw = P + uMScale * (marbleWarp(q * .7, 0.) * .2 + marbleWarp(q * 1.8, 41.) * .1 * MFADE(.55)
      + marbleWarp(q * 4., 3.) * .07 * MFADE(.25) + (abs(marbleWarp(q * 16., 7.)) - .25) * .015 * MFADE(.06));
    vec3 Q = Pw / uMScale;
    vec3 N = normalize(vMarbN);
    // thick and thin along each strand, where the ink pooled or ran thin
    float along = mix(.7, 1.35, smoothstep(-.2, .35, gn(Q * 9.)));
    // strands bunch up in some places and leave others clear
    float bunch = gn(Q * 1.3 + 90.) * .5;
    float v = 0.;
    for (int i = 0; i < 6; i++) {
      float k = float(i);
      // the six axes of an icosahedron
      vec3 a = normalize(i == 0 ? vec3(0., 1., 1.618) : i == 1 ? vec3(0., 1., -1.618) : i == 2 ? vec3(1., 1.618, 0.) : i == 3 ? vec3(-1., 1.618, 0.) : i == 4 ? vec3(1.618, 0., 1.) : vec3(-1.618, 0., 1.));
      // spacing (cm) and the set's own bend
      float sp = uMScale * (.06 + .01 * k);
      float dd = dot(Pw, a) + (gn(Q * .9 + k * 3.1) * .15 + gn(Q * 3. + k * 5.3) * .035 * MFADE(.33)) * uMScale;
      float t = dd / sp, li = floor(t + .5);
      vec3 h = mh3(li * 7.13 + k * 101.7);
      float dl = (t - li - (h.x - .5) * .5) * sp;
      // a sheet nearly along the surface would smear into a blot: its strand thins out and goes
      float sinA = length(cross(a, N));
      float w = uMWidth * along * mix(.55, 1.5, h.y * h.y * h.y);
      // across the strand: its distance and width in pixels from the screen gradient (gv, per pixel) and the surface
      // gradient (gs, per cm; at most what the field can have, against the metric's blow-up at the silhouette)
      vec2 g = vec2(dFdx(dd), dFdy(dd));
      float gv = max(length(g), 1e-7), gs = min(sqrt(max((m22 * g.x * g.x - 2. * m12 * g.x * g.y + m11 * g.y * g.y) / mdet, 0.)), 1.5);
      float d = abs(dl) / gv, wp = w * gs / gv;
      float cov = clamp(min(d + .5, wp * .5) - max(d - .5, -wp * .5), 0., 1.);
      // each strand cut into pieces a few cm long by its own noise, more of it where they bunch; most slots hold one
      float piece = smoothstep(-.1, .1, gn(Q * 1.6 + h * 40.) + bunch);
      float facing = smoothstep(.65, .85, sinA);
      float ink = mix(.4, 1., step(.3, h.z)) * step(fract(h.x * 13.7), .7) * piece * facing;
      // where the set's slots shrink to a few pixels across (sp / gv), its mean, with no per-strand or along-the-strand
      // terms (they would change from pixel to pixel or mottle it); its lines run parallel nearby, so it fades before
      // they would beat into a weave-like moire
      float val = mix(uMWidth * .8 * min(gs, 1.) / sp * .7 * .8 * .5 * facing, cov * ink, smoothstep(2.5, 6., sp / gv));
      v = 1. - (1. - v) * (1. - val);
    }
    return v;
  }
`;

// Crackle: a dipped print over a crazed glaze, polygonal cells outlined by dark cracks (Amore). The cells are a solid
// Voronoi field in object space (cut by the surface: no seam round the turning), its edges warped so they wander and
// jag; a second, finer field draws cracks branching off and splitting some cells, only in places. Cracks vary in width
// along their length and in darkness from place to place. Each is box-filtered over the pixel from its distance to
// the cell edge; where the cells shrink to a few pixels the print fades to its mean tone.
const CRACKLE = /* glsl */ `
  uniform float uMarble, uMScale, uMWidth;
  uniform vec3 uVein;
  varying vec3 vMarbP, vMarbN;
  vec3 crH(vec3 p) { return vec3(kgh(p), kgh(p + 17.1), kgh(p + 31.7)); }
  // distance (cell units) to the nearest edge of x's cell (Quilez's two passes) and that edge's normal (in en);
  // branch-free (ANGLE compile times)
  float crEdge(vec3 x, out vec3 en) {
    vec3 n = floor(x), f = fract(x), mg = vec3(0.), mr = vec3(0.);
    float md = 8.;
    for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec3 g = vec3(i, j, k), r = g + crH(n + g) - f;
      float d = dot(r, r), s = step(d, md);
      md = mix(md, d, s); mr = mix(mr, r, s); mg = mix(mg, g, s);
    }
    md = 8.;
    en = vec3(0., 1., 0.);
    for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec3 g = mg + vec3(i, j, k), r = g + crH(n + g) - f, e = r - mr;
      float l = dot(e, e);
      e *= inversesqrt(l + 1e-12);
      float d = mix(8., dot(.5 * (mr + r), e), step(1e-6, l)), s = step(d, md);
      md = mix(md, d, s); en = mix(en, e, s);
    }
    return md;
  }
  // a crack network of cells sc cm across (a little taller than wide), cracks w cm wide; px the pixel size (cm)
  float crack(vec3 P, vec3 N, float sc, float w, float px, float seed) {
    vec3 q = P / sc * vec3(1., .8, 1.);
    float jag = smoothstep(2., 6., sc / 9. / px);
    vec3 qw = q + vec3(gn(q * 1.7 + seed), gn(q * 1.7 + seed + 5.3), gn(q * 1.7 + seed + 11.7)) * .16
      + vec3(gn(q * 9. + seed), gn(q * 9. + seed + 3.1), gn(q * 9. + seed + 8.2)) * .035 * jag
      + vec3(gn(q * 30. + seed), gn(q * 30. + seed + 4.7), gn(q * 30. + seed + 9.9)) * .012 * smoothstep(2., 6., sc / 30. / px);
    vec3 en;
    float d = crEdge(qw, en) * sc / px;
    // a cell face nearly along the surface would cut it in a broad smear: such a crack thins out and goes
    float facing = smoothstep(.45, .8, length(cross(en, N)));
    float wp = w * mix(.35, 1.6, smoothstep(-.35, .35, gn(q * 3. + seed + 20.) + .5 * gn(q * 11. + seed + 2.))) / px;
    float cov = clamp(min(d + .5, wp * .5) - max(d - .5, -wp * .5), 0., 1.) * facing;
    // ink soaked a little into the glaze round each crack: a frayed, faint edge
    cov = max(cov, .15 * exp(-max(d - wp * .5, 0.) / max(wp * 1.2, 1.)) * facing * jag);
    return mix(min(w * 2.2 / sc, 1.) * .8, cov, smoothstep(3., 8., sc / px));
  }
  float marbleVeins(vec3 P) {
    float px = max(max(length(dFdx(P)), length(dFdy(P))), 1e-5);
    vec3 q = P / uMScale;
    vec3 N = normalize(vMarbN);
    float c = crack(P, N, uMScale, uMWidth, px, 0.);
    float sub = crack(P, N, uMScale * .45, uMWidth * .5, px, 37.) * smoothstep(0., .3, gn(q * 1.3 + 61.)) * .7;
    float ink = mix(.65, 1., smoothstep(-.25, .25, gn(q * 2.2 + 13.)));
    return max(c, sub) * ink;
  }
`;

// Specks in a vein print: dots ~0.6-1.6 mm across in the veins' colour, scattered as the stone's pores are (a 4 mm
// lattice, each cell holding one with probability uMSpecks), fading out once finer than the pixel.
const SPECKS = /* glsl */ `
  uniform float uMSpecks;
  float marbleSpecks(vec3 P) {
    float px = max(max(length(dFdx(P)), length(dFdy(P))), 1e-5);
    vec3 i = floor(P / .4), c = (i + .2 + .6 * vec3(kgh(i + 5.1), kgh(i + 25.3), kgh(i + 45.9))) * .4;
    float s = kgh(i + 9.7), r = mix(.03, .08, s * s);
    return step(kgh(i + 15.3), uMSpecks) * (1. - smoothstep(r - px * .5, r + px * .5, length(P - c))) * (1. - smoothstep(r, r * 3., px)) * mix(.5, 1., kgh(i + 2.9));
  }
`;

export interface MarbleUniforms {
  uMarble: U<number>;
}

// `scale`, `width` in cm (KitSpec marble's width is in mm). `style`: the strands (Konra) or the crackle (Amore).
// `glow` (opal shells): the colour the shell's own glow takes through a vein, so the veins show lit from inside.
// `specks` (0-1): dots in the veins' colour scattered over it (Veins specks).
export function marbled(
  m: THREE.MeshPhysicalMaterial,
  vein: string,
  scale: number,
  width: number,
  style: "strands" | "crackle" = "strands",
  glow?: string,
  specks = 0
): MarbleUniforms {
  const u = {
    uMarble: { value: 0 },
    uMScale: { value: scale },
    uMWidth: { value: width },
    uVein: { value: new THREE.Color(vein) },
    uVeinGlow: { value: new THREE.Color(glow ?? "#ffffff") },
    uMSpecks: { value: specks },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vMarbP, vMarbN;\n" +
      s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvMarbP = transformed * 100.;\nvMarbN = objectNormal;");
    let f =
      GNOISE +
      (style === "crackle" ? CRACKLE : MARBLE) +
      (specks ? SPECKS : "") +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat kitVein = 0.;\nif (uMarble > .5) kitVein = marbleVeins(vMarbP);\n" +
          (specks ? "kitVein = max(kitVein, marbleSpecks(vMarbP));\n" : "") +
          "diffuseColor.rgb = mix(diffuseColor.rgb, uVein, kitVein);"
      );
    // after the glow (fabricMaterial adds it right after emissivemap_fragment)
    if (glow)
      f = "uniform vec3 uVeinGlow;\n" + f.replace("#include <lights_physical_fragment>", "totalEmissiveRadiance *= mix(vec3(1.), uVeinGlow, kitVein);\n#include <lights_physical_fragment>");
    s.fragmentShader = f;
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-marble-" + style + (glow ? "-glow" : "") + (specks ? "-specks" : "");
  return u;
}

// Stone (StoneFinish): the ground's tone mottled over a few cm, a granular speckle of lighter and darker grains well
// under a millimetre, clumped in places, and scattered dark pinhole pores 0.3-1 mm across (spheres in a 2.5 mm
// lattice, each cell holding one with probability `pores`, cut by the surface). Grains and pores finer than the pixel
// fade out (to the mean tone: the speckle is balanced, the pores too sparse to matter).
const STONE = /* glsl */ `
  uniform float uSpeckle, uPores;
  varying vec3 vStoneP;
  float stoneTone(vec3 P) {
    float px = max(max(length(dFdx(P)), length(dFdy(P))), 1e-5);
    float t = 1. + .05 * gn(P / 2.5) + .03 * gn(P / .6 + 3.);
    // distinct grains: the peaks of two noise fields, dark ones ~.3-.6 mm and softer pale ones, denser in clumps
    float clump = .5 + .5 * smoothstep(-.1, .35, gn(P / .3 + 11.) + .5 * gn(P / .1 + 4.));
    float g = (smoothstep(.12, .32, gn(P / .06)) * .3 - smoothstep(.14, .3, gn(P / .04 + 5.)) * .45) * clump;
    t *= 1. + uSpeckle * mix(g, 0., smoothstep(.5, 1.2, px / .04));
    vec3 i = floor(P / .25), c = (i + .2 + .6 * vec3(kgh(i + 3.3), kgh(i + 23.1), kgh(i + 41.7))) * .25;
    float s = kgh(i + 7.7), r = mix(.015, .04, s * s);
    // ragged, not round
    float pd = length(P - c) * (1. + .35 * gn(P / .015 + i));
    float pore = step(kgh(i + 13.9), uPores) * (1. - smoothstep(r - px * .5, r + px * .5, pd)) * (1. - smoothstep(r, r * 3., px));
    #ifdef KIT_STONE_BLOTCH
      // broad soft darker clouds (StoneFinish blotches), their edges fading over about a third of their size,
      // drawn out vertically by the stretch (the stone's bedding)
      vec3 B = P / vec3(uBlotch.x, uBlotch.x * uBlotch.z, uBlotch.x);
      float bl = gn(B) + .5 * gn(B / .4 + 17.) + .25 * gn(B / .15 + 5.) * (1. - smoothstep(.1, .3, px / uBlotch.x));
      t *= 1. - uBlotch.y * smoothstep(-.05, .45, bl);
    #endif
    #ifdef KIT_STONE_PITS
      // travertine's elongated pits (StoneFinish pits): round holes in a space squeezed along uPitDir by the aspect,
      // so on the surface they stretch that way; one or none per cell, sized and ragged each its own way. Few cells'
      // pits reach the surface, so three offset lattices
      vec3 Q = P - (1. - 1. / uPits.y) * dot(P, uPitDir) * uPitDir;
      float cs = uPits.x * 3.5;
      for (int k = 0; k < 3; k++) {
        vec3 o = vec3(.37, .61, .19) * float(k), Qk = Q / cs + o;
        vec3 j = floor(Qk), cc = j + .3 + .4 * vec3(kgh(j + 1.3), kgh(j + 21.7), kgh(j + 43.1));
        j += float(k) * 57.;
        float s2 = kgh(j + 5.9), pr = uPits.x * mix(.2, 1.2, s2 * s2 * s2);
        // each pit its own tilt and width, its outline warped and ragged at two scales: irregular cavities, not drops
        vec3 d = Qk - cc;
        float ta = (kgh(j + 31.3) - .5) * 1.4, ct = cos(ta), st = sin(ta);
        d.xy = mat2(ct, -st, st, ct) * d.xy;
        d.x *= .75 + .5 * kgh(j + 47.1);
        vec3 wq = Q / (uPits.x * .9) + j;
        float pq = length(d) * cs * (1. + .45 * gn(wq + .6 * gn(wq * .5 + 9.)) + .35 * gn(wq * 4. + 3.));
        float pit = step(kgh(j + 13.9), uPits.z) * (1. - smoothstep(pr - px * .5, pr + px * .5, pq)) * (1. - smoothstep(pr, pr * 3., px));
        // a cavity lit from above: its upper part in the lip's shadow, the lower wall catching some light; deeper towards
        // its core, and each pit its own depth
        float lip = mix(.5, 1., smoothstep(-.7, .5, (Qk.y - cc.y) * cs / pr));
        float core = mix(.8, 1., smoothstep(pr, pr * .4, pq)) * mix(.7, 1., kgh(j + 71.3));
        kitPit = max(kitPit, pit * uPits.w * lip * core);
      }
      pore = max(pore, kitPit);
    #endif
    return t * (1. - .7 * pore);
  }
`;

// Opt-in extras on a stone zone (StoneFinish pits, blotches), compiled in only when asked
export interface StoneExtras {
  pits?: { size: number; aspect?: number; dir?: [number, number, number]; amount?: number; dark?: number };
  blotches?: { scale: number; strength: number; stretch?: number };
}

export function stoned(m: THREE.MeshPhysicalMaterial, speckle: number, pores: number, extra: StoneExtras = {}) {
  const { pits, blotches } = extra;
  const aspect = pits?.aspect ?? 1;
  const u = {
    uSpeckle: { value: speckle },
    uPores: { value: pores },
    // the pit's radius across (cm) in the squeezed space, the aspect, how many cells hold one, how dark
    uPits: { value: new THREE.Vector4(pits ? pits.size / 20 / aspect : 0, aspect, pits?.amount ?? 0.5, pits?.dark ?? 1) },
    uPitDir: { value: new THREE.Vector3(...(pits?.dir ?? [0, 1, 0])).normalize() },
    uBlotch: { value: new THREE.Vector3(blotches?.scale ?? 1, blotches?.strength ?? 0, blotches?.stretch ?? 1) },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vStoneP;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvStoneP = transformed * 100.;");
    // ahead of a vein print's line (marbled), which draws over the stone
    s.fragmentShader =
      (pits ? "#define KIT_STONE_PITS\nuniform vec4 uPits;\nuniform vec3 uPitDir;\nfloat kitPit = 0.;\n" : "") +
      (blotches ? "#define KIT_STONE_BLOTCH\nuniform vec3 uBlotch;\n" : "") +
      GNOISE +
      STONE +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= stoneTone(vStoneP);" +
          // the pits' shadowed walls read warm brown, not grey
          (pits ? "\ndiffuseColor.rgb *= mix(vec3(1.), vec3(1.25, 1., .7), kitPit);" : "")
      );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-stone" + (pits ? "-pits" : "") + (blotches ? "-blotch" : "");
}

// A print painted on a glazed stone zone (Print): 1 inside the colour, 0 on the ground, its edge antialiased over a
// pixel. Round the axis in repeats of the angle (one repeat W cm wide at this radius); `d` is the distance (cm) from
// the edge, negative inside, cut square at the band's ends.
const PRINT = /* glsl */ `
  uniform vec3 uPrintColor;
  uniform float uPrintN, uPrintA, uPrintK;
  uniform vec2 uPrintY;
  varying vec3 vPrintP;
  float kitPrint(vec3 P) {
    float px = max(max(length(dFdx(P)), length(dFdy(P))), 1e-5);
    float W = 6.2831853 * length(P.xz) / uPrintN;
    float du = fract((atan(P.x, P.z) - uPrintA) / 6.2831853 * uPrintN + .5) - .5;
    #ifdef PRINT_HARLEQUIN
      float H = (uPrintY.y - uPrintY.x) / uPrintK;
      float dv = fract((P.y - uPrintY.x) / H) - .5;
      float d = (2. * abs(du) + 2. * abs(dv) - 1.) / sqrt(4. / (W * W) + 4. / (H * H));
    #else
      float d = (abs(du) - .5 * uPrintK) * W;
    #endif
    d = max(d, max(uPrintY.x - P.y, P.y - uPrintY.y));
    return 1. - smoothstep(-.5 * px, .5 * px, d);
  }
`;

export function printed(m: THREE.MeshPhysicalMaterial, p: Print) {
  const u = {
    uPrintColor: { value: new THREE.Color(p.color) },
    uPrintN: { value: p.count },
    uPrintA: { value: ((p.angle ?? 0) * Math.PI) / 180 },
    uPrintK: { value: p.pattern === "harlequin" ? p.rows : p.share },
    uPrintY: { value: new THREE.Vector2(p.from, p.to) },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vPrintP;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvPrintP = transformed * 100.;");
    s.fragmentShader =
      (p.pattern === "harlequin" ? "#define PRINT_HARLEQUIN\n" : "") +
      PRINT +
      s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uPrintColor, kitPrint(vPrintP));");
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-print-" + p.pattern;
}

// Decal artwork (DecalArt) on a canvas, `size` px along its longer side: the paint by day (transparent ground, the
// texture premultiplied so the filtering keeps the edges clean), or with `night` what it lets through of the glow on
// an opaque white ground (white = bare glaze).
function decalCanvas(art: DecalArt, size: number, night: boolean) {
  const k = size / Math.max(art.w, art.h);
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(art.w * k), height: Math.round(art.h * k) });
  const g = c.getContext("2d")!;
  if (night) {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
  }
  g.scale(k, k);
  g.lineCap = g.lineJoin = "round";
  for (const l of art.layers) {
    const p = new Path2D(l.d);
    if (l.fill) {
      g.fillStyle = night ? (l.glow ?? "#000") : l.fill;
      g.fill(p, "evenodd");
    }
    if (l.stroke) {
      g.strokeStyle = night ? (l.glow ?? "#000") : l.stroke;
      g.lineWidth = l.line ?? 1;
      g.stroke(p);
    }
    if (l.edge) {
      // centred on the path but clipped to the fill: the outline lies inside the shape's edge
      g.save();
      g.clip(p, "evenodd");
      g.strokeStyle = night ? (l.edge.glow ?? "#000") : l.edge.color;
      g.lineWidth = 2 * l.edge.width;
      g.stroke(p);
      g.restore();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.premultiplyAlpha = !night;
  t.anisotropy = 8;
  return t;
}

// A decal (Decal) painted on the glaze: each repeat's texture coordinates from the azimuth (arc length, or straight
// across the repeat's flat face) and the height. Composited after the emission is computed, so a glow that takes the
// surface colour (StoneFinish glow) sees the bare glaze; the emission is then filtered by the night map.
const DECAL = /* glsl */ `
  uniform sampler2D uDecalDay, uDecalNight;
  uniform vec4 uDecal;
  uniform vec2 uDecalY;
  varying vec3 vDecalP;
  vec3 kitDecalLin(vec3 c) {
    return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
  }
  vec2 kitDecalUv(vec3 P) {
    float rep = 6.2831853 / uDecal.x;
    float az = atan(P.x, P.z) - uDecal.y;
    float k = floor(az / rep + .5);
    float th = uDecal.y + k * rep;
    float u = uDecal.w > .5 ? P.x * cos(th) - P.z * sin(th) : length(P.xz) * (az - k * rep);
    return vec2(u / uDecal.z + .5, (P.y - uDecalY.x) / (uDecalY.y - uDecalY.x));
  }
`;

export function decaled(m: THREE.MeshPhysicalMaterial, d: Decal) {
  const u = {
    uDecalDay: { value: decalCanvas(d.art, 2048, false) },
    uDecalNight: { value: decalCanvas(d.art, 1024, true) },
    uDecal: { value: new THREE.Vector4(d.count, ((d.angle ?? 0) * Math.PI) / 180, d.width, d.flat ? 1 : 0) },
    uDecalY: { value: new THREE.Vector2(d.from, d.to) },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vDecalP;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvDecalP = transformed * 100.;");
    s.fragmentShader =
      DECAL +
      s.fragmentShader.replace(
        "#include <lights_physical_fragment>",
        /* glsl */ `{
          vec2 duv = kitDecalUv(vDecalP);
          // outside the image (and across the seams between repeats, where the coordinates jump) nothing is sampled
          float din = step(0., duv.x) * step(duv.x, 1.) * step(0., duv.y) * step(duv.y, 1.);
          vec4 dd = texture2D(uDecalDay, duv) * din;
          vec3 dn = mix(vec3(1.), kitDecalLin(texture2D(uDecalNight, duv).rgb), din);
          diffuseColor.rgb = diffuseColor.rgb * (1. - dd.a) + (dd.a > 0. ? kitDecalLin(dd.rgb / dd.a) * dd.a : vec3(0.));
          totalEmissiveRadiance *= dn;
        }
        #include <lights_physical_fragment>`
      );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-decal";
}

// A translucent part lit from inside (StoneFinish glow): it glows in its own colour (filtered as the fabric's glow is,
// veins and pores included), brightest at the light's height and fading downwards over `fade` cm. The viewer drives
// the uniforms as a fabric's (setLight).
export interface GlowUniforms {
  uGlowL: U<THREE.Vector3>;
  uGlowI: U<number>;
  uGlowColor: U<THREE.Color>;
  [k: string]: U<unknown>;
}

export function insideLit(m: THREE.MeshPhysicalMaterial, strength: number, fade: number, up?: number): GlowUniforms {
  const u: GlowUniforms = {
    uGlowL: { value: new THREE.Vector3() },
    uGlowI: { value: 0 },
    uGlowColor: { value: new THREE.Color() },
    uGlowS: { value: strength },
    uGlowFade: { value: fade },
    uGlowUp: { value: up ?? 1 },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vGlowW;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvGlowW = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader =
      "varying vec3 vGlowW;\nuniform vec3 uGlowL, uGlowColor;\nuniform float uGlowI, uGlowS, uGlowFade, uGlowUp;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * pow(diffuseColor.rgb, vec3(1.5)) * uGlowI * uGlowS * exp(-max(uGlowL.y - vGlowW.y, 0.) * 100. / uGlowFade) * RECIPROCAL_PI" +
          (up ? " * exp(-max(vGlowW.y - uGlowL.y, 0.) * 100. / uGlowUp);" : ";")
      );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-inside-lit" + (up ? "-up" : "");
  return u;
}

// Alabaster: warped clouds with crisp-edged denser patches and soft streaks along them. By day the dense parts are a
// faint grey-beige; lit from inside they let less through and filter it less (paler, whiter), the clear parts glow
// brighter and warmer. Mean glow is kept, so the lamp's output and the shade's calibration stay as they were. Octaves
// finer than the pixel fade out.
const ALABASTER = /* glsl */ `
  uniform float uAlScale, uAlStrength;
  varying vec3 vAlabP;
  float alabaster(vec3 P) {
    float px = max(max(length(dFdx(P)), length(dFdy(P))), 1e-5);
    vec3 q = P / uAlScale;
    vec3 W = vec3(gn(q * .5), gn(q * .5 + vec3(5.2, 1.3, 7.7)), gn(q * .5 + vec3(9.1, 4.4, 2.8)));
    vec3 r = q + W * .4;
    float c = 0., a = .55, f = 1.;
    for (int i = 0; i < 5; i++) {
      // billowed above the first octave: rounded, cauliflower-edged clouds rather than swirls
      float n = gn(r * f + float(i) * 7.1);
      c += a * (i == 0 ? n : abs(n) * 1.6 - .3) * (1. - smoothstep(.25, .6, px * f / uAlScale));
      a *= .55; f *= 2.4;
    }
    // the stone's sugary grain, about a millimetre across, roughening the patches' edges
    c += .1 * gn(P / .12) * (1. - smoothstep(.25, .6, px / .12));
    return smoothstep(-.2, .08, c);
  }
`;

export function alabastered(m: FabricMaterial, scale: number, strength: number, tint?: string) {
  const t = new THREE.Color(tint ?? "#000000");
  const u = { uAlScale: { value: scale }, uAlStrength: { value: strength }, uAlTint: { value: t } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vAlabP;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvAlabP = transformed * 100.;");
    s.fragmentShader =
      (tint ? "#define KIT_AL_TINT\nuniform vec3 uAlTint;\n" : "") +
      GNOISE +
      ALABASTER +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\nfloat kitAl = alabaster(vAlabP);\nvec3 kitAlDense = vec3(.88, .86, .82);\n#ifdef KIT_AL_TINT\n" +
            // the tinted clouds: the dense patches inside sparse streaks of a coarse field stretched upright
            "float kitAlT = smoothstep(0., .3, gn(vAlabP * vec3(1., .4, 1.) / (uAlScale * 2.5) + 9.3));\nkitAlDense = mix(kitAlDense, uAlTint / max(max(uAlTint.r, uAlTint.g), uAlTint.b), .25 * kitAlT);\n#endif\ndiffuseColor.rgb *= mix(vec3(1.), kitAlDense, kitAl * uAlStrength);"
        )
        // after the glow (fabricMaterial adds it right after emissivemap_fragment)
        .replace(
          "#include <lights_physical_fragment>",
          "vec3 kitAlGlow = vec3(.76, .78, .84);\n#ifdef KIT_AL_TINT\nkitAlGlow = mix(kitAlGlow, uAlTint, kitAlT);\n#endif\ntotalEmissiveRadiance *= mix(vec3(1.), mix(vec3(1.35, 1.2, .92), kitAlGlow, kitAl), uAlStrength);\n#include <lights_physical_fragment>"
        );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-alabaster" + (tint ? "-tint" : "");
}

/* ---------- wood ---------- */

export interface WoodParams {
  early: string;
  late: string;
  rough: number;
  clearcoat: number;
}

export interface Grain {
  pith: [number, number, number];
  dir: [number, number, number];
  ring: number;
  contrast?: number;
  pores?: number;
  relief?: number;
  // Opt-in: the species' own figure on top of the rings, the same whatever the pith. `oak`: straight streaks along
  // the grain (the quarter-sawn look), big pores as dark dashed lines and thin pale (less stained) ray flecks
  // crossing the grain; `beech`: the pores vanish and dense 1-2 mm dark ray flecks show along the grain. `streaks`
  // (oak) and `flecks` scale those (1 when left out); `pores` still scales how dark pores and flecks are. Replaces
  // the default rays.
  // `rays` (oak): the flecks become long thin crisp pale lines instead: `length` (cm) of the pieces, `angle` (deg)
  // turned from square across the grain, `crisp` (0-1) how sharp they stay once they are finer than a pixel (1:
  // drawn by coverage at full strength, 0: faded out as the default flecks), `width` (cm, 0.024 when left out;
  // wider for broad flakes). `flecks` still sets their paleness. `ringPores` (oak, 0-1): the pores follow the
  // rings' spring wood (dark dashed ring lines) instead of the streaks. `fleckColor` (oak, opt-in): the flecks' and
  // rays' own colour (hex, the same on every wood finish) instead of the pale stained wood (1.3 x the earlywood).
  figure?: {
    wood: "oak" | "beech";
    streaks?: number;
    flecks?: number;
    rays?: { length: number; angle?: number; crisp?: number; width?: number };
    ringPores?: number;
    fleckColor?: string;
  };
  // Opt-in: rays measured by true arc length round the pith, so they show as dashes along the grain. Without it a
  // side-grain blank (pith far off, as `hat.grain`) draws them as ticks across the grain.
  rays?: "along";
  // Opt-in: broad lighter and darker patches where the stain took unevenly, `size` cm across (three times that
  // along the grain), `strength` the tone swing between them (0.3: about +-15 %). Opt-in `edge` (0-1): how crisp the
  // patches' edges are (0, left out: soft clouds; 1: sharp-edged patches), with a finer octave breaking them up.
  mottle?: { strength: number; size: number; edge?: number };
  // Opt-in: the glue line of a blank glued from boards, a dark line `width` cm wide (0.05) where the flat glue plane
  // cuts the turning, `dark` (0-1, 0.5) how dark. The plane stands parallel to the axis, its normal `angle` degrees
  // round from the front towards +x, `offset` cm from the axis (0: through it): seen from the front a plane off the
  // axis shows one line, at the azimuth where r * cos(azimuth - angle) = offset, moving round as the radius shrinks.
  seam?: { angle: number; offset?: number; width?: number; dark?: number };
}

export interface WoodMaterial extends THREE.MeshPhysicalMaterial {
  userData: { uniforms: WoodUniforms; envI?: number };
}

// Turned wood: the growth rings are solid (distance from a pith line, computed in object space), so the turning
// shows what the real piece does: near-vertical lines on the neck and elongated bullseyes where the bulb passes
// closest to the pith. Fine fibre streaks and pores run along the grain, oak rays cross it.
// `pieces`: the grain field is read from each vertex's `kitWoodP` attribute (m) instead of its position, so every
// piece of a built frame (Lantern wood) carries its own field along its own length.
export function woodMaterial(f: WoodParams, grain: Grain, pieces = false): WoodMaterial {
  const m = new THREE.MeshPhysicalMaterial({ roughness: f.rough, clearcoat: f.clearcoat, clearcoatRoughness: 0.38 }) as WoodMaterial;
  const u: WoodUniforms = {
    uEarly: { value: new THREE.Color(f.early) },
    uLate: { value: new THREE.Color(f.late) },
    uPith: { value: new THREE.Vector3(...grain.pith) },
    uGrain: { value: new THREE.Vector3(...grain.dir).normalize() },
    uRing: { value: grain.ring },
    uRings: { value: grain.contrast ?? 0.38 },
    uPores: { value: grain.pores ?? 1 },
    uRelief: { value: grain.relief ?? 1 },
    uFigure: { value: grain.figure ? (grain.figure.wood === "oak" ? 1 : 2) : 0 },
    uStreaks: { value: grain.figure?.streaks ?? 1 },
    uFlecks: { value: grain.figure?.flecks ?? 1 },
    uRaysAlong: { value: +(grain.rays === "along") },
    uMottle: { value: new THREE.Vector2(grain.mottle?.strength ?? 0, grain.mottle?.size ?? 1) },
    uRayLine: {
      value: new THREE.Vector4(
        grain.figure?.rays?.length ?? 0,
        THREE.MathUtils.degToRad(grain.figure?.rays?.angle ?? 0),
        grain.figure?.rays?.crisp ?? 1,
        (grain.figure?.rays?.width ?? 0.024) / 2
      ),
    },
    uRingPores: { value: grain.figure?.ringPores ?? 0 },
    uMottleEdge: { value: grain.mottle?.edge ?? 0 },
    uFleck: { value: new THREE.Color(grain.figure?.fleckColor ?? "#ffffff") },
    uSeam: {
      value: new THREE.Vector4(
        THREE.MathUtils.degToRad(grain.seam?.angle ?? 0),
        grain.seam?.offset ?? 0,
        grain.seam?.width ?? 0.05,
        grain.seam?.dark ?? 0.5
      ),
    },
  };
  // opt-in parts compiled in only when asked, so the other woods' shader stays as it was
  const edge = !!grain.mottle?.edge;
  const seam = !!grain.seam;
  const fleck = !!grain.figure?.fleckColor;
  m.userData.uniforms = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      (pieces ? "attribute vec3 kitWoodP;\n" : "") +
      "varying vec3 vLocal;\n" +
      s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nvLocal = ${pieces ? "kitWoodP" : "position"} * 100.;`);
    s.fragmentShader =
      (edge ? "#define KIT_MOTTLE_EDGE\nuniform float uMottleEdge;\n" : "") +
      (seam ? "#define KIT_WOOD_SEAM\nuniform vec4 uSeam;\n" : "") +
      (fleck ? "#define KIT_FLECK_COLOR\nuniform vec3 uFleck;\n" : "") +
      "varying vec3 vLocal;\nuniform vec3 uEarly, uLate, uPith, uGrain;\nuniform float uRing, uRings, uPores, uRelief, uFigure, uStreaks, uFlecks, uRaysAlong;\nuniform vec2 uMottle;\nuniform vec4 uRayLine;\nuniform float uRingPores;\n" +
      NOISE +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `
          vec3 p = vLocal, r = p - uPith;
          float along = dot(r, uGrain);
          vec3 radial = r - along * uGrain;
          float rho = length(radial);
          // rings wander: a broad sway plus a finer wobble, so neighbouring rings are never quite parallel
          float d = rho + (fbm(p * .16) - .5) * .5 + (fbm(p * .7 + 9.) - .5) * .12 + .08 * sin(along * .45);
          // growth differs from year to year: rings of uneven width
          d += uRing * .6 * n3(vec3(d / uRing * .5, 0., 0.));
          float ring = fract(d / uRing), year = floor(d / uRing);
          // latewood darkens gradually through the year; the boundary is the sharp step to next spring's wood
          // pores (dashes ~.8 x .15 mm), rays and fibres are finer than a pixel from most viewpoints, where they only
          // alias (shimmer, visible pixels on phones): each fades to its average as the pixel footprint (cm) grows.
          // The rings themselves get close to that from afar, so the latewood edge widens and then fades out too.
          float fw = length(fwidth(p));
          float late = smoothstep(.3, .97, ring) * (1. - smoothstep(1. - max(.03, fw / uRing), 1., ring)) * (.45 + .55 * n3(vec3(year * 3.1)));
          late = mix(late, .25, smoothstep(.6, 1.2, fw / uRing));
          // the spring wood opens with a band of pores: the ring reads as rows of short dashes, not a drawn line
          float zone = 1. - smoothstep(.04, .3, ring);
          float dens = zone * (.45 + .55 * n3(along * 1.5 * uGrain + radial * 6.)) + .15;
          float fibre = mix(fbm(along * .35 * uGrain + radial * 9.), .47, smoothstep(.03, .09, fw));
          float pore = mix(smoothstep(.62, .78, n3(along * 12. * uGrain + radial * 60.)) * dens * 1.6, dens * .25, smoothstep(.008, .03, fw));
          // oak rays: thin sheets fanning out from the pith, a few mm tall along the grain; where the turning cuts
          // them they show as short ticks across the grain
          vec3 e1 = normalize(cross(uGrain, abs(uGrain.z) < .9 ? vec3(0., 0., 1.) : vec3(1., 0., 0.))), e2 = cross(uGrain, e1);
          float arc = atan(dot(radial, e2), dot(radial, e1));
          // angle * rho is no arc length where the angle is far from zero: moving outwards changes it too, so the
          // ticks stretch across the grain. The true arc: angle times a 1 cm band's radius (each band offset).
          float band = floor(rho), arcT = arc * (band + .5) + band * 7.31;
          arc *= rho;
          float ray = mix(smoothstep(.66, .82, n3(vec3((uRaysAlong > .5 ? arcT : arc) * 28., along * 1.6, rho * 2.5))), .1, smoothstep(.012, .04, fw));
          // broad streaks along the grain, patches the oil soaked into unevenly, and a drift between golden and
          // redder wood across the piece
          float figure = n3(along * .12 * uGrain + radial * 1.2 + 11.), oil = fbm(p * .5 + 5.);
          float tone = (.9 + .2 * fbm(p * .18 + 3.)) * (.94 + .12 * figure);
          vec3 c = mix(uEarly, uLate, late * uRings) * (.9 + .2 * fibre) * mix(vec3(1.03, 1., .92), vec3(.97, 1., 1.08), fbm(p * .25 + 17.));
          // Grain figure, opt-in, drawn the same whatever the pith (the photos' turnings read quarter-sawn). Oak:
          // straight streaks along the grain (bundles of fibre a few mm wide, many cm long), its big earlywood pores
          // as dark dashes ~1 x .2 mm in lines, and thin pale ray flecks ~6 mm long crossing the grain. Beech: diffuse
          // pores that don't show, and dense dark ray flecks 1-2 mm long along the grain.
          if (uFigure > .5) {
            if (uFigure < 1.5) {
              float st = mix(fbm(along * .03 * uGrain + radial * 7. + 23.), .47, smoothstep(.04, .12, fw));
              c *= 1. + (st - .47) * .8 * uStreaks;
              float lines = .25 + .75 * smoothstep(.3, .7, n3(along * .2 * uGrain + radial * 14. + 41.));
              float figPore = mix(smoothstep(.6, .8, n3(along * 10. * uGrain + radial * 60.)) * lines * 1.8, lines * .35, smoothstep(.012, .04, fw));
              pore = uRingPores > 0. ? mix(figPore, pore, uRingPores) : figPore;
              // the rays take less stain: pale golden lines, a ~.2 mm band round one level of a field that changes
              // fast along the grain and slowly across it (its width from the field's slope per cm), broken into
              // pieces a few mm to a cm long
              float fl;
              if (uRayLine.x > 0.) {
                // long rays: the same level line, in axes turned by the angle (a across the lines, b along them),
                // slow along b so the lines run straight for the length. A pixel wider than the ~.2 mm line draws
                // it by its coverage (crisp), or fades it to its average as the short flecks do.
                vec3 ra = cos(uRayLine.y) * uGrain + sin(uRayLine.y) * e1, rb = cos(uRayLine.y) * e1 - sin(uRayLine.y) * uGrain;
                float ru = dot(r, ra), rw = dot(r, rb), rv = dot(r, e2), L = uRayLine.x;
                float rn = n3(vec3(ru * 6., rw * .5 / L, rv * .5) + 61.), dd = abs(rn - .5) / max(fwidth(rn) / max(fw, 1e-4), 1e-4);
                float W = max(uRayLine.w, fw * .5);
                float crisp = (1. - smoothstep(W * .7, W * 1.3, dd)) * uRayLine.w / W;
                float soft = mix(1. - smoothstep(.012, .025, dd), .06, smoothstep(.015, .05, fw));
                fl = mix(soft, crisp, uRayLine.z) * smoothstep(.3, .5, n3(vec3(ru * 2., rw / L, rv / L) + 7.));
              } else {
                float rn = n3(along * 3. * uGrain + radial * .5 + 61.), slope = fwidth(rn) / max(fw, 1e-4);
                fl = (1. - smoothstep(.012 * slope, .025 * slope, abs(rn - .5))) * smoothstep(.3, .55, n3(along * .8 * uGrain + radial * .9 + 7.));
                fl = mix(fl, .06, smoothstep(.015, .05, fw));
              }
              #ifdef KIT_FLECK_COLOR
                c = mix(c, uFleck, min(fl * .6 * uFlecks, 1.));
              #else
                c = mix(c, uEarly * 1.3, min(fl * .6 * uFlecks, 1.));
              #endif
              ray = 0.;
            } else {
              pore *= .4;
              ray = mix(smoothstep(.7, .84, n3(along * 5. * uGrain + radial * 20. + 61.)), .1, smoothstep(.03, .09, fw)) * uFlecks;
            }
          }
          // opt-in stain mottle: the paler patches read more golden, the darker ones richer
          if (uMottle.x > 0.) {
            #ifdef KIT_MOTTLE_EDGE
              // crisp-edged patches: a finer octave breaks their outline up, the edge kept at least a pixel wide
              vec3 mq = along / (3. * uMottle.y) * uGrain + radial / uMottle.y + 31.;
              float mf = fbm(mq) + .12 * uMottleEdge * (n3(mq * 4.3 + 5.) - .5);
              float mw = mix(.225, .025, uMottleEdge) + fwidth(mf);
              float mt = smoothstep(.475 - mw, .475 + mw, mf) - .5;
            #else
              float mt = smoothstep(.25, .7, fbm(along / (3. * uMottle.y) * uGrain + radial / uMottle.y + 31.)) - .5;
            #endif
            c *= 1. + mt * uMottle.x * vec3(.9, 1., 1.15);
          }
          #ifdef KIT_WOOD_SEAM
          {
            // the glue line: where the glue plane cuts the surface, box-filtered over the pixel; it fades where the
            // plane runs nearly along the surface (it would smear into a broad band)
            vec2 sn = vec2(sin(uSeam.x), cos(uSeam.x));
            float sd = abs(dot(p.xz, sn) - uSeam.y), sw = max(fwidth(sd), 1e-4);
            float sl = (1. - smoothstep(uSeam.z * .5 - sw * .5, uSeam.z * .5 + sw * .5, sd)) * min(uSeam.z / sw, 1.);
            sl *= 1. - smoothstep(.85, .97, abs(dot(normalize(p.xz + 1e-5), sn)));
            c = mix(c, uLate * .45, uSeam.w * sl);
          }
          #endif
          diffuseColor.rgb = mix(c, uLate * .6, (pore * .32 + ray * .4) * uPores) * tone;
          // rays are dense and polish glossier than the open spring wood
          float woodRough = late * .04 + (pore * .2 - ray * .1) * uPores + (oil - .5) * .16;
          // the wood's own relief (cm, then m): open pores sink, fibres stand up a little, sanding takes the soft
          // spring wood a little lower than the dense latewood (a ripple along each ring that shows in the highlight;
          // smooth, since a step at the ring boundary reads as a pale stitched line in the liner's grazing light),
          // and a hand-sanded turning is never quite true, so the highlight breaks up instead of sliding like plastic
          // (deeper pores catch the liner's grazing light on their upper rims: pale nicks at night)
          float woodH = (-pore * .0012 + (fibre - .47) * .004 + ray * .001) * uPores
            + ((.5 - .5 * cos(6.2832 * ring)) * .002 + (fbm(p * .9 + 2.) - .5) * .016) * uRelief;
          woodH *= .01;
        `
        )
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + woodRough, 0., 1.);")
        // bump from the screen-space derivatives of the height (as three's bump map does); the clearcoat keeps the
        // unperturbed normal
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          #include <normal_fragment_maps>
          {
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
            vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
            float det = dot(sx, R1);
            normal = normalize(abs(det) * normal - sign(det) * (dFdx(woodH) * R1 + dFdy(woodH) * R2));
          }
        `
        );
  };
  m.customProgramCacheKey = () => "wood" + (edge ? "-edge" : "") + (seam ? "-seam" : "") + (fleck ? "-fleck" : "") + (pieces ? "-pieces" : "");
  return m;
}

/* ---------- fabric ---------- */

export interface FabricOptions extends Partial<LinenSet> {
  color: string;
  transmission: number;
  sheen?: string;
  side?: THREE.Side;
  inward?: boolean;
  // how much darker the glow reads seen edge-on (0.3 when left out); pleated walls raise it so the faces turned away
  // from the eye band dark between the ones facing it
  facing?: number;
  // smooth fine fabric (ShadeSpec fabric): no maps, silkier sheen
  smooth?: boolean;
  // light that gets through undyed (ShadeSpec glowLeak)
  leak?: { amount: number; color?: string };
}

export interface FabricMaterial extends THREE.MeshPhysicalMaterial {
  userData: { uniforms: FabricUniforms; envI?: number };
}

// Backlit fabric: besides the usual reflection, the shade glows with the light it transmits. The glow is
// computed per pixel from the lamp position (inverse square, cosine), so it falls off naturally towards the
// rims, and thin spots of the weave let more light through than the threads.
export function fabricMaterial(o: FabricOptions): FabricMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    color: o.color,
    roughness: 0.92,
    sheen: 1,
    sheenColor: new THREE.Color(o.sheen || "#fff8ec"),
    sheenRoughness: 0.75,
    map: o.map,
    normalMap: o.normalMap,
    roughnessMap: o.roughnessMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    side: o.side || THREE.FrontSide,
  }) as FabricMaterial;
  if (o.smooth) {
    m.color.multiplyScalar(LINEN_MEAN);
    m.roughness = 0.72;
    // less sheen than linen's fuzz, in the fabric's own colour: near-white grazing light turned dark shades (a red
    // paper) pink
    m.sheen = 0.4;
    m.sheenColor.copy(m.color);
    // matte paper and fine cloth reflect little of the room: full F0 greyed the red paper's faces
    m.specularIntensity = 0.35;
    m.sheenRoughness = 0.45;
  }
  const u: FabricUniforms = {
    uLamp: { value: new THREE.Vector3() },
    uLampI: { value: 0 },
    uLampColor: { value: new THREE.Color() },
    uT: { value: o.transmission },
    uFlip: { value: o.inward ? 1 : -1 },
  };
  m.userData.uniforms = u;
  // the undyed light comes the direct way, unevened by the bounces inside, and mostly straight on (a lobe round the
  // light-to-eye line): it peaks where the wall is nearest the light and the light stands behind it
  const lc = o.leak && new THREE.Color(o.leak.color ?? "#ffffff").multiplyScalar(o.leak.amount);
  const leak = lc && [lc.r, lc.g, lc.b].map((v) => v.toFixed(5)).join(", ");
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    skipLocal(s);
    s.vertexShader =
      "varying vec3 vWPos, vWNrm;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.)).xyz;\nvWNrm = normalize(mat3(modelMatrix) * objectNormal);"
      );
    s.fragmentShader =
      "varying vec3 vWPos, vWNrm;\nuniform vec3 uLamp, uLampColor;\nuniform float uLampI, uT, uFlip;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `
        #include <emissivemap_fragment>
        {
          vec3 toL = uLamp - vWPos;
          // light bounces around inside the shade many times before it gets through, which evens out the
          // inverse square of the direct path
          float d2 = mix(max(dot(toL, toL), 1e-5), .0025, .7);
          float c = max(dot(normalize(toL), uFlip * vWNrm), 0.);
          float weave = 1.;
          #ifdef USE_ROUGHNESSMAP
            // how much of the light the threads block (R of the roughness map, see tools/make-linen.py),
            // normalised to the tile's mean so the overall glow doesn't depend on the weave
            weave = (1. - .45 * texture2D(roughnessMap, vRoughnessMapUv).r) / (1. - .45 * ${LINEN_DENSITY});
          #endif
          // the fabric filters what it lets through, more strongly than what it reflects (light scatters through
          // several fibres), so the glow is a warmer version of its colour; seen edge-on it reads darker
          ${o.facing === undefined ? "float facing = .7 + .3 * saturate(dot(normal, normalize(vViewPosition)));" : `float facing = ${(1 - o.facing).toFixed(3)} + ${o.facing.toFixed(3)} * saturate(dot(normal, normalize(vViewPosition)));`}
          totalEmissiveRadiance += uLampColor * pow(diffuse, vec3(1.5)) * uLampI * (.35 + .65 * c) / d2 * uT * weave * facing * RECIPROCAL_PI;
          ${leak ? `totalEmissiveRadiance += uLampColor * vec3(${leak}) * uLampI * c * (.3 + .7 * pow(saturate(dot(normalize(-toL), normalize(cameraPosition - vWPos))), 8.)) / max(dot(toL, toL), 4e-4) * uT * weave * facing * RECIPROCAL_PI;` : ""}
        }
      `
      );
  };
  m.customProgramCacheKey = () => "fabric" + (o.map ? 1 : 0) + (o.facing === undefined ? "" : `-f${o.facing}`) + (leak ? `-l${leak}` : "");
  return m;
}

// Dark rib lines (ShadeSpec pleats ribs) on a pleated wall whose geometry carries `kitRib`, each point's distance (cm)
// across its face from the rib's fold: a line `width` cm wide darkening the fabric by `day` and blocking `night` of its glow
export function ribbed(m: FabricMaterial, ribs: { width: number; day: number; night: number }) {
  const u = { uRibW: { value: ribs.width }, uRibDay: { value: ribs.day }, uRibNight: { value: ribs.night } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute float kitRib;\nvarying float vRib;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvRib = kitRib;");
    s.fragmentShader =
      "uniform float uRibW, uRibDay, uRibNight;\nvarying float vRib;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\nfloat kitRibA = max(fwidth(vRib), 1e-4);\nfloat kitRibL = 1. - smoothstep(uRibW * .5 - kitRibA * .5, uRibW * .5 + kitRibA * .5, vRib);\ndiffuseColor.rgb *= 1. - uRibDay * kitRibL;"
        )
        .replace("#include <lights_physical_fragment>", "totalEmissiveRadiance *= 1. - uRibNight * kitRibL;\n#include <lights_physical_fragment>");
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-ribs";
}

// A moulded relief (Relief) on a shell whose geometry carries `kitRelief`, how far each point is into a hollow (0-1):
// the glow brighter there by up to `night`, the wall thinner
export function reliefGlow(m: FabricMaterial, night: number) {
  const u = { uRelNight: { value: night } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute float kitRelief;\nvarying float vRelief;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvRelief = kitRelief;");
    s.fragmentShader =
      "uniform float uRelNight;\nvarying float vRelief;\n" +
      s.fragmentShader.replace("#include <lights_physical_fragment>", "totalEmissiveRadiance *= 1. + uRelNight * vRelief;\n#include <lights_physical_fragment>");
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-relief";
}

// Opal (milky acrylic or glass): the fabric's glow from the lamp inside, without the weave, on a smooth, fairly glossy
// white instead of matte cloth. `rough` makes it satin (that roughness, no clearcoat), `tint` its colour (OpalShell).
export function opalMaterial(transmission: number, inward = false, rough?: number, tint?: string) {
  const m = fabricMaterial({ color: tint ?? "#f3f1ec", transmission, inward });
  m.sheen = 0;
  m.roughness = rough ?? 0.3;
  m.clearcoat = rough === undefined ? 0.6 : 0;
  m.clearcoatRoughness = 0.08;
  return m;
}

// Basket weave (ShadeSpec weave), drawn in the shader from the wall's uv (`repeat` pitches around and along). Ribbon
// and hole coverage are box-filtered over the pixel analytically, so from afar the grid fades to its mean instead of
// shimmering or beating into moire; the relief, the shade under crossing ribbons and the fibres fade out sooner.
const HOLE_DAY = 0.35; // the liner seen through a hole by day, shaded by the ribbons round it
const RIBBON_T = 0.6; // light a ribbon lets through against a hole; crossings let through half of that again
// the colour of what a ribbon lets through, linear; crossings (two layers) filter it twice. Fixed, not the ribbon's
// day colour: both photos' ribbons glow the same orange whatever their tint by day (Kamelya cream, Lila greenish)
const RIBBON_GLOW = [1, 0.7, 0.38] as const;
export type WeaveNight = { open?: number; ribbon?: number };
const glowLum = (k: number) => 0.2126 * RIBBON_GLOW[0] ** k + 0.7152 * RIBBON_GLOW[1] ** k + 0.0722 * RIBBON_GLOW[2] ** k;
const WEAVE = /* glsl */ `
  uniform vec2 uWvRep;
  uniform float uWvW, uWvWn, uWvRibT, uWvGlowK;
  varying vec2 vWvUv;
  const vec3 kitWvGlow = vec3(${RIBBON_GLOW.map((v) => v.toFixed(3)).join(", ")});
  // ribbons uWvW wide centred on whole numbers: the pulse train's integral, and its mean over a footprint fw
  float wvI(float x, float w) { float y = x + .5; return floor(y) * w + clamp(fract(y) - .5 + w * .5, 0., w); }
  float wvStrip(float x, float fw, float w) { return (wvI(x + fw * .5, w) - wvI(x - fw * .5, w)) / fw; }
  // height of the weave (0 in the holes, 1 on a ribbon going over another): flat ribbons with rounded edges, rising
  // over the crossing ribbons of one parity and dipping under the others (plain weave)
  float wvH(vec2 p) {
    vec2 d = abs(fract(p + .5) - .5) / (uWvW * .5), id = floor(p + .5);
    vec2 prof = 1. - smoothstep(.6, 1., d);
    float hH = prof.y * (.6 + .4 * cos(3.14159265 * (p.x + id.y)));
    float hV = prof.x * (.6 - .4 * cos(3.14159265 * (p.y + id.x)));
    return max(hH, hV);
  }
#ifdef KIT_WEAVE_IRR
  // Irregular ribbons (ShadeSpec weave irregular: jitter, wave, fray). Ribbon i of one direction sits near i, shifted
  // by its own amount and meandering along its length (a, the other coordinate), its width varying per ribbon and
  // along it, its two edges ragged. Coverage of the pixel's footprint (fw across, fa along) by the three nearest
  // ribbons, exact while the footprint is under a pitch, then the mean. q: x warped so the nearest ribbon is the
  // regular grid's (centred on its integer, uWvW wide; clamped half a pitch either side), for the relief and the
  // over/under pattern.
  uniform vec3 uWvIrr;
  float wvIrr(float x, float a, float fw, float fa, float axis, float W, out float q) {
    float i0 = floor(x + .5), cov = 0., best = 1e9, bi = i0, bc = i0, bw = W;
    float ragged = uWvIrr.z * .09 * (1. - smoothstep(.04, .14, fa));
    for (int k = -1; k <= 1; k++) {
      float i = i0 + float(k);
      float hx = h3(vec3(i + .37, axis + 1.3, 7.1)), hy = h3(vec3(i + .71, axis + 2.9, 3.3));
      float c = i + uWvIrr.x * .32 * (hx - .5) + uWvIrr.y * .3 * (n3(vec3(i * 3.7, a * .3, axis * 5.)) - .5);
      float w = W * (1. + uWvIrr.x * .9 * (hy - .5)) * (1. + uWvIrr.y * .7 * (n3(vec3(i * 5.1 + 9., a * .8, axis * 5. + 2.)) - .5));
      float lo = c - w * .5 + ragged * (n3(vec3(i * 2.3, a * 6., axis + 3.)) - .5);
      float hi = c + w * .5 + ragged * (n3(vec3(i * 2.3 + 5., a * 6., axis + 4.)) - .5);
      cov += max(0., min(x + fw * .5, hi) - max(x - fw * .5, lo)) / fw;
      float dn = abs(x - c) / (w * .5);
      if (dn < best) { best = dn; bi = i; bc = c; bw = w; }
    }
    q = bi + clamp((x - bc) * uWvW / bw, -.5, .5);
    return mix(min(cov, 1.), W, smoothstep(.35, .7, fw));
  }
#endif
`;

export function woven(m: FabricMaterial, repeat: [number, number], open: number, irregular?: { jitter?: number; wave?: number; fray?: number }, night?: WeaveNight) {
  const w = 1 - open;
  const c = m.color;
  const target = 0.2126 * c.r ** 1.5 + 0.7152 * c.g ** 1.5 + 0.0722 * c.b ** 1.5;
  // the glow's weave (WeaveNight), the day's when left out
  const nOpen = night?.open ?? open;
  const nW = 1 - nOpen;
  const ribT = night?.ribbon ?? RIBBON_T;
  // the glow's mean, normalised to the plain fabric's (pow(diffuse, 1.5)) so the spec's transmission keeps its meaning
  const mean = nOpen * nOpen * 0.97 + 2 * nW * nOpen * ribT * glowLum(1) + nW * nW * ribT * 0.5 * glowLum(2);
  const u = {
    uWvRep: { value: new THREE.Vector2(...repeat) },
    uWvW: { value: w },
    uWvWn: { value: nW },
    uWvRibT: { value: ribT },
    uWvGlowK: { value: target / mean },
    uWvIrr: { value: new THREE.Vector3(irregular?.jitter ?? 0, irregular?.wave ?? 0, irregular?.fray ?? 0) },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = "varying vec2 vWvUv;\n" + s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvWvUv = uv;");
    s.fragmentShader =
      (irregular ? "#define KIT_WEAVE_IRR\n" : "") +
      (night ? "#define KIT_WEAVE_NIGHT\n" : "") +
      NOISE +
      WEAVE +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `
          #include <color_fragment>
          vec2 wvP = vWvUv * uWvRep, wvFw = max(fwidth(wvP), vec2(.01));
          #ifdef KIT_WEAVE_IRR
            vec2 wvQ;
            float wvX = wvIrr(wvP.x, wvP.y, wvFw.x, wvFw.y, 0., uWvW, wvQ.x), wvY = wvIrr(wvP.y, wvP.x, wvFw.y, wvFw.x, 1., uWvW, wvQ.y);
            #ifdef KIT_WEAVE_NIGHT
              vec2 wvQn;
              float wvXn = wvIrr(wvP.x, wvP.y, wvFw.x, wvFw.y, 0., uWvWn, wvQn.x), wvYn = wvIrr(wvP.y, wvP.x, wvFw.y, wvFw.x, 1., uWvWn, wvQn.y);
            #endif
            wvP = wvQ;
          #else
            float wvX = wvStrip(wvP.x, wvFw.x, uWvW), wvY = wvStrip(wvP.y, wvFw.y, uWvW);
            #ifdef KIT_WEAVE_NIGHT
              float wvXn = wvStrip(wvP.x, wvFw.x, uWvWn), wvYn = wvStrip(wvP.y, wvFw.y, uWvWn);
            #endif
          #endif
          float wvHole = (1. - wvX) * (1. - wvY), wvCross = wvX * wvY;
          #ifdef KIT_WEAVE_NIGHT
            float wvHoleN = (1. - wvXn) * (1. - wvYn), wvCrossN = wvXn * wvYn;
          #else
            float wvHoleN = wvHole, wvCrossN = wvCross;
          #endif
          // close detail, faded out before it gets finer than about three pixels
          float wvNear = 1. - smoothstep(.12, .35, max(wvFw.x, wvFw.y));
          vec2 wvId = floor(wvP + .5), wvD = abs(fract(wvP + .5) - .5) / (uWvW * .5);
          float wvTop = step(cos(3.14159265 * (wvP.x + wvId.y)) - cos(3.14159265 * (wvP.y + wvId.x)), 0.);
          wvTop = wvD.y > 1. ? 1. : wvD.x > 1. ? 0. : wvTop; // 1: the vertical ribbon is on top
          float wvAcross = mix(wvP.y, wvP.x, wvTop), wvAlong = mix(wvP.x, wvP.y, wvTop), wvRib = mix(wvId.y, wvId.x, wvTop);
          // ribbons differ a little in tone; fibres run along each; a ribbon dips into shade under its neighbour
          float wvShade = (.94 + .12 * h3(vec3(wvRib, wvTop, 3.))) * (.86 + .28 * n3(vec3(wvAcross * 9., wvAlong * .8, wvRib)));
          wvShade *= .84 + .16 * smoothstep(.15, .9, wvH(wvP));
          #ifdef KIT_WEAVE_IRR
            // frayed paper: fine fibre streaks along the ribbon, lighter and darker
            wvShade *= 1. + uWvIrr.z * .5 * (n3(vec3(wvAcross * 24., wvAlong * 2., wvRib + 4.)) - .5);
          #endif
          wvShade = mix(.91, wvShade, wvNear);
          #ifdef KIT_WEAVE_NIGHT
            // thin paper lets light through unevenly: the fibre streaks show in the glow, more strongly than by day
            float wvFib = pow(wvShade / .91, 3.);
          #else
            float wvFib = 1.;
          #endif
          diffuseColor.rgb *= mix(${HOLE_DAY.toFixed(2)}, wvShade, 1. - wvHole);
          `
        )
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          #include <normal_fragment_maps>
          {
            // the relief's slope along the uv, carried onto the surface by the uv's frame (as three's normal maps)
            float e = .02, h0 = wvH(wvP);
            vec2 g = vec2(wvH(wvP + vec2(e, 0.)) - h0, wvH(wvP + vec2(0., e)) - h0) / e;
            vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition);
            vec2 st0 = dFdx(wvP), st1 = dFdy(wvP);
            vec3 q1p = cross(q1, normal), q0p = cross(normal, q0);
            vec3 T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
            float sT = inversesqrt(max(dot(T, T), 1e-20)), sB = inversesqrt(max(dot(B, B), 1e-20));
            normal = normalize(normal - .12 * wvNear * (g.x * T * sT + g.y * B * sB));
          }
          `
        )
        // the holes take no sheen of their own: the sheen is the ribbons' fibres
        .replace(
          "#include <lights_physical_fragment>",
          `#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nmaterial.sheenColor *= mix(${HOLE_DAY.toFixed(2)}, 1., 1. - wvHole);\n#endif`
        )
        // the glow: near white through the holes (the liner alone), warm through a ribbon, darker where two cross
        .replace(
          "pow(diffuse, vec3(1.5))",
          `uWvGlowK * (wvHoleN * vec3(1., .97, .94) + ((1. - wvHoleN - wvCrossN) * uWvRibT * kitWvGlow + wvCrossN * uWvRibT * .5 * kitWvGlow * kitWvGlow) * wvFib)`
        );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-woven" + (irregular ? "-irr" : "") + (night ? "-night" : "");
}

// Clear glass (KitSpec glass): thin, no refraction, blended over the frame as the scene's wine glasses are
// (transmission's pass has no transparent objects in it). It adds what it reflects of the probe and darkens what is
// behind it a little, more towards the silhouette, where the eye looks along the wall. At night the lamp's light
// caught in the wall shows along it, strongest where the wall is seen edge-on. Both faces of each wall draw.
// `frost` (0-1, GlassPart) makes it frosted: each face a rough milky white layer of that opacity over what is behind,
// lit by the room only (no wall glow: Wolf's button sits above the hat).
export function glassMaterial(glow: number, frost = 0) {
  const m = new THREE.MeshPhysicalMaterial({
    color: frost ? "#eeece6" : "#000000",
    roughness: frost ? 0.5 : 0.03,
    ior: 1.5,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  }) as FabricMaterial;
  m.userData.envI = 1;
  const u: FabricUniforms = {
    uLamp: { value: new THREE.Vector3() },
    uLampI: { value: 0 },
    uLampColor: { value: new THREE.Color() },
    uGlow: { value: frost ? 0 : glow },
  };
  m.userData.uniforms = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "varying vec3 vWPos;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader =
      "varying vec3 vWPos;\nuniform vec3 uLamp, uLampColor;\nuniform float uLampI, uGlow;\n" +
      s.fragmentShader
        // frosted glass is lit, so like the lamp's other parts it takes no light from the viewer's local lights
        .replace("#include <lights_fragment_begin>", frost ? NO_LOCAL : "#include <lights_fragment_begin>")
        // it mirrors the room, the table and the lit lamp through the probe, not the LED inside it
        .replace("reflectedLight.directSpecular + reflectedLight.indirectSpecular", "reflectedLight.indirectSpecular")
        .replace(
          "#include <opaque_fragment>",
          /* glsl */ `
          #include <opaque_fragment>
          float grazing = 1. - saturate(abs(dot(normal, normalize(vViewPosition))));
          float edge = pow(grazing, 5.);
          ${frost ? `float a = ${frost.toFixed(3)} + ${(1 - frost).toFixed(3)} * edge;
          gl_FragColor.rgb *= a;` : "gl_FragColor.rgb *= 1. + edge;"}
          vec3 toL = uLamp - vWPos;
          gl_FragColor.rgb += uLampColor * uLampI * uGlow * (.015 + grazing * grazing * grazing) / max(dot(toL, toL), 4e-4);
          gl_FragColor.a = ${frost ? "a" : ".015 + .35 * edge"};
        `
        );
  };
  m.customProgramCacheKey = () => "kit-glass" + frost;
  return m;
}

// Ribbed clear glass (GlassPart rods / flutes), each rib a lens. The ray is refracted in at the fragment's own face,
// carried through the glass and refracted out: rods out of the rod's true cylinder (attributes aAxP / aAxD: a point
// on the rod's axis and its direction), a fluted wall's front out of its smooth inner face, its back wall (`back`,
// drawn from inside, BackSide) in through the inner face and out of the rib. What leaves bent well off the eye's ray
// shows the probe (the room and table, inverted and squeezed; the viewer hands this glass a capture without the
// strip-light cards, which through it read as chrome); what leaves nearly straight lets the frame behind through (the
// gaps' background, the far ribs, black holders), so the parts behind still show. Total internal reflection in a rib reads dark. `pass` "back" draws only the far half of the rods
// (or the back wall), "front" the near half; the back mesh is added first, so with the same bounds it draws first.
// Night: rods carry the LED's light down from the cap and glow along their edges and core, brightest at their ends
// (`glow`, `ends`); a fluted wall catches the lamp's light along its ribs as plain glass does.
export function ribbedGlassMaterial(o: { rods: boolean; front: boolean; glow: number; ends: number; y0: number; y1: number; rodR?: number; frost?: number }) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#000000",
    roughness: 0.03,
    ior: 1.5,
    side: !o.rods && !o.front ? THREE.BackSide : THREE.FrontSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  }) as FabricMaterial;
  m.userData.envI = 1;
  const u: FabricUniforms = {
    uLamp: { value: new THREE.Vector3() },
    uLampI: { value: 0 },
    uLampColor: { value: new THREE.Color() },
    uGlow: { value: o.glow },
    uEnds: { value: o.ends },
    uSpan: { value: new THREE.Vector2(o.y0, o.y1) },
    uRodR: { value: o.rodR ?? 0 },
  };
  m.userData.uniforms = u;
  const frost = o.frost ?? 0;
  const defs = (o.rods ? "#define RODS\n" : "") + (o.front ? "#define FRONT\n" : "");
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      defs +
      "varying vec3 vWPos, vAxP, vAxD, vRad;\nvarying float vAlong, vRodR;\nuniform vec2 uSpan;\nuniform float uRodR;\n#ifdef RODS\nattribute vec3 aAxP, aAxD;\n#endif\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        /* glsl */ `#include <project_vertex>
        vWPos = (modelMatrix * vec4(transformed, 1.)).xyz;
        vAlong = (position.y - uSpan.x) / (uSpan.y - uSpan.x);
        vRad = normalize(mat3(modelMatrix) * vec3(position.x, 0., position.z));
        vAxD = normalize(mat3(modelMatrix) * vec3(0., 1., 0.));
        #ifdef RODS
          vAxP = (modelMatrix * vec4(aAxP, 1.)).xyz;
          vAxD = normalize(mat3(modelMatrix) * aAxD);
          vRodR = uRodR * length(modelMatrix[0].xyz);
          // the rod's centre against the lamp's axis, seen from the camera: near half or far half
          vec3 upW = normalize(mat3(modelMatrix) * vec3(0., 1., 0.));
          vec3 axW = (modelMatrix * vec4(0., aAxP.y, 0., 1.)).xyz;
          vec3 rc = vAxP - axW;
          vec3 tc = cameraPosition - axW;
          float side = dot(rc - upW * dot(rc, upW), tc - upW * dot(tc, upW));
          #ifdef FRONT
            if (side < 0.) gl_Position = vec4(2., 2., 2., 1.);
          #else
            if (side >= 0.) gl_Position = vec4(2., 2., 2., 1.);
          #endif
        #endif`
      );
    s.fragmentShader =
      defs +
      "varying vec3 vWPos, vAxP, vAxD, vRad;\nvarying float vAlong, vRodR;\nuniform vec3 uLamp, uLampColor;\nuniform float uLampI, uGlow, uEnds;\nuniform vec2 uSpan;\n" +
      s.fragmentShader
        .replace("reflectedLight.directSpecular + reflectedLight.indirectSpecular", "reflectedLight.indirectSpecular")
        .replace(
          "#include <opaque_fragment>",
          /* glsl */ `
          #include <opaque_fragment>
          vec3 rI = normalize(vWPos - cameraPosition);
          vec3 rN = normalize(inverseTransformDirection(normal, viewMatrix));
          vec3 rad = normalize(vRad);
          #if defined(RODS)
            float cosIn = saturate(dot(-rI, rN));
            vec3 rT = refract(rI, rN, 1. / 1.5);
            vec3 rel = vWPos - vAxP;
            vec3 tp = rT - vAxD * dot(rT, vAxD);
            vec3 rp = rel - vAxD * dot(rel, vAxD);
            float qa = max(dot(tp, tp), 1e-6), qb = dot(rp, tp), qc = dot(rp, rp) - vRodR * vRodR;
            vec3 ex = rel + rT * (-qb + sqrt(max(qb * qb - qa * qc, 0.))) / qa;
            vec3 exN = normalize(ex - vAxD * dot(ex, vAxD));
          #elif defined(FRONT)
            float cosIn = saturate(dot(-rI, rN));
            vec3 rT = refract(rI, rN, 1. / 1.5);
            vec3 exN = -rad;
          #else
            float cosIn = saturate(dot(rI, rad));
            vec3 rT = refract(rI, -rad, 1. / 1.5);
            vec3 exN = -rN;
          #endif
          vec3 rO = refract(rT, -exN, 1.5);
          bool tir = dot(rO, rO) < .01;
          // where across the rib the eye looks, from the side seen square to the rib's axis (seen from above, every
          // point would read as a grazing edge)
          vec3 vSq = -rI - vAxD * dot(-rI, vAxD);
          float across = 1. - pow(saturate(dot(normalize(vSq), rN)), 2.);
          float fIn = .04 + .96 * pow(1. - cosIn, 5.);
          float fOut = tir ? 1. : .04 + .96 * pow(1. - saturate(dot(rO, exN)), 5.);
          float tr = (1. - fIn) * (1. - fOut);
          float bend = smoothstep(.004, .04, 1. - dot(rO, rI));
          ${frost ? `bend = max(bend, ${frost.toFixed(3)});` : ""}
          vec3 seen = vec3(0.);
          #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
            if (!tir) seen = textureCubeUV(envMap, envMapRotation * rO, ${(0.04 + frost * 0.6).toFixed(3)}).rgb * envMapIntensity;
          #endif
          // a thin dark line just inside each rib's edge
          tr *= 1. - .6 * exp(-pow((sqrt(across) - .95) / .03, 2.));
          gl_FragColor.rgb += tr * bend * seen;
          gl_FragColor.a = 1. - tr * (1. - bend);
          vec3 toL = uLamp - vWPos;
          #ifdef RODS
            // light piped down the rod from the cap: its edges and a thin core line, fading a little downward, and
            // the points where it leaves the rod's ends
            float b2 = across;
            float len = (uSpan.y - uSpan.x) * 100.;
            float lines = pow(b2, 10.) + .5 * exp(-b2 * 90.);
            float ends = exp(-pow((1. - vAlong) * len / .5, 2.)) + .7 * exp(-pow(vAlong * len / .6, 2.));
            gl_FragColor.rgb += uLampColor * uLampI * uGlow * (lines * (.45 + .55 * vAlong) + uEnds * ends);
          #else
            float grazing = 1. - sqrt(1. - across);
            gl_FragColor.rgb += uLampColor * uLampI * uGlow * (.015 + grazing * grazing * grazing) / max(dot(toL, toL), 4e-4);
          #endif
        `
        );
  };
  m.customProgramCacheKey = () => "kit-ribbed" + defs + frost;
  return m;
}

// Table top for kit scenes, in the same solid wood: a flat-sawn walnut veneer, the pith far under the top and
// tilted a little, so the rings cut the surface into long cathedral arches running front to back. Centimetres,
// box centred on its origin. The pores are filled under the lacquer: at table distance open ones read as sand.
export function tableWood() {
  return woodMaterial(
    { early: "#7a4a2b", late: "#3d2112", rough: 0.5, clearcoat: 0.15 },
    { pith: [25, -60, 0], dir: [0.05, 0.025, 1], ring: 1.5, contrast: 0.2, pores: 0.2, relief: 0.3 }
  );
}
