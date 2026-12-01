// Glass mosaic layout (Mosaic in specs) rasterised over a turned shell's unrolled surface (u = azimuth, v = arc length
// along the profile, cm): the three maps mosaic.ts draws. Pure data in, typed arrays out, so it can run in a worker.
import type { Mosaic, MosaicColor, MosaicTiles } from "./specs";

// The shell's profile by arc length (cm): radius and height at s.
export interface ArcProfile {
  s: number[];
  r: number[];
  y: number[];
}

// finest texel (cm): nothing on these lamps is smaller than a 1 mm joint
const MIN_TEXEL = 0.012;
const TAU = Math.PI * 2;
// the bevel at each tile's edge (cm) and how far it tilts the normal there; a bead's dome is flattened by DOME
const BEVEL = 0.035;
const BEVEL_TILT = 0.55;
const DOME = 0.75;

const lerpAt = (xs: number[], ys: number[], x: number) => {
  let i = 1;
  while (i < xs.length - 1 && xs[i] < x) i++;
  const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1] || 1);
  return ys[i - 1] + (ys[i] - ys[i - 1]) * Math.min(Math.max(f, 0), 1);
};

// first arc length where the profile reaches height y going up, or (`last`) the last where it is still below it
export function arcAtY(a: ArcProfile, y: number, last: boolean) {
  const n = a.s.length;
  if (!last) {
    for (let i = 1; i < n; i++) if (a.y[i] >= y) return a.s[i - 1] + ((a.s[i] - a.s[i - 1]) * (y - a.y[i - 1])) / (a.y[i] - a.y[i - 1] || 1);
    return a.s[n - 1];
  }
  for (let i = n - 2; i >= 0; i--) if (a.y[i] <= y) return a.s[i] + ((a.s[i + 1] - a.s[i]) * (y - a.y[i])) / (a.y[i + 1] - a.y[i] || 1);
  return a.s[0];
}

function hash(a: number, b: number, c: number, d: number) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul((b | 0) + 0x3c6ef372, 0x165667b1) ^ Math.imul((c | 0) + 0x5bd1e995, 0x9e3779b1) ^ Math.imul((d | 0) + 0x7f4a7c15, 0x85ebca77);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

interface Paint {
  day: [number, number, number];
  glow: [number, number, number];
  mirror: boolean;
}

interface TileSet {
  t: MosaicTiles;
  across: number;
  along: number;
  paints: Paint[];
}

// The tile under a texel: its distance (cm) inside from its edge, a bead's radius (0 when flat), and what picks its
// paint: the set, a unique id, its index round the row and its row
const hit = { d: 0, dome: 0, set: 0, id: 0, col: 0, row: 0 };

// One cell of a row of square, bead or triangle tiles. `a` is the angle round the row's centre (radians, from the
// row's start), `alpha` the angle one tile takes, `rad` the radius that turns angles into cm, `y` (cm) the distance
// from the row's middle across it and `hh` its half-height. Triangles alternate up and down: each spans two tile
// widths at its base, every half-tile a new one, so two of them can hold the point.
function rowTile(kind: MosaicTiles["tile"], a: number, alpha: number, rad: number, y: number, hh: number, row: number, seed: number) {
  if (kind === "triangle") {
    const half = alpha / 2;
    const k0 = Math.floor(a / half);
    const bw = half * rad;
    const p = 2 * hh;
    const slant = p / Math.hypot(p, bw);
    let best = -Infinity;
    for (let k = k0; k <= k0 + 1; k++) {
      const x = (a - k * half) * rad;
      const yy = (k + row) & 1 ? -y : y;
      const d = Math.min((bw * (0.5 - yy / p) - Math.abs(x)) * slant, yy + hh);
      if (d > best) {
        best = d;
        hit.col = k;
      }
    }
    hit.d = best;
    hit.dome = 0;
    return;
  }
  const col = Math.floor(a / alpha);
  const x = (a - (col + 0.5) * alpha) * rad;
  const hw = (alpha / 2) * rad;
  hit.col = col;
  if (kind === "bead") {
    // each bead a little smaller than its cell and off its centre, as strung beads pressed into the grout
    const m = Math.min(hw, hh);
    const R = m * (0.9 + 0.1 * hash(seed, row, col, 11));
    const jx = (m - R) * (2 * hash(seed, row, col, 12) - 1);
    const jy = (m - R) * (2 * hash(seed, row, col, 13) - 1);
    hit.d = R - Math.hypot(x - jx, y - jy);
    hit.dome = R;
    return;
  }
  hit.d = Math.min(hw - Math.abs(x), hh - Math.abs(y));
  hit.dome = 0;
}

