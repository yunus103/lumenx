// Mosaic boxes (KitSpec mosaicBox: Lina, Gaye, Neva): not turned. A core block covered on its four sides and top with
// thick glass tiles, each its own rounded box turned a little at random (so every tile catches the light at its own
// angle and the silhouette steps at the tiles), grout filling the joints part way up, on a slab and four feet. The
// tiles glow at night in their own colour, the joints brighter (the light leaks through them). Centimetres in the
// spec, metres here.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CM, fabricMaterial, type FabricMaterial } from "./materials";
import { finish3D, type Finish3D } from "../finishes";
import type { MosaicBox, MosaicBoxColor, MosaicBoxTiles, ProfilePoint } from "./specs";

function hash(a: number, b: number, c: number, d: number) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul((b | 0) + 0x3c6ef372, 0x165667b1) ^ Math.imul((c | 0) + 0x5bd1e995, 0x9e3779b1) ^ Math.imul((d | 0) + 0x7f4a7c15, 0x85ebca77);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// how much brighter a tile's rim glows at night than its middle (thinner glass, the light skimming its sides)
const RIM_GLOW = 0.8;
// how strongly a thin film (MosaicFilm) tints the tile's own colour, on top of its iridescent reflections
const PEARL = 0.35;
// the touch key's tile at night: the key under it blocks most of the light
const BUTTON_GLOW = 0.12;

export interface MosaicBoxParts {
  tiles: THREE.BufferGeometry;
  grout: THREE.BufferGeometry;
  // the slab and the feet, in the slab's finish
  base: THREE.BufferGeometry;
  // a turned stand-in for the box (cm), for the kit's turned-body light and shadow tests: as wide as its corners
  shadow: ProfilePoint[];
  top: number;
  // the tile glass for a finish (MosaicBox byFinish), into the tiles' colour attributes
  setFinish(f: Finish3D): void;
}

interface Tile {
  seed: number;
  from: number;
  to: number;
  button: number;
}

// The background tables' copies share one build: they are identical, take the same finish, and each box is hundreds of
// rounded tiles (eleven builds froze a phone for most of a second).
const farParts = new WeakMap<MosaicBox, MosaicBoxParts>();

export function mosaicBoxParts(B: MosaicBox, far: boolean): MosaicBoxParts {
  if (!far) return buildParts(B, false);
  let parts = farParts.get(B);
  if (!parts) farParts.set(B, (parts = buildParts(B, true)));
  return parts;
}

