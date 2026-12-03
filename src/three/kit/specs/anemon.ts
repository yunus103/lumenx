import type { KitSpec, Part } from ".";

// Anemon Aplik: a tall tapered fabric drum on an L of square bar (out from a tall flat back plate, then up into the
// shade). Catalogue (k.pdf p.36): "Ø400 × H200", which fits no photo (the shade is 1.6 × taller than wide); read as
// a shade Ø200, which the drop-in module's size in the hand photo (adafc5ad) agrees with. From the plain photo
// f820849b at that scale: shade Ø15.5/20 × 32.4, back plate 12.1 × 46 × 2.25, bar 2.3 square, its axis 12.75 cm out
// from the plate (the plate and bar faces' widths give the photo's azimuth, ~60°). The shade's inside (the bar's
// end, the holder, the module's spider) is hidden in every photo: as Linden's and Berfin's. No finish in Sanity:
// the photo's dark satin bronze is princ-eskitme.

const Z_PLATE = -12.76; // the plate's front face
const BAR = 2.3;
const ARM_Y = 1.84;
const SHADE_Y = 14.36;
const SHADE_TOP = 46.76;

const anemon: KitSpec = {
  mount: "wall",
  finish: "princ-eskitme",
  parts: [
    // the back plate on the wall
    { kind: "plate", at: [0, 23.0, Z_PLATE - 1.125], w: 12.1, h: 46.0, t: 2.25, round: 0.08, bevel: 0.08 },
    // the arm out of the plate and the bar up into the shade, butted
    { kind: "tube", path: [[0, ARM_Y, Z_PLATE], [0, ARM_Y, BAR / 2]], size: [BAR, BAR], round: 0.06 },
    { kind: "tube", path: [[0, ARM_Y - BAR / 2, 0], [0, 19.0, 0]], size: [BAR, BAR], round: 0.06 },
    // the holder on the bar's end
    { kind: "turned", profile: [[0, 18.9], [1.6, 18.9, 1], [1.6, 22.4], [1.5, 22.5, 1], [0, 22.5]] },
    // the charging module on its spider in the shade's top (white, as the hand photo)
    { kind: "turned", finish: "beyaz", profile: [[0, SHADE_TOP - 2.0], [3.6, SHADE_TOP - 2.0, 1], [3.6, SHADE_TOP - 0.4], [3.45, SHADE_TOP - 0.05], [3.1, SHADE_TOP + 0.05], [0, SHADE_TOP + 0.05]] },
    ...[0, 120, 240].map((a): Part => ({
      kind: "rod", finish: "siyah", r: 0.12, points: [[3.4 * Math.sin((a * Math.PI) / 180), SHADE_TOP - 1.2, 3.4 * Math.cos((a * Math.PI) / 180)], [7.6 * Math.sin((a * Math.PI) / 180), SHADE_TOP - 0.4, 7.6 * Math.cos((a * Math.PI) / 180)]],
    })),
  ],
  shade: {
    y: SHADE_Y, h: SHADE_TOP - SHADE_Y, rBottom: 10, rTop: 7.75, thickness: 0.1, tape: 0.4, transmission: 0.02, liner: 0.03,
    color: "#efe3cc",
  },
  light: { kelvin: 2700, lumen: 550, y: 38, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default anemon;
