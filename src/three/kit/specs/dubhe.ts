import type { KitSpec, MosaicColor, MosaicMotif } from ".";

// Height 375 mm, globe Ø175 and base Ø125 from the product page's dimension photo; the studio photo's proportions
// give the same (Ø175 globe, Ø129 base). Ottoman-style turned metal (aluminium, plated): a rolled foot lip, a drum
// with a rope band, a fluted skirt, a ledge, a fluted dome, a neck with a knob, a cup with star piercings and a rim of
// short bars under the globe; over it a cap (barred skirt, a ledge, a dome with diamond piercings), a collar, a stepped
// spigot and a pierced filigree finial plate. The globe is mosaic glass (kit `mosaic`): three eight-point stars of
// blue rhombi in a field of mirror rhombi, ringed by a band of turquoise seed beads, on a ground of blue ring beads on
// white grout; its stem runs up through the globe to the cap. No night photo: glow colours inferred. Touch key and
// charge port are underneath (drawing), unseen.
const STAR = { at: 18.6, count: 3, angle: 44 };
// the star field's petal length (cm) and its rhombi's half width per half length (45° tips)
const FIELD = 5.1;
const SLOPE = Math.tan(Math.PI / 8);
const BLUE: MosaicColor[] = [
  { color: "#1450c8", glow: "#2a70ff" }, { color: "#0e3aa6", glow: "#1c50e8" }, { color: "#1d5fd8", glow: "#3a80ff" },
];
const TURQ: MosaicColor[] = [
  { color: "#27a9cf", glow: "#2a9cff" }, { color: "#3cc0dc", glow: "#48b4ff" }, { color: "#1690b8", glow: "#1a80f0" },
];
// ring beads: dark blue glass round white centres, drawn as blue and pale beads
const GROUND: MosaicColor[] = [
  { color: "#2350b8", glow: "#3868e8" }, { color: "#2350b8", glow: "#3868e8" }, { color: "#2350b8", glow: "#3868e8" },
  { color: "#13348e", glow: "#2040c0" }, { color: "#13348e", glow: "#2040c0" }, { color: "#3d7fd8", glow: "#5aa0ff" },
  { color: "#2350b8", glow: "#3868e8" }, { color: "#1a44a8", glow: "#3060e0" }, { color: "#13348e", glow: "#2040c0" },
  { color: "#e6ecf2", glow: "#c8dcff" }, { color: "#e6ecf2", glow: "#c8dcff" }, { color: "#27a9cf", glow: "#2a9cff" },
];