function buildParts(B: MosaicBox, far: boolean): MosaicBoxParts {
  const [px, py] = typeof B.pitch === "number" ? [B.pitch, B.pitch] : B.pitch;
  const [cf, cs] = B.cols;
  const t = B.thickness;
  const W = cf * px;
  const D = cs * px;
  const H = B.rows * py;
  const y0 = B.feet.h + B.base.h;
  const seg = far ? 1 : 2;
  const tilt = ((B.tilt ?? 2) * Math.PI) / 180;

  // the faces: centre, across, up, out (cm); grid size and pitch
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const faces = [
    { c: V(0, y0 + H / 2, D / 2), a: V(1, 0, 0), b: V(0, 1, 0), n: V(0, 0, 1), na: cf, nb: B.rows, pb: py, key: "front" },
    { c: V(W / 2, y0 + H / 2, 0), a: V(0, 0, -1), b: V(0, 1, 0), n: V(1, 0, 0), na: cs, nb: B.rows, pb: py, key: "right" },
    { c: V(0, y0 + H / 2, -D / 2), a: V(-1, 0, 0), b: V(0, 1, 0), n: V(0, 0, -1), na: cf, nb: B.rows, pb: py, key: "back" },
    { c: V(-W / 2, y0 + H / 2, 0), a: V(0, 0, 1), b: V(0, 1, 0), n: V(-1, 0, 0), na: cs, nb: B.rows, pb: py, key: "left" },
    // the top's rows run from the front to the back
    { c: V(0, y0 + H, 0), a: V(1, 0, 0), b: V(0, 0, -1), n: V(0, 1, 0), na: cf, nb: cs, pb: px, key: "top" },
  ];

  const geos: THREE.BufferGeometry[] = [];
  // the tiles come in a few sizes: each is rounded once and copied
  const blanks = new Map<string, THREE.BufferGeometry>();
  const tiles: Tile[] = [];
  let count = 0;
  faces.forEach((f, fi) => {
    // the tiles at a face's edges reach half a thickness past the core, meeting the next face's tiles over the
    // corner with a joint between, so both tiles' ends show there (a vertical face's top row reaches up to the top's)
    const ext = t / 2 - B.joint / 4;
    const top = f.key === "top";
    for (let j = 0; j < f.nb; j++)
      for (let i = 0; i < f.na; i++) {
        const seed = Math.floor(hash(fi, i, j, 1) * 1e9);
        const [a0, a1] = [i === 0 ? ext : 0, i === f.na - 1 ? ext : 0];
        const [b0, b1] = [top && j === 0 ? ext : 0, j === f.nb - 1 ? ext : 0];
        const sa = px - B.joint + a0 + a1;
        const sb = f.pb - B.joint + b0 + b1;
        const size = `${sa}x${sb}`;
        let blank = blanks.get(size);
        if (!blank) blanks.set(size, (blank = new RoundedBoxGeometry(sa, sb, t, seg, Math.min(B.round, sa / 2, sb / 2, t / 2))));
        const g = new THREE.BufferGeometry().copy(blank);
        // where each vertex lies on its tile: across and up (-1 to 1), how far out (0 the back, 1 the face), the seed
        const pos = g.attributes.position;
        const tile = new Float32Array(pos.count * 4);
        for (let k = 0; k < pos.count; k++) tile.set([(2 * pos.getX(k)) / sa, (2 * pos.getY(k)) / sb, pos.getZ(k) / t + 0.5, (seed % 9973) / 9973], k * 4);
        g.setAttribute("kitTile", new THREE.BufferAttribute(tile, 4));
        // set by hand: each tile tipped a little about its middle, and a hair proud or sunk
        const ta = 2 * Math.PI * hash(seed, 2, 0, 0);
        const tm = tilt * Math.sqrt(hash(seed, 3, 0, 0));
        g.applyMatrix4(new THREE.Matrix4().makeRotationAxis(V(Math.cos(ta), Math.sin(ta), 0), tm));
        g.rotateZ(tilt * 0.5 * (2 * hash(seed, 4, 0, 0) - 1));
        const c = f.c
          .clone()
          .addScaledVector(f.a, (i + 0.5 - f.na / 2) * px + (a1 - a0) / 2)
          .addScaledVector(f.b, (j + 0.5 - f.nb / 2) * f.pb + (b1 - b0) / 2)
          .addScaledVector(f.n, t / 2 + 0.03 * t * (2 * hash(seed, 5, 0, 0) - 1));
        g.applyMatrix4(new THREE.Matrix4().makeBasis(f.a, f.b, f.n).setPosition(c));
        g.scale(CM, CM, CM);
        geos.push(g);
        const btn = B.button;
        tiles.push({ seed, from: count, to: count + pos.count, button: btn && btn.face === f.key && btn.col === i && btn.row === j ? (btn.glow ?? BUTTON_GLOW) : 1 });
        count += pos.count;
      }
  });
  geos.forEach((g) => g.deleteAttribute("uv"));
  const tilesGeo = mergeGeometries(geos);
  geos.forEach((g) => g.dispose());
  for (const name of ["color", "kitGlow"]) tilesGeo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  tilesGeo.setAttribute("kitIri", new THREE.BufferAttribute(new Float32Array(count * 4), 4));

  const paint = (set: MosaicBoxTiles) => {
    const col = tilesGeo.attributes.color as THREE.BufferAttribute;
    const glow = tilesGeo.attributes.kitGlow as THREE.BufferAttribute;
    const iri = tilesGeo.attributes.kitIri as THREE.BufferAttribute;
    const jitter = set.jitter ?? 0.1;
    const day = new THREE.Color();
    const night = new THREE.Color();
    for (const tl of tiles) {
      const c: MosaicBoxColor = set.colors[Math.floor(hash(tl.seed, 6, 0, 0) * set.colors.length)];
      const own = typeof c === "string" ? { color: c } : c;
      day.set(own.color).multiplyScalar(1 + jitter * (2 * hash(tl.seed, 7, 0, 0) - 1));
      night.set(own.glow ?? own.color).multiplyScalar((1 + jitter * (2 * hash(tl.seed, 8, 0, 0) - 1)) * tl.button);
      const film = own.film ?? set.film;
      const amount = film ? film.amount : 0;
      const nm = film ? film.thickness[0] + (film.thickness[1] - film.thickness[0]) * hash(tl.seed, 9, 0, 0) : 0;
      const frost = +(hash(tl.seed, 10, 0, 0) < (set.frost ?? 0));
      for (let k = tl.from; k < tl.to; k++) {
        col.setXYZ(k, day.r, day.g, day.b);
        glow.setXYZ(k, night.r, night.g, night.b);
        iri.setXYZW(k, amount, nm, frost, set.crackle ?? 0);
      }
    }
    col.needsUpdate = glow.needsUpdate = iri.needsUpdate = true;
  };
  paint(B.tiles);
  const sets = Object.entries(B.byFinish ?? {}).map(([slug, set]) => [finish3D({ slug: { current: slug } }), set] as const);
  let painted = B.tiles;

  // the grout: a block over the core, `depth` under the tile faces, its edges rounded into the grooves at the corners
  const gOut = Math.max(t - B.grout.depth, 0.02);
  const grout = new RoundedBoxGeometry(W + 2 * gOut, H + gOut, D + 2 * gOut, far ? 1 : 3, gOut * 0.95)
    .translate(0, y0 + (H + gOut) / 2, 0)
    .scale(CM, CM, CM);
  grout.deleteAttribute("uv");

  // the slab and four round feet, a soft roll round each foot's bottom edge
  const bw = W + 2 * t - 2 * B.base.inset;
  const bd = D + 2 * t - 2 * B.base.inset;
  const slab = new RoundedBoxGeometry(bw, B.base.h, bd, far ? 1 : 3, Math.min(B.base.round, B.base.h / 2)).translate(0, B.feet.h + B.base.h / 2, 0);
  slab.deleteAttribute("uv");
  const { r: fr, h: fh, inset } = B.feet;
  const rr = Math.min(B.feet.round ?? fr * 0.25, fh / 2, fr);
  const prof = [new THREE.Vector2(0, 0)];
  for (let k = 0; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2);
    prof.push(new THREE.Vector2(fr - rr + rr * Math.sin(a), rr - rr * Math.cos(a)));
  }
  prof.push(new THREE.Vector2(fr, fh + 0.05), new THREE.Vector2(0, fh + 0.05));
  const foot = new THREE.LatheGeometry(prof, far ? 12 : 40);
  foot.deleteAttribute("uv");
  const feet = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => foot.clone().translate(sx * (bw / 2 - inset), 0, sz * (bd / 2 - inset)));
  const base = mergeGeometries([slab.toNonIndexed(), ...feet.map((g) => g.toNonIndexed())]).scale(CM, CM, CM);

  const R = Math.hypot(W / 2 + t, D / 2 + t);
  const top = y0 + H + t;
  return {
    tiles: tilesGeo,
    grout,
    base,
    shadow: [[0, 0], [R, 0, 1], [R, top, 1], [0, top]],
    top,
    setFinish(f) {
      const set = sets.find(([as]) => as.hex === f.hex && as.metal === f.metal)?.[1] ?? B.tiles;
      if (set === painted) return;
      painted = set;
      paint(set);
    },
  };
}

