import type { KitSpec } from ".";

// Height 165 mm, top Ø70 and base Ø100 from the labelled dimension photo; the studio photo's proportions agree (Ø101.6
// base, Ø70 lip at 165 mm). A white stone vase (balusters: a straight drum, a creased torus ring, a bulb, a neck and a
// rolled lip round a flower mouth), lit from inside by a dome LED module pushed into a cavity underneath. The whole
// body is a stone zone whatever the finish (the seven listed metal finishes don't show in any photo). The module is
// the hidden opal shell inside the base: the lamp's light source, unseen.
const nergis: KitSpec = {
  body: {
    profile: [
      [0, 0.03], [5.0, 0.03, 1], [5.06, 0.07], [5.075, 0.18],
      // the drum, rounding into the crease under the ring
      [5.075, 0.55], [5.075, 0.85], [5.078, 1.15], [5.08, 1.45], [5.08, 1.75], [5.08, 2.05], [5.078, 2.35],
      [5.07, 2.65], [5.04, 2.95], [4.92, 3.22], [4.76, 3.46], [4.64, 3.66, 1],
      // the torus ring
      [4.66, 3.76], [4.84, 3.97], [4.985, 4.2], [5.055, 4.47], [5.05, 4.75], [4.995, 5.01], [4.85, 5.25],
      [4.67, 5.46], [4.49, 5.67], [4.37, 5.88, 1],
      // the bulb into the neck
      [4.48, 6.16], [4.6, 6.41], [4.703, 6.66], [4.768, 6.93], [4.814, 7.2], [4.845, 7.48], [4.852, 7.75],
      [4.827, 8.03], [4.774, 8.3], [4.712, 8.56], [4.632, 8.83], [4.535, 9.08], [4.424, 9.34], [4.297, 9.58],
      [4.165, 9.82], [4.027, 10.06], [3.88, 10.3], [3.729, 10.52], [3.576, 10.75], [3.424, 10.97], [3.272, 11.21],
      [3.128, 11.44], [2.99, 11.68], [2.857, 11.92], [2.747, 12.16], [2.668, 12.42], [2.608, 12.69], [2.588, 12.96],
      [2.602, 13.24], [2.64, 13.52], [2.71, 13.78], [2.818, 14.03], [2.958, 14.27], [3.13, 14.48], [3.3, 14.69],
      // the rolled lip, a flat top ring and the mouth
      [3.43, 14.93], [3.5, 15.2], [3.5, 15.42], [3.45, 15.64], [3.35, 15.85], [3.2, 16.06], [3.0, 16.24],
      [2.79, 16.38], [2.59, 16.46], [2.42, 16.5, 1], [2.33, 16.47], [2.29, 16.39, 1],
      [2.28, 15.6], [2.28, 14.9], [2.28, 14.2], [2.28, 13.5, 1], [0, 13.5],
    ],
    // the module's black base, recessed in the cavity: unseen from the side
    foot: { r: 3.6, h: 0.03 },
    fixed: [
      {
        from: 0.03,
        to: 16.5,
        stone: { color: "#e3e3de", speckle: 0.6, pores: 1, glow: { strength: 3, fade: 3, up: 16 } },
      },
    ],
  },
  // the dome LED module in the cavity under the vase (setup photos), hidden by the stone
  opal: {
    profile: [
      [0, 1.2], [2.6, 1.2, 1], [2.6, 1.9], [2.6, 2.6], [2.5, 3.2], [2.25, 3.7], [1.85, 4.1], [1.3, 4.35], [0.65, 4.47],
      [0, 4.5],
    ],
    transmission: 0.012,
  },
  light: { kelvin: 2700, lumen: 300, y: 2.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default nergis;