const dubhe: KitSpec = {
  body: {
    profile: [
      // rolled bottom lip, the drum with the rope band, a fillet step
      [0, 0.06], [6.3, 0.06, 1], [6.4, 0.1], [6.44, 0.2], [6.45, 0.35], [6.42, 0.48], [6.33, 0.56, 1],
      [6.2, 0.6, 1], [6.2, 0.9], [6.2, 1.2], [6.18, 1.42, 1], [6.08, 1.5, 1], [6.04, 1.62, 1],
      // the convex fluted skirt, the ledge ring, the fluted dome
      [6.0, 1.75], [5.92, 2.0], [5.8, 2.25], [5.63, 2.5], [5.42, 2.75], [5.17, 3.0], [4.88, 3.25], [4.56, 3.5], [4.22, 3.72, 1],
      [3.8, 3.85, 1], [3.6, 3.9], [3.5, 4.0], [3.47, 4.15], [3.45, 4.35, 1],
      [3.38, 4.5], [3.3, 4.8], [3.2, 5.1], [3.05, 5.4], [2.85, 5.7], [2.6, 5.95], [2.3, 6.15], [2.0, 6.3, 1],
      // the neck and its knob
      [1.8, 6.45], [1.6, 6.68], [1.43, 6.95], [1.3, 7.2], [1.22, 7.45], [1.2, 7.6, 1],
      [1.32, 7.75], [1.47, 7.95], [1.55, 8.2], [1.53, 8.45], [1.42, 8.62], [1.28, 8.75, 1],
      // the cup: a foot ring, the bowl, a fillet and the barred rim band
      [1.3, 8.95], [1.4, 9.15], [1.55, 9.3, 1], [1.7, 9.45], [1.72, 9.62, 1],
      [1.95, 9.8], [2.25, 10.05], [2.5, 10.3], [2.7, 10.55], [2.86, 10.8], [2.98, 11.05], [3.08, 11.3], [3.16, 11.55], [3.22, 11.8, 1],
      [3.4, 11.95, 1], [3.6, 12.1], [3.72, 12.25, 1], [3.8, 12.35], [3.82, 12.7], [3.82, 13.05], [3.8, 13.4, 1], [3.6, 13.5, 1],
      // the stem through the globe (hidden)
      [0.3, 13.5, 1], [0.3, 24.15, 1],
      // the cap: barred skirt, a step, the ledge ring, the pierced dome, then the collar
      [3.85, 24.15, 1], [3.94, 24.25], [3.96, 24.6], [3.96, 25.0], [3.94, 25.4], [3.88, 25.6, 1],
      [3.78, 25.7, 1], [3.72, 25.9], [3.62, 26.05], [3.52, 26.15, 1], [3.48, 26.3], [3.42, 26.5, 1],
      [3.38, 26.7], [3.3, 27.0], [3.17, 27.3], [3.0, 27.6], [2.78, 27.9], [2.5, 28.2], [2.15, 28.45], [1.85, 28.65],
      [1.65, 28.85], [1.5, 29.1], [1.4, 29.4], [1.36, 29.65, 1],
      [1.48, 29.85], [1.6, 30.05], [1.65, 30.3], [1.62, 30.55], [1.5, 30.75], [1.32, 30.95], [1.1, 31.1, 1],
      // the stepped spigot, closed under the finial plate
      [0.75, 31.15, 1], [0.72, 31.35], [0.66, 31.5, 1], [0.7, 31.6], [0.66, 31.8, 1], [0.58, 31.9], [0.55, 32.1, 1],
      [0.42, 32.2, 1], [0.38, 32.35], [0.34, 32.6, 1], [0, 32.65],
    ],
    foot: { r: 6.2, h: 0.06 },
    // sunk flutes on the skirt and the dome above the ledge
    ribs: [
      { from: 1.8, to: 3.6, count: 36, depth: -0.16, width: 0.62, tips: [0.3, 0.25] },
      { from: 4.5, to: 6.1, count: 28, depth: -0.14, width: 0.62, tips: [0.25, 0.35] },
    ],
    // the drum's rope band, the cup rim's and the cap skirt's rows of short bars
    beads: [
      { y: 0.95, count: 190, size: [0.17, 0.32], depth: 0.05, tilt: 35 },
      { y: 12.75, count: 100, size: [0.13, 0.36], depth: 0.055 },
      { y: 24.85, count: 100, size: [0.13, 0.4], depth: 0.055 },
    ],
  },
  // the filigree finial, traced from the photo (left half mirrored): 2.75 cm wide, 5.1 cm tall
  plate: { d: filigree(), w: 524, h: 970, width: 2.75, y: 32.41, thickness: 0.22, bevel: 0.05 },
  // the mosaic globe: a flattened sphere, Ø175, open at the cup and the cap
  opal: {
    profile: [
      [3.559, 13.647], [3.957, 13.772], [4.351, 13.911], [4.738, 14.066], [5.119, 14.237], [5.493, 14.424],
      [5.857, 14.628], [6.211, 14.85], [6.553, 15.089], [6.881, 15.348], [7.193, 15.625], [7.486, 15.923],
      [7.757, 16.24], [8.004, 16.577], [8.222, 16.933], [8.407, 17.307], [8.556, 17.697], [8.665, 18.1], [8.73, 18.512],
      [8.75, 18.929], [8.736, 19.346], [8.689, 19.761], [8.605, 20.17], [8.483, 20.569], [8.324, 20.955], [8.129, 21.324],
      [7.901, 21.674], [7.643, 22.002], [7.36, 22.309], [7.054, 22.593], [6.729, 22.855], [6.387, 23.095], [6.032, 23.314],
      [5.665, 23.513], [5.288, 23.692], [4.903, 23.854], [4.511, 23.998], [4.113, 24.125], [3.711, 24.236],
    ],
    transmission: 0.02,
    mosaic: {
      from: 13.7,
      to: 24.15,
      mirror: "#e2e5ea",
      tilt: 8,
      grout: { color: "#e9ecef", width: 1.0, glow: 0.12 },
      bands: [{ tile: "bead", size: 0.34, colors: GROUND }],
      // first listed wins where they overlap: each bead row covers all inside it
      motifs: [...blueStar(), ...mirrorField(), ...beadBand()],
    },
  },
  details: [
    // cup: four star piercings, cap dome: five diamond piercings, drawn as round holes
    ...[35, 125, 215, 305].map((a) => hole(10.5, 2.72, a, 0.22)),
    ...[-17, 55, 127, 199, 271].map((a) => hole(27.75, 2.9, a, 0.2)),
  ],
  light: { kelvin: 2700, lumen: 550, y: 18.9, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

// A dark piercing `a` degrees round from the front (towards +x) at height y, where the profile's radius is r
function hole(y: number, r: number, a: number, size: number): NonNullable<KitSpec["details"]>[number] {
  const s = Math.sin((a * Math.PI) / 180);
  const back = Math.cos((a * Math.PI) / 180) < 0;
  return { type: "hole", y, x: (back ? -s : s) * r, side: back ? "back" : "front", r: size };
}

// The star field: an eight-point star of 45° rhombi 5.1 cm long, cut 3 × 3 into small rhombi along its edges: the
// inner 2 × 2 of each petal one blue petal (the blue star; the photo's petals are cut 2 × 2 too, drawn whole so they
// keep crisp edges), the outer five small ones mirror. A star motif only lays one rhombus per petal on a ray from
// the centre, so each small rhombus is its own star, turned onto the ray through its centre (up to 15° off the
// lattice). Each motif costs build time on every texel near the star: keep their number low.
function blueStar(): MosaicMotif[] {
  const L = (FIELD * 2) / 3;
  return [{ type: "star", ...STAR, points: 8, r: L, width: L * SLOPE, colors: BLUE }];
}

function mirrorField(): MosaicMotif[] {
  const L = FIELD;
  const W = L * SLOPE;
  const n = 3;
  const out: MosaicMotif[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i < 2 && j < 2) continue;
      const al = ((i + j + 1) * L) / (2 * n);
      const ac = ((i - j) * W) / (2 * n);
      out.push({
        type: "star", ...STAR, points: 8,
        turn: (Math.atan2(ac, al) * 180) / Math.PI,
        from: Math.hypot(al, ac) - (0.515 * L) / n,
        r: (1.03 * L) / n,
        width: (1.03 * W) / n,
        colors: ["mirror"],
      });
    }
  }
  return out;
}