// The glass tiles: glossy, coloured per tile (vertex colours), the face rippled and its rim rolled, at night each
// tile glowing in its own colour (brighter at its rim); thin-film iridescence per tile where the glass has a `film`.
// A fabric glow underneath, so the viewer drives it with the shades (setLight).
export function tileMaterial(B: MosaicBox, set: MosaicBoxTiles[]): FabricMaterial {
  const m = fabricMaterial({ color: "#ffffff", transmission: B.transmission });
  m.sheen = 0;
  m.roughness = 0.05;
  m.vertexColors = true;
  m.ior = 1.52;
  const film = set.some((s) => s.film || s.colors.some((c) => typeof c !== "string" && c.film));
  if (film) {
    m.iridescence = 1;
    m.iridescenceIOR = 1.8;
  }
  const u = {
    uWave: { value: B.wave ?? 0.5 },
    uRim: { value: RIM_GLOW },
    uTileCm: { value: (typeof B.pitch === "number" ? B.pitch : B.pitch[0]) - B.joint },
  };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader =
      "attribute vec3 kitGlow;\nattribute vec4 kitIri;\nattribute vec4 kitTile;\nvarying vec3 vKitGlow;\nvarying vec4 vKitIri;\nvarying vec4 vKitTile;\n" +
      s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvKitGlow = kitGlow;\nvKitIri = kitIri;\nvKitTile = kitTile;");
    s.fragmentShader =
      `#define PEARL ${PEARL.toFixed(2)}
` +
      "uniform float uWave, uRim, uTileCm;\nvarying vec3 vKitGlow;\nvarying vec4 vKitIri;\nvarying vec4 vKitTile;\n" +
      /* glsl */ `
      float kbH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float kbN(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(kbH(i), kbH(i + vec2(1, 0)), f.x), mix(kbH(i + vec2(0, 1)), kbH(i + vec2(1, 1)), f.x), f.y);
      }
      // distance to the nearest crack of a crazed cell pattern (cells ~1 unit), 0 on a crack
      float kbCrack(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        float d1 = 8., d2 = 8.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 g = vec2(x, y);
          vec2 o = vec2(kbH(i + g), kbH(i + g + 17.3));
          float d = length(g + o - f);
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        return d2 - d1;
      }
      ` +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          vec2 kbP = vKitTile.xy;
          float kbSeed = vKitTile.w * 97.;
          float kbFace = smoothstep(.75, .95, vKitTile.z);
          // the white backing showing through low on some pearl tiles, its top edge wavy
          float kbFrost = vKitIri.z * kbFace
            * (1. - smoothstep(-.06, .06, kbP.y + .45 - .5 * fract(kbSeed * 3.1) + .25 * (kbN(vec2(kbP.x * 2.5, kbSeed)) - .5)));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.94, .95, .92), .6 * kbFrost);
          // crazed ice glass: pale fine cracks inside the tile
          float kbCr = vKitIri.w * (1. - smoothstep(.0, .06, kbCrack(kbP * 1.6 + kbSeed)));
          diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 1.6 + .08, vec3(1.)), .55 * kbCr);`
        )
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `#include <normal_fragment_maps>
          {
            // the face's ripple and a faint dome (m), its slope taken across the tile and turned to the screen by the
            // tile coordinates' derivatives (smooth over each triangle; the height's own derivatives step per pixel quad)
            float kbA = uTileCm * .005 * kbFace;
            vec2 kbG = kbA * (uWave * .05 * vec2(
              kbN(kbP * 1.7 + kbSeed + vec2(.02, 0)) - kbN(kbP * 1.7 + kbSeed - vec2(.02, 0)),
              kbN(kbP * 1.7 + kbSeed + vec2(0, .02)) - kbN(kbP * 1.7 + kbSeed - vec2(0, .02))) / .04 * 1.7
              - .06 * kbP);
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
            vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
            float det = dot(sx, R1);
            normal = normalize(abs(det) * normal - sign(det) * (dot(kbG, dFdx(kbP)) * R1 + dot(kbG, dFdy(kbP)) * R2));
            // a pearl glaze tints the tile itself, not only its reflections: the film's interference colour for the
            // light that crosses it twice, shifting with the angle the tile is seen at
            float kbCos = saturate(dot(normal, normalize(vViewPosition)));
            vec3 kbFilm = .5 + .5 * cos(6.2832 * 2.8 * vKitIri.y * mix(.75, 1., kbCos) / vec3(650., 530., 450.));
            diffuseColor.rgb *= mix(vec3(1.), .72 + .56 * kbFilm, vKitIri.x * PEARL);
          }`
        )
        .replace(
          "#include <lights_physical_fragment>",
          /* glsl */ `{
            float kbEdge = 1. - max(abs(vKitTile.x), abs(vKitTile.y));
            float kbRim = 1. + uRim * (1. - smoothstep(0., .22, kbEdge)) + uRim * (1. - kbFace);
            totalEmissiveRadiance *= vKitGlow * kbRim * (1. - .25 * kbFrost) * (1. - .3 * kbCr);
          }
          #include <lights_physical_fragment>
          #ifdef USE_IRIDESCENCE
            material.iridescence *= vKitIri.x;
            material.iridescenceThickness = vKitIri.y;
          #endif`
        );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-mbox" + (film ? "-film" : "");
  return m;
}

// The grout: matte, glowing at night in its own colour; `sparkle` scatters glitter grains that flash by day.
export function groutMaterial(B: MosaicBox): FabricMaterial {
  const m = fabricMaterial({ color: B.grout.color, transmission: B.transmission * B.grout.glow });
  m.sheen = 0;
  m.roughness = 0.8;
  const sparkle = B.grout.sparkle ?? 0;
  if (!sparkle) return m;
  const u = { uSparkle: { value: sparkle } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.fragmentShader =
      "uniform float uSparkle;\nfloat kgH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          // 0.4 mm grains, a share of them glitter flakes, each facing its own way
          vec3 kgC = floor(vWPos / .0004);
          float kgG = step(1. - .25 * uSparkle, kgH(kgC));
          vec3 kgN = normalize(vec3(kgH(kgC + 1.), kgH(kgC + 2.), kgH(kgC + 3.)) - .5);
          normal = normalize(mix(normal, normalize(normal + 1.2 * kgN), kgG));
          roughnessFactor = mix(roughnessFactor, .15, kgG);
        }`
      );
  };
  const key = m.customProgramCacheKey.call(m);
  m.customProgramCacheKey = () => key + "-sparkle";
  return m;
}
