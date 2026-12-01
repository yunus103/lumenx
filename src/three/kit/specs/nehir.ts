import type { KitSpec } from ".";

// Height 280 mm from the gallery's dimension photo and catalogue p.35, proportions from the studio photo: body Ø85,
// dome Ø197 × 8 cm, its flat top Ø90, the brass cone finial Ø47. The dimension photo labels the body Ø75 × 12.5, the
// dome Ø185 × 7.5 and the top Ø90 (the catalogue's "head Ø90" is that top, not the dome). The porcelain dome glows at
// night (night photos), so it is the opal shade turned from its profile; its fine vertical ribs (100 round it: 6 mm
// apart on the studio photo's front) are moulded flutes, a smooth band above the rim, fading out under the flat top.
const nehir: KitSpec = {
  body: {
    // straight fine darker streaks round the drum, no visible pores or flecks
    grain: { pith: [0.3, 12, -14], dir: [0.02, 1, 0], ring: 0.16, contrast: 0.2, pores: 0.3, figure: { wood: "oak", streaks: 0.7, flecks: 0 } },
    profile: [
      [0, 0.15], [4.08, 0.15, 1], [4.17, 0.18], [4.22, 0.25], [4.245, 0.36], [4.25, 0.5],
      [4.25, 1.0], [4.25, 1.5], [4.25, 2.0], [4.25, 2.5], [4.25, 3.0], [4.25, 3.5], [4.25, 4.0], [4.25, 4.5],
      [4.25, 5.0], [4.25, 5.5], [4.25, 6.0], [4.25, 6.5], [4.25, 7.0], [4.25, 7.5], [4.25, 8.0], [4.25, 8.5],
      [4.25, 9.0], [4.25, 9.5], [4.25, 10.0], [4.25, 10.5], [4.25, 11.0], [4.25, 11.5], [4.25, 12.0], [4.25, 12.55, 1],
      // the thin brass lid, its edge rounded, a round collar on it and the stem up into the dome
      [4.255, 12.56, 1], [4.26, 12.6], [4.26, 12.66], [4.24, 12.7, 1],
      [0.93, 12.7, 1], [0.95, 12.72], [0.96, 12.77], [0.96, 12.95], [0.95, 13.0], [0.92, 13.03, 1],
      [0.79, 13.03, 1], [0.79, 15.0], [0.79, 17.0], [0.79, 19.0, 1], [0, 19.0],
    ],
    foot: { r: 4.08, h: 0.15 },
    fixed: [{ from: 12.55, to: 19.0, finish: "gold", brush: 0.35 }],
  },
  shade: {
    opal: true,
    profile: [
      [9.84, 17.45], [9.836, 17.89], [9.797, 18.33], [9.728, 18.77], [9.632, 19.2], [9.513, 19.62], [9.373, 20.04],
      [9.214, 20.45], [9.037, 20.86], [8.843, 21.26], [8.633, 21.64], [8.406, 22.02], [8.164, 22.39], [7.905, 22.75],
      [7.63, 23.1], [7.34, 23.43], [7.035, 23.75], [6.716, 24.05], [6.384, 24.35], [6.052, 24.64], [5.682, 24.86],
      [5.266, 25.01], [4.837, 25.11], [4.404, 25.2], [3.968, 25.27], [3.529, 25.32], [3.09, 25.36], [2.649, 25.39],
      [2.208, 25.41], [1.766, 25.43], [1.325, 25.44], [0.883, 25.45], [0.442, 25.46], [0, 25.46],
    ],
    y: 17.45, h: 8.0, rBottom: 9.84, rTop: 4.5, thickness: 0.2, tape: 0, transmission: 0.014, liner: 0.03,
    relief: { pattern: "flutes", from: 17.95, to: 24.3, count: 100, depth: 0.06, fade: [0.4, 1.2], night: 0.6 },
  },
  // the brass cone finial on a thin upright rim, brass on both woods
  topButton: {
    r: 2.35, h: 2.54, finish: "gold",
    shape: [
      [0, 0], [1, 0, 1], [1, 0.05], [0.985, 0.065, 1], [0.75, 0.29], [0.51, 0.52], [0.27, 0.75], [0.05, 0.965], [0.02, 0.99], [0, 1],
    ],
  },
  details: [
    { type: "button", y: 5.0, x: -3.35, side: "front", r: 0.3 },
    { type: "usbc", y: 2.4, x: -3.35, side: "front", r: 0.65 },
  ],
  woodTone: { kayin: { early: "#de8a40", late: "#9c4c1c", rough: 0.55, clearcoat: 0.12 } },
  light: { kelvin: 2700, lumen: 350, y: 19.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 120, spill: 150 },
};

export default nehir;