// The turquoise seed bead band round the field: three rows, each a larger star whose petal edges stand 3 mm further
// out (the star scaled about its centre: its edges lie FIELD sin 22.5° from it), drawn as solid strips: the kit has no
// bead chain along a star's outline.
function beadBand(): MosaicMotif[] {
  const d0 = FIELD * Math.sin(Math.PI / 8);
  return [1, 2, 3].map((k) => {
    const L = FIELD * (1 + (0.3 * k) / d0);
    return { type: "star", ...STAR, points: 8, r: L, width: L * SLOPE, colors: rotate(TURQ, k) };
  });
}

function rotate<T>(a: T[], k: number): T[] {
  return a.map((_, i) => a[(i + k) % a.length]);
}

// The finial plate's outline: the strips' centrelines measured on a magnified crop of the photo, drawn 1.6 mm wide,
// outer loop then the openings
function filigree() {
  return "M260 0L224 9L192 40L174 82L164 156L145 153L111 164L105 169L80 198L68 240L67 248L71 292L90 340L64 350L24 387L2 442L0 512L15 586L47 627L55 633L134 654L187 714L226 752L226 942L233 956L244 966L252 970L272 970L280 966L289 959L295 949L298 939L298 752L337 714L390 654L469 633L477 627L509 586L524 514L522 442L500 387L460 350L434 340L453 292L457 248L456 240L444 198L415 165L379 153L360 156L350 82L332 40L300 9ZM410 363L444 375L474 404L492 448L494 508L481 574L456 605L374 627L318 690L328 672L356 609L371 537L365 460L346 396L378 374ZM114 363L146 374L178 396L159 460L153 537L168 609L196 672L206 690L150 627L68 605L43 574L30 508L32 448L50 404L80 375ZM235 337L228 368L221 442L227 512L242 560L228 570L221 585L220 636L222 646L227 654L234 662L242 668L256 671L268 671L282 667L297 654L302 646L304 636L303 585L296 570L282 560L297 512L303 442L296 368L289 337L318 404L337 465L343 535L330 600L302 662L285 687L276 682L266 679L253 680L238 686L222 662L195 602L181 535L187 464L206 404ZM262 329L272 373L279 438L273 507L262 544L251 507L245 443L252 373ZM377 184L398 191L418 214L427 246L423 284L409 323L400 338L365 351L335 372L293 278L316 257L341 220L355 189ZM147 184L169 189L183 220L208 257L231 278L189 372L159 351L124 338L115 323L101 284L97 246L106 214L126 191ZM262 30L284 36L306 57L320 89L327 133L332 177L318 209L296 240L289 246L278 235L266 231L249 234L241 239L235 246L228 240L206 209L192 177L204 89L217 58L240 36Z";
}

export default dubhe;
