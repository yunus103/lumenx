import type { KitSpec } from ".";

// A price-list lamp with one small photo: H 280 mm from the 2027 catalogue (p.35), proportions from the photo. The
// catalogue's base Ø75 / head Ø90 don't fit it: the photo draws the body Ø80 and the porcelain shade Ø183 (twice the
// body), so the "head" figure may be the shade's top or another lamp's (client). A walnut drum on a rubber foot, a
// brass lid plate with a small collar, a Ø15 brass stem, and a glazed white porcelain cone with 10 rows of raised
// bumps, a rounded rim and a flat top carrying a brass cone finial. The brass can't follow the wood: fixed `gold`. No
// night photo: the LED is assumed to sit under the porcelain's top, the porcelain glowing faintly (guessed).
const hazer: KitSpec = {
  body: {
    // straight-grained walnut: streaks running up the drum, no ring arches
    grain: { pith: [0.3, 12, -20], dir: [0.02, 1, 0], ring: 0.24, contrast: 0.18, figure: { wood: "oak" } },
    profile: [
      [0, 0.15], [3.9, 0.15, 1], [3.96, 0.18], [3.99, 0.25, 1],
      [3.99, 12.45, 1],
      // brass: the lid plate with eased edges, the collar at the stem's foot, the stem up into the shade
      [4.02, 12.45, 1], [4.03, 12.5], [4.03, 12.8], [4.01, 12.86], [3.96, 12.88, 1],
      [0.92, 12.88, 1], [0.92, 13.0], [0.89, 13.04], [0.84, 13.06, 1],
      [0.78, 13.06, 1], [0.78, 24.7, 1], [0, 24.7],
    ],
    foot: { r: 3.85, h: 0.15 },
    fixed: [{ from: 12.45, to: 24.7, finish: "gold" }],
  },
  hat: {
    // the LED housing hidden under the porcelain's top, and the brass cone finial on it
    profile: [
      [0.76, 24.7], [3.0, 24.7, 1], [3.0, 25.8, 1], [1.95, 25.8, 1], [1.95, 25.92, 1],
      [0.12, 27.9, 1], [0.07, 27.96], [0, 28],
    ],
    led: { y: 24.69, rIn: 0.85, rOut: 2.9 },
    // `to` above the tip: the spline through the tip may overshoot it a hair
    fixed: [{ from: 24.7, to: 28.1, finish: "gold" }],
    // the porcelain shade: open underneath, its rim rolled into a round bead, the bumpy cone, a soft shoulder, the
    // flat top round the finial
    opal: {
      profile: [
        [8.5, 17.96], [8.72, 17.9], [8.95, 17.92], [9.1, 18.02], [9.17, 18.18], [9.12, 18.38, 1],
        [8.765, 18.957], [8.41, 19.533], [8.055, 20.11], [7.7, 20.687], [7.345, 21.263], [6.99, 21.84], [6.635, 22.417],
        [6.28, 22.993], [5.925, 23.57], [5.57, 24.147], [5.215, 24.723], [4.86, 25.3],
        [4.72, 25.52], [4.52, 25.72], [4.22, 25.86], [3.9, 25.9], [3.3, 25.9], [2.6, 25.9], [1.95, 25.9],
      ],
      transmission: 0.008,
      // the glaze is a warm off-white, greyer than the default opal
      tint: "#e2ded6",
      // 10 staggered rows of 28 round bumps over the cone, creased valleys between
      relief: { pattern: "bumps", from: 18.4, to: 25.3, rows: 10, count: 28, depth: 0.15, size: [0.75, 1.0], fade: 0.15 },
    },
  },
  details: [
    { type: "button", y: 5.0, x: -3.2, side: "front", r: 0.22, ring: "gold" },
    { type: "usbc", y: 2.4, x: -3.2, side: "front", r: 0.45 },
  ],
  woodTone: { ceviz: { early: "#7a4220", late: "#3a1a08", rough: 0.45, clearcoat: 0.35, coatRough: 0.2, contrast: 1.4 } },
  light: { kelvin: 2700, lumen: 550, y: 24.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default hazer;