interface Band {
  s0: number;
  s1: number;
  set: number;
  // rows: pitch along; diamonds and shards: the lattice's tiles round and rows
  pitch: number;
  n: number;
  m: number;
}


// a hex colour in linear light (as THREE.Color reads it)
const lin = (hex: string) =>
  [0, 2, 4].map((k) => {
    const c = parseInt(hex.slice(1 + k, 3 + k), 16) / 255;
    return c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4);
  }) as [number, number, number];

function paintOf(c: MosaicColor, mirror: string): Paint {
  if (c === "none") return { day: [0, 0, 0], glow: [0, 0, 0], mirror: false };
  if (c === "mirror") return { day: lin(mirror), glow: [0, 0, 0], mirror: true };
  const day = lin(typeof c === "string" ? c : c.color);
  return { day, glow: typeof c === "string" || !c.glow ? day : lin(c.glow), mirror: false };
}

const toByte = (c: number) => Math.round(255 * Math.min(Math.max(c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055, 0), 1));

// The three maps over the mosaic's stretch of the profile, W texels round and H along:
// `day` (sRGB): the surface colour, tile or grout or mirror tint; `data` (linear): rg the tile's normal tilt (xy,
// round and along), b mirror cover, a grout cover; `glow` (sRGB): what each texel lets through at night.
export function mosaicSpan(mz: Mosaic, a: ArcProfile) {
  return [mz.from === undefined ? a.s[0] : arcAtY(a, mz.from, false), mz.to === undefined ? a.s[a.s.length - 1] : arcAtY(a, mz.to, true)];
}

export interface MosaicPixels {
  W: number;
  H: number;
  day: Uint8Array<ArrayBuffer>;
  data: Uint8Array<ArrayBuffer>;
  glow: Uint8Array<ArrayBuffer>;
}

