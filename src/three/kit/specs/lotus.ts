import type { KitSpec } from ".";

// Height 230 mm from the 2027 catalogue, proportions from the studio photo: a Ø69 base and a Ø136 hat rim (catalogue
// "base Ø100, head Ø65": swapped, and the hat is far wider than 100 in every photo). The gallery's close-up shows the
// underside: a thin wooden rim round a recessed ring that glows round the body; the night photos light the cone under it.
const lotus: KitSpec = {
  body: {
    // oak (the photo's pale ray flecks), quarter-sawn: a vertical pith far off to the side and behind gives straight streaks
    grain: { pith: [-18, 12, -12], dir: [0, 1, 0], ring: 0.2, contrast: 0.3, pores: 1.5, figure: { wood: "oak", flecks: 1.5 } },
    profile: [
      // a thin black rubber foot under a softly rounded bottom edge
      [0, 0.12], [3.22, 0.12, 1], [3.33, 0.15], [3.41, 0.22], [3.445, 0.32],
      // one straight cone up into the hat
      [3.45, 0.45], [3.392, 1.05], [3.334, 1.65], [3.277, 2.25], [3.219, 2.85], [3.161, 3.45], [3.103, 4.05],
      [3.046, 4.65], [2.988, 5.25], [2.93, 5.85], [2.872, 6.45], [2.814, 7.05], [2.757, 7.65], [2.699, 8.25],
      [2.641, 8.85], [2.583, 9.45], [2.526, 10.05], [2.468, 10.65], [2.41, 11.25], [2.352, 11.85], [2.294, 12.45],
      [2.237, 13.05], [2.179, 13.65], [2.121, 14.25], [2.063, 14.85], [2.006, 15.45], [1.948, 16.05], [1.89, 16.65],
      [1.832, 17.25], [1.774, 17.85], [1.717, 18.45], [1.688, 18.75, 1], [0, 18.75],
    ],
    foot: { r: 3.2, h: 0.12 },
  },
  hat: {
    // a side-grain blank of its own: near-horizontal oak streaks across the cone with pale ray flecks, parallel on the top
    grain: { pith: [0, 21, -40], dir: [1, 0.04, 0.12], ring: 0.13, contrast: 0.15, pores: 1.2, figure: { wood: "oak", streaks: 0.8, flecks: 1.5 } },
    profile: [
      // the glowing ring recessed inside a thin rim, the rim's rounded lip, the straight cone, a rounded top edge
      [1.65, 18.75], [6.3, 18.75, 1], [6.3, 18.45, 1], [6.6, 18.45], [6.71, 18.48], [6.78, 18.55], [6.8, 18.68],
      [6.637, 19.087], [6.474, 19.494], [6.312, 19.901], [6.149, 20.308], [5.986, 20.715], [5.823, 21.122],
      [5.66, 21.529], [5.498, 21.936], [5.335, 22.343], [5.172, 22.75], [5.12, 22.88], [5.03, 22.96], [4.88, 23, 1],
      // brass touch disc on the top, nearly flush
      [1.0, 23, 1], [1.0, 23.005, 1], [1.0, 23.035], [0.98, 23.055], [0.82, 23.055], [0, 23.055],
    ],
    led: { y: 18.74, rIn: 1.72, rOut: 6.25, wash: { metal: 0.15, wood: 3 } },
    fixed: [{ from: 23.005, to: 23.1, finish: "gold", brush: 0.3 }],
  },
  details: [
    { type: "usbc", y: 2.2, x: 0, side: "back", r: 0.58 },
    { type: "hole", y: 4.0, x: 0, side: "back", r: 0.08 },
  ],
  // the photos' stain (golden oak, deeper than Aran's honey beech), not the kayin calibrated on Defne
  woodTone: { kayin: { early: "#c4803e", late: "#76401a", rough: 0.5, clearcoat: 0.15, contrast: 1.4 } },
  light: { kelvin: 2700, lumen: 550, y: 18.74, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default lotus;
