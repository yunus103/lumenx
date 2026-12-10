import type { KitSpec, Part } from ".";

// Bilham (Light Design "Biham"): a round stepped base, a clear glass cylinder standing in the base drum and held at its
// top by a ring collar, a white opal pillar candle on the base's floor, two flat uprights from the base's lower disc to
// a round handle bar between their tops. Not a square frame: the base and collar are turned, so it is built as a body
// (the base) with assembly parts (uprights, handle, collar), the candle as the top-level opal and the cylinder as the
// top-level glass (as Furud). The large size ("22x60" photos): 50 cm tall from the datasheet, whose drawing has the
// large photo's proportions (3.1 : 1, the small's 2.7-2.85); everything else from that photo at that height: base
// Ø16.8, uprights 16.0 outside, glass Ø11.6 (likely the datasheet's "120mm"), collar Ø12.7, candle Ø8.0 × 23.3.

// the uprights' centres either side of the axis; their front face and (a guess: no side photo) depth
const X = 7.45;
const BAR: [number, number] = [1.1, 1.1];
const HANDLE = 48.9;

const upright = (s: number): Part => ({ kind: "tube", path: [[s * X, 1.88, 0], [s * X, 50, 0]], size: BAR, round: 0.12 });
// the small collars between the handle bar and the uprights
const stub = (s: number): Part => ({ kind: "tube", path: [[s * 6.5, HANDLE, 0], [s * (X - 0.5), HANDLE, 0]], r: 0.55 });

const bilham: KitSpec = {
  // a large lamp: on a console, not on the dining table
  mount: "console",
  body: {
    profile: [
      // the lower disc, its edges rounded
      [0, 0.1], [8.1, 0.1, 1], [8.28, 0.17], [8.37, 0.35], [8.38, 0.5, 1], [8.38, 1.5, 1], [8.36, 1.68], [8.3, 1.8],
      [8.18, 1.88, 1],
      // the drum the uprights stand against and the glass stands in
      [6.9, 1.88, 1], [6.9, 2.6], [6.9, 3.3], [6.9, 3.98, 1], [6.87, 4.08], [6.8, 4.12, 1],
      // the rim round the glass, the floor sunk inside it
      [6.05, 4.12, 1], [6.05, 3.7, 1], [0, 3.7],
    ],
    foot: { r: 8.0, h: 0.1 },
  },
  parts: [
    upright(-1),
    upright(1),
    // the handle bar and its end collars
    { kind: "tube", path: [[-6.5, HANDLE, 0], [6.5, HANDLE, 0]], r: 0.73 },
    stub(-1),
    stub(1),
    // the ring collar round the glass's top, an inward lip over its rim
    {
      kind: "turned",
      profile: [[5.98, 37.0, 1], [6.35, 37.0, 1], [6.35, 38.6, 1], [6.32, 38.71], [6.24, 38.75, 1], [5.4, 38.75, 1], [5.4, 38.5, 1], [5.98, 38.5, 1], [5.98, 37.0]],
    },
  ],
  // the white opal candle on the base's floor, a rounded top edge round a slightly dished top
  opal: {
    profile: [[0, 3.72], [4.0, 3.72, 1], [4.0, 26.85, 1], [3.99, 26.93], [3.95, 26.99], [3.88, 27.0, 1], [3.3, 26.95], [1.5, 26.86], [0, 26.84]],
    transmission: 0.012,
    // the photos' warm ivory wax
    tint: "#f0e4d8",
  },
  // the clear cylinder, from the base's floor up into the collar
  glass: { profile: [[5.8, 3.75], [5.8, 38.6]], thickness: 0.3 },
  // the photos' near-black satin powder coat (faces ~RGB 50 on the 242 background), far darker than the kit's RAL 7016
  // and the "gri" photos' polished bright silver (chrome-like), not the kit's dark grey powder coat
  antique: [
    { finish: "antrasit", hex: "#1c1d1f", rough: 0.55, metal: 0.3, patina: 0 },
    { finish: "gri", hex: "#e0e2e6", rough: 0.13, metal: 1, patina: 0 },
  ],
  light: { kelvin: 2700, lumen: 550, y: 24, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default bilham;