// `budget`: texels in each map. Pure (no DOM, no three.js): runs in a worker (mosaic.worker.ts) or in place.
export function rasterMosaic(mz: Mosaic, a: ArcProfile, budget: number): MosaicPixels {
  const [s0, s1] = mosaicSpan(mz, a);
  // radius by arc length from a table: looked up for every texel and tile
  const sEnd = a.s[a.s.length - 1];
  const RT = 4096;
  const rTab = Float32Array.from({ length: RT + 1 }, (_, i) => lerpAt(a.s, a.r, (i / RT) * sEnd));
  const rAt = (s: number) => {
    const f = Math.min(Math.max(s / sEnd, 0), 1) * RT;
    const i = Math.min(Math.floor(f), RT - 1);
    return rTab[i] + (rTab[i + 1] - rTab[i]) * (f - i);
  };
  let rMax = 0;
  for (let i = 0; i < a.s.length; i++) if (a.s[i] >= s0 && a.s[i] <= s1) rMax = Math.max(rMax, a.r[i]);
  const L = s1 - s0;
  const texel = Math.max(MIN_TEXEL, Math.sqrt((TAU * rMax * L) / budget));
  const W = Math.ceil((TAU * rMax) / texel / 4) * 4;
  const H = Math.max(4, Math.ceil(L / texel));
  const ds = L / H;
  const mirrorTint = mz.mirror ?? "#d6d6d6";

  const sets: TileSet[] = [];
  const addSet = (t: MosaicTiles) => {
    const [across, along] = typeof t.size === "number" ? [t.size, t.size] : t.size;
    sets.push({ t, across, along, paints: t.colors.map((c) => paintOf(c, mirrorTint)) });
    return sets.length - 1;
  };
  let lo = s0;
  const bands: Band[] = mz.bands.map((b, i) => {
    const hi = i === mz.bands.length - 1 || b.to === undefined ? s1 : arcAtY(a, b.to, true);
    const set = addSet(b);
    const { across, along } = sets[set];
    const len = Math.max(hi - lo, 1e-3);
    const rMid = rAt((lo + hi) / 2);
    let band: Band;
    if (b.tile === "diamond") {
      const m = Math.max(1, Math.round(len / (along / 2)));
      band = { s0: lo, s1: hi, set, pitch: len / m, m, n: b.count ?? Math.max(3, Math.round((TAU * rMid) / across)) };
    } else if (b.tile === "shard") {
      const m = Math.max(1, Math.round(len / along));
      band = { s0: lo, s1: hi, set, pitch: len / m, m, n: Math.max(3, Math.round((TAU * rMid) / across)) };
    } else {
      // staggered beads pack closer row to row
      const p = b.tile === "bead" ? along * 0.88 : along;
      const m = Math.max(1, Math.round(len / p));
      band = { s0: lo, s1: hi, set, pitch: len / m, m, n: 0 };
    }
    lo = hi;
    return band;
  });
  const motifs = (mz.motifs ?? []).map((mo) => ({
    mo,
    sc: arcAtY(a, mo.at, false),
    a0: ((mo.angle ?? 0) * Math.PI) / 180,
    sets: mo.type === "rosette" ? mo.rings.map(addSet) : [addSet({ tile: "diamond", size: [mo.width, mo.r], colors: mo.colors, order: "cycle" })],
    reach: mo.type === "rosette" ? Math.max(...mo.rings.map((g) => g.r)) : (mo.from ?? 0) + mo.r,
  }));

  // a bead row's beads: size and offset round and along of each, and the row's stagger (built once per row)
  const beadRows = new Map<number, Float32Array & { phase: number }>();
  const beadRow = (bi: number, row: number) => {
    const key = bi * 100000 + row;
    let bd = beadRows.get(key);
    if (bd) return bd;
    const b = bands[bi];
    const ts = sets[b.set];
    const n = ts.t.count ?? Math.max(3, Math.round((TAU * rAt(b.s0 + (row + 0.5) * b.pitch)) / ts.across));
    bd = Object.assign(new Float32Array(n * 3), { phase: (row & 1) * 0.5 + 0.3 * hash(bi, row, 0, 5) });
    for (let c = 0; c < n; c++) bd.set([0.86 + 0.14 * hash(bi, row, c, 11), 0.12 * (2 * hash(bi, row, c, 12) - 1), 0.1 * (2 * hash(bi, row, c, 13) - 1)], c * 3);
    beadRows.set(key, bd);
    return bd;
  };

  // the band's tile at (az, s): false where a zigzag diamond band leaves a gap
  const bandTile = (bi: number, az: number, s: number, r: number): boolean => {
    const b = bands[bi];
    const ts = sets[b.set];
    const t = ts.t;
    const v = s - b.s0;
    hit.set = b.set;
    if (t.tile === "diamond") {
      const q = b.pitch;
      const alpha = TAU / b.n;
      const hx = (alpha / 2) * r;
      const j0 = Math.floor(v / q);
      let best = -Infinity;
      for (let j = j0; j <= j0 + 1; j++) {
        if (t.zigzag && (j <= 0 || j >= b.m)) continue;
        const off = (j & 1) * 0.5;
        const i = Math.round(az / alpha - off);
        const x = (az - (i + off) * alpha) * r;
        const y = v - j * q;
        const d = ((1 - Math.abs(x) / hx - Math.abs(y) / q) * hx * q) / Math.hypot(hx, q);
        if (d > best) {
          best = d;
          hit.col = mod(i, b.n);
          hit.row = j;
        }
      }
      if (best === -Infinity || (t.zigzag && best < 0)) return false;
      hit.d = best;
      hit.dome = 0;
      hit.id = Math.floor(hash(bi, hit.row, hit.col, 1) * 1e9);
      return true;
    }
    if (t.tile === "shard") {
      // Voronoi cells, a jittered point per cell; the distance to the cell's edge from the nearest point's bisectors
      const alpha = TAU / b.n;
      const q = b.pitch;
      const cu = az / alpha;
      const cv = v / q;
      const i0 = Math.floor(cu);
      const j0 = Math.floor(cv);
      // a cell's point relative to the texel (cm), in px/py
      let px = 0;
      let py = 0;
      const pt = (i: number, j: number) => {
        const ii = mod(i, b.n);
        px = (i + 0.5 + 0.8 * (hash(bi, ii, j, 2) - 0.5) - cu) * alpha * r;
        py = (j + 0.5 + 0.8 * (hash(bi, ii, j, 3) - 0.5) - cv) * q;
      };
      let mi = 0;
      let mj = 0;
      let md = Infinity;
      let mx = 0;
      let my = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          pt(i0 + di, j0 + dj);
          const d2 = px * px + py * py;
          if (d2 < md) {
            md = d2;
            mi = i0 + di;
            mj = j0 + dj;
            mx = px;
            my = py;
          }
        }
      let edge = Infinity;
      for (let dj = -2; dj <= 2; dj++)
        for (let di = -2; di <= 2; di++) {
          if (!di && !dj) continue;
          pt(mi + di, mj + dj);
          const ex = px - mx;
          const ey = py - my;
          const el = Math.sqrt(ex * ex + ey * ey);
          if (el < 1e-6) continue;
          edge = Math.min(edge, ((mx + px) * 0.5 * ex + (my + py) * 0.5 * ey) / el);
        }
      hit.d = edge;
      hit.dome = 0;
      hit.col = mod(mi, b.n);
      hit.row = mj;
      hit.id = Math.floor(hash(bi, hit.col, mj, 4) * 1e9);
      return true;
    }
    const p = b.pitch;
    if (t.tile === "bead") {
      // packed beads, each row loosely staggered against the next, touching their neighbours above and below: the
      // nearest bead's edge, among this row's and the next rows'
      const r0 = Math.round(v / p - 0.5);
      let best = -Infinity;
      for (let row = r0 - 1; row <= r0 + 1; row++) {
        const bd = beadRow(bi, row);
        const n = bd.length / 3;
        const alpha = TAU / n;
        const a = az + bd.phase * alpha;
        const c0 = Math.floor(a / alpha);
        for (let col = c0 - 1; col <= c0 + 1; col++) {
          const cm = mod(col, n);
          const R = Math.min((alpha / 2) * r, p * 0.6) * bd[cm * 3];
          const x = (a - (col + 0.5 + bd[cm * 3 + 1]) * alpha) * r;
          const y = v - (row + 0.5 + bd[cm * 3 + 2]) * p;
          const d = R - Math.sqrt(x * x + y * y);
          if (d > best) {
            best = d;
            hit.dome = R;
            hit.col = cm;
            hit.row = row;
          }
        }
      }
      hit.d = best;
      hit.id = Math.floor(hash(bi, hit.row, hit.col, 6) * 1e9);
      return true;
    }
    const row = Math.floor(v / p);
    const y = v - (row + 0.5) * p;
    const n = t.count ?? Math.max(3, Math.round((TAU * rAt(b.s0 + (row + 0.5) * p)) / ts.across));
    const alpha = TAU / n;
    // square rows each start at their own place, as set by hand
    const phase = (t.tile === "square" ? hash(bi, row, 0, 5) : 0) * alpha;
    rowTile(t.tile, az + phase, alpha, r, y, p / 2, row, bi);
    hit.col = mod(hit.col, t.tile === "triangle" ? 2 * n : n);
    hit.row = row;
    hit.id = Math.floor(hash(bi, row, hit.col, 6) * 1e9);
    return true;
  };

  // A motif's tile at (az, s), or how far (cm) outside it the point is (`clear`, for cutting the band tiles round it)
  let clear = Infinity;
  const motifTile = (az: number, s: number, r: number): boolean => {
    clear = Infinity;
    for (let mi = 0; mi < motifs.length; mi++) {
      const { mo, sc, a0, sets: ms, reach } = motifs[mi];
      const beta = TAU / mo.count;
      const k = Math.round((az - a0) / beta);
      const dx = (az - a0 - k * beta) * r;
      const dy = s - sc;
      const rho = Math.hypot(dx, dy);
      if (rho >= reach) {
        // outside it: a rosette cuts the band tiles round its circle; a star's petals only reach out that far at
        // their tips, where the distance to them inside the reach already cuts the tiles
        if (mo.type === "rosette") clear = Math.min(clear, rho - reach);
        continue;
      }
      const kk = mod(k, mo.count);
      if (mo.type === "rosette") {
        let ri = 0;
        while (mo.rings[ri].r <= rho) ri++;
        const ring = mo.rings[ri];
        const ts = sets[ms[ri]];
        const r0 = ri ? mo.rings[ri - 1].r : 0;
        const m = Math.max(1, Math.round((ring.r - r0) / ts.along));
        const q = (ring.r - r0) / m;
        const l = Math.min(m - 1, Math.floor((rho - r0) / q));
        const seed = 100 + mi * 16 + ri;
        hit.set = ms[ri];
        if (!r0 && !l) {
          // the centre: one tile on the axis, filling the ring's circle (a square inscribed in it)
          const h = ring.tile === "bead" ? q : q * Math.SQRT1_2;
          rowTile(ring.tile === "triangle" ? "square" : ring.tile, dx + h, 2 * h, 1, dy, h, 0, seed);
          hit.col = 0;
        } else {
          const rm = r0 + (l + 0.5) * q;
          const n = Math.max(3, Math.round((TAU * rm) / ts.across));
          const g = TAU / n;
          rowTile(ring.tile, Math.atan2(dx, dy) + Math.PI, g, rm, rho - rm, q / 2, l, seed);
          hit.col = mod(hit.col, ring.tile === "triangle" ? 2 * n : n);
        }
        hit.row = l;
        hit.id = Math.floor(hash(seed, kk, l, hit.col) * 1e9);
        return true;
      }
      // star: rhombic petals radiating from the centre
      const g = TAU / mo.points;
      const turn = ((mo.turn ?? 0) * Math.PI) / 180;
      const c = Math.round((Math.atan2(dx, dy) - turn) / g);
      const hl = mo.r / 2;
      const hw = mo.width / 2;
      const norm = (hl * hw) / Math.hypot(hl, hw);
      let best = -Infinity;
      const inner = mo.from ?? 0;
      for (let pk = c - 1; pk <= c + 1; pk++) {
        if (mo.colors[mod(pk, mo.colors.length)] === "none") continue;
        const th = pk * g + turn;
        const al = dx * Math.sin(th) + dy * Math.cos(th);
        const ac = dx * Math.cos(th) - dy * Math.sin(th);
        const d = (1 - Math.abs(al - inner - hl) / hl - Math.abs(ac) / hw) * norm;
        if (d > best) {
          best = d;
          hit.col = mod(pk, mo.points);
        }
      }
      if (best === -Infinity) continue;
      if (best < 0) {
        clear = Math.min(clear, -best);
        continue;
      }
      hit.set = ms[0];
      hit.d = best;
      hit.dome = 0;
      hit.row = 0;
      hit.id = Math.floor(hash(200 + mi, kk, hit.col, 7) * 1e9);
      return true;
    }
    return false;
  };

  const N = W * H;
  const D = new Float32Array(N);
  const DOMEA = new Float32Array(N);
  const SET = new Int16Array(N);
  const ID = new Uint32Array(N);
  const COL = new Int32Array(N);
  const ROW = new Int32Array(N);
  const g = mz.grout.width / 20;
  let bi = 0;
  for (let j = 0; j < H; j++) {
    const s = s0 + (j + 0.5) * ds;
    const r = Math.max(rAt(s), 1e-3);
    while (bi < bands.length - 1 && s > bands[bi].s1) bi++;
    const mid = (bands[bi].s0 + bands[bi].s1) / 2;
    for (let i = 0; i < W; i++) {
      const az = ((i + 0.5) / W) * TAU;
      const o = j * W + i;
      if (!motifTile(az, s, r)) {
        const c = clear;
        if (!bandTile(bi, az, s, r)) {
          // a zigzag gap: the neighbouring band's tiles reach into it
          const nb = s < mid ? bi - 1 : bi + 1;
          if (nb < 0 || nb >= bands.length || !bandTile(nb, az, s, r)) {
            hit.d = -1;
            hit.dome = 0;
          }
        }
        hit.d = Math.min(hit.d, c);
      }
      // round beads touch: their joint is only the gaps between them, a thin one round each
      D[o] = hit.d - (hit.dome > 0 ? Math.min(g, hit.dome * 0.12) : g);
      DOMEA[o] = hit.dome;
      SET[o] = hit.set;
      ID[o] = hit.id;
      COL[o] = hit.col;
      ROW[o] = hit.row;
    }
  }

  const day = new Uint8Array(N * 4);
  const data = new Uint8Array(N * 4);
  const glow = new Uint8Array(N * 4);
  const grout = paintOf(mz.grout.color, mirrorTint).day;
  const groutGlow = mz.grout.glow ?? 0;
  const jitter = mz.jitter ?? 0.15;
  const tilt = Math.sin((Math.min(mz.tilt ?? 6, 60) * Math.PI) / 180);
  const mirrorPaint = paintOf("mirror", mirrorTint);
  let lastId = -1;
  let lastSet = -1;
  let paint = mirrorPaint;
  let kd = 1;
  let kg = 1;
  let tx = 0;
  let ty = 0;
  for (let j = 0; j < H; j++) {
    const r = Math.max(rAt(s0 + (j + 0.5) * ds), 1e-3);
    const dx = (TAU * r) / W;
    // the pixel's footprint for the joint's antialiasing
    const px = Math.max(dx, ds);
    for (let i = 0; i < W; i++) {
      const o = j * W + i;
      const d = D[o];
      const cov = Math.min(Math.max(d / px + 0.5, 0), 1);
      const id = ID[o];
      if (id !== lastId || SET[o] !== lastSet) {
        lastId = id;
        lastSet = SET[o];
        const ts = sets[lastSet];
        const np = ts.paints.length;
        const order = ts.t.order ?? "random";
        const pick = order === "cycle" ? mod(COL[o], np) : order === "rows" ? mod(ROW[o], np) : Math.floor(hash(id, 1, 0, 0) * np);
        paint = ts.t.mirror && hash(id, 2, 0, 0) < ts.t.mirror ? mirrorPaint : ts.paints[pick];
        // the tile's own shade and thickness, and its tilt
        kd = 1 + jitter * (2 * hash(id, 3, 0, 0) - 1);
        kg = 1 + jitter * (2 * hash(id, 4, 0, 0) - 1);
        const ta = TAU * hash(id, 5, 0, 0);
        const tm = tilt * Math.sqrt(hash(id, 6, 0, 0));
        tx = Math.cos(ta) * tm;
        ty = Math.sin(ta) * tm;
      }
      // the slope of the distance field: the bevel and the bead's dome tilt the normal outward from the tile's middle
      const iL = j * W + mod(i - 1, W);
      const iR = j * W + mod(i + 1, W);
      const iD = Math.max(j - 1, 0) * W + i;
      const iU = Math.min(j + 1, H - 1) * W + i;
      let gx = (D[iR] - D[iL]) / (2 * dx);
      let gy = (D[iU] - D[iD]) / ((iU - iD) / W) / ds || 0;
      const gl = Math.hypot(gx, gy);
      if (gl > 1e-6) {
        gx /= gl;
        gy /= gl;
      }
      let nx = 0;
      let ny = 0;
      // a bead's colour deepens towards its rim, where the light crosses more glass, and pales on its crown
      let deep = 1;
      const dome = DOMEA[o];
      if (dome > 0) {
        const rho = Math.min(Math.max((dome - (d + Math.min(g, dome * 0.12))) / dome, 0), 1);
        nx = -gx * rho * DOME;
        ny = -gy * rho * DOME;
        deep = 0.45 + 0.75 * Math.sqrt(1 - rho * rho);
      } else {
        const b = Math.max(0, 1 - d / BEVEL) * BEVEL_TILT;
        nx = tx - gx * b;
        ny = ty - gy * b;
      }
      const o4 = o * 4;
      for (let c = 0; c < 3; c++) {
        day[o4 + c] = toByte(grout[c] + (Math.min(paint.day[c] ** (paint.mirror ? 1 : 1 / deep) * (paint.mirror ? 1 : kd), 1) - grout[c]) * cov);
        glow[o4 + c] = toByte(groutGlow * (1 - cov) + (paint.mirror ? 0 : Math.min(paint.glow[c] * kg, 1)) * cov);
      }
      day[o4 + 3] = glow[o4 + 3] = 255;
      data[o4] = Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, nx * cov)));
      data[o4 + 1] = Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, ny * cov)));
      data[o4 + 2] = Math.round(255 * (paint.mirror ? cov : 0));
      data[o4 + 3] = Math.round(255 * (1 - cov));
    }
  }
  return { W, H, day, data, glow };
}
