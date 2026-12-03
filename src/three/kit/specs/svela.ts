import type { KitSpec } from ".";

// A price-list lamp: H 190 and head Ø80 from the 2027 catalogue (p.19), proportions from its photo (the price list's
// is the same shot, smaller): a glossy black base ring Ø102 (the catalogue's "base Ø100"), a satin nickel drum Ø97,
// a collar Ø80, a fluted frosted opal tube Ø77 (28 round reeds) and a cap Ø80 over it. A brown stitched leather strap
// rises out of a slot in the cap's top, arches over to the left and hangs as a loop at the side, its end riveted back
// onto itself. The loop's plane is turned 45° about the axis (the photo sees both legs' faces), so its points are
// (x, y, -x). A white indicator dot on the black ring at the front. No night photo.
const svela: KitSpec = {
  body: {
    profile: [
      // the black base ring, its bottom edge rounded, a little wider than the drum
      [0, 0.06], [4.6, 0.06, 1], [4.8, 0.1], [4.95, 0.2], [5.04, 0.35], [5.08, 0.52], [5.1, 0.72],
      [5.1, 1.0], [5.1, 1.28], [5.06, 1.36], [4.98, 1.39, 1], [4.84, 1.39, 1],
      // the drum, its top edge rounded, the top face in to the collar
      [4.84, 1.9], [4.84, 2.4], [4.84, 2.9], [4.84, 3.4], [4.84, 3.9], [4.84, 4.4], [4.84, 4.9], [4.84, 5.5, 1],
      [4.81, 5.63], [4.74, 5.71], [4.62, 5.75, 1], [4.0, 5.75, 1],
      // the collar
      [3.99, 5.8], [3.99, 6.3], [3.99, 6.8], [3.99, 7.3], [3.99, 7.8], [3.99, 8.33, 1], [3.96, 8.4], [3.9, 8.42, 1],
      // a hair-thin core through the tube (hidden)
      [0.05, 8.42, 1], [0.05, 16.88, 1],
      // the cap, its edges rounded
      [3.94, 16.88, 1], [4.0, 16.9], [4.02, 16.96, 1], [4.02, 17.4], [4.02, 17.9], [4.02, 18.4], [4.02, 18.86, 1],
      [3.99, 18.95], [3.92, 19.0, 1], [0, 19.0],
    ],
    foot: { r: 4.6, h: 0.06 },
    brush: 0.5,
    fixed: [{ from: 0, to: 1.39, finish: "siyah", rough: 0.35 }],
  },
  // the fluted frosted tube, its ends hidden in the collar and the cap
  opal: {
    profile: [
      [3.85, 8.3], [3.85, 8.9], [3.85, 9.5], [3.85, 10.1], [3.85, 10.7], [3.85, 11.3], [3.85, 11.9], [3.85, 12.5],
      [3.85, 13.1], [3.85, 13.7], [3.85, 14.3], [3.85, 14.9], [3.85, 15.5], [3.85, 16.1], [3.85, 16.7], [3.85, 17.0],
    ],
    transmission: 0.015,
    rough: 0.45,
    relief: { pattern: "flutes", from: 8.42, to: 16.88, count: 28, depth: 0.12, fade: 0.05, night: 0.5 },
  },
  strap: {
    w: 2.5,
    t: 0.35,
    color: "#7a4228",
    stitch: { inset: 0.22, color: "#c8a07a" },
    across: [0.7071, 0, 0.7071],
    path: [
      // out of the cap's slot, the arch over to the left
      [1.6, 18.6, -1.6], [1.6, 19.4, -1.6], [1.45, 20.3, -1.45], [0.8, 20.9, -0.8], [-0.3, 21.05, 0.3],
      [-1.6, 20.75, 1.6], [-2.7, 20.2, 2.7], [-3.5, 19.4, 3.5], [-4.1, 18.4, 4.1],
      // the outer leg down to the bottom turn
      [-4.8, 17.4, 4.8], [-5.8, 14.1, 5.8], [-6.75, 11.0, 6.75], [-7.6, 8.0, 7.6], [-8.05, 5.2, 8.05],
      [-7.85, 4.15, 7.85], [-7.1, 3.75, 7.1],
      // the inner leg up to the rivet, its end under the outer leg
      [-6.1, 4.6, 6.1], [-5.3, 7.4, 5.3], [-4.7, 10.5, 4.7], [-4.3, 13.4, 4.3], [-4.25, 15.6, 4.25], [-4.5, 17.4, 4.5],
    ],
    rivets: { r: 0.26, h: 0.18, finish: "satine-nikel", at: [[-4.8, 17.4, 4.8]] },
  },
  details: [{ type: "button", y: 0.66, x: -1.0, side: "front", r: 0.27, ring: "beyaz" }],
  light: { kelvin: 2700, lumen: 200, y: 12.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 150 },
};

export default svela;
