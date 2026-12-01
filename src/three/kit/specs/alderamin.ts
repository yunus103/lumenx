import type { KitSpec } from ".";

// Height 260 mm from the datasheet, proportions from the eight studio photos (all agree: height 2.85 bases, shade
// 1.85 bases), giving a Ø9.0 base and a Ø16.7 shade. The datasheet's Ø190 head and Ø100 base don't fit its own
// drawing, which is drawn in the photos' proportions. The drum is an octagon (flat plateaus of light between sharp
// folds on every finish's photo), a flat facing the front; the shoulder above it is round. A shallow dish in the
// body's finish sits at the stem's top, mostly hidden inside the shade's bottom rim; the lamp holder inside the shade
// is unseen, copied in kind from Siena. The shade: a crisp paper accordion, bare zigzag rims, open at the top.
// Charge port and touch key are underneath, unseen.
const alderamin: KitSpec = {
  body: {
    profile: [
      // the octagonal drum on its rubber foot, a flat ledge at its top where the round shoulder starts
      [0, 0.5], [4.5, 0.5, 1], [4.5, 3.75, 1], [4.4, 3.75, 1],
      // the round shoulder bending into the trumpet
      [4.36, 3.95], [4.2, 4.2], [3.95, 4.45], [3.6, 4.68], [3.15, 4.88], [2.6, 5.05], [2.15, 5.22], [1.8, 5.45],
      [1.52, 5.7], [1.3, 5.95], [1.14, 6.2], [1.02, 6.45], [0.92, 6.7], [0.83, 6.95], [0.75, 7.2], [0.68, 7.45],
      [0.63, 7.7], [0.6, 7.82, 1],
      // the collar at the trumpet's top, the thin stem, the nut under the dish
      [0.68, 7.84, 1], [0.7, 7.92], [0.7, 8.1], [0.68, 8.18, 1], [0.4, 8.18, 1], [0.38, 15.58, 1],
      [0.68, 15.58, 1], [0.72, 15.63], [0.72, 15.84], [0.68, 15.9, 1],
      // the dish's wide shallow underside, its rim, its flat top face and the lamp holder inside the shade
      [1.26, 15.98], [1.86, 16.08], [2.3, 16.18], [2.62, 16.3], [2.88, 16.42], [3.06, 16.55], [3.17, 16.7], [3.22, 16.9],
      [3.22, 17.3, 1], [3.12, 17.35, 1], [1.0, 17.35, 1], [1.0, 19.0], [0.9, 19.2, 1], [0, 19.2],
    ],
    foot: { r: 3.9, h: 0.5, rBottom: 3.55, round: 0.25 },
    // angle 8: a flat squarely facing the front camera (azimuth 8), as in every photo; the ledge and the shoulder's
    // start stay octagonal, turning round over 6 mm
    facets: { n: 8, across: "flats", from: 0.5, to: 3.75, angle: 8, blend: 0.6 },
  },
  shade: {
    y: 17.55, h: 8.5, rBottom: 8.35, rTop: 3.6, thickness: 0.05, tape: 0, transmission: 0.02, liner: 0.03,
    // the valleys stop short of the rims: V notches 4.5 mm up into the bottom rim, the ridges standing 7 mm up past
    // the top one as spikes (magnified photo crops)
    pleats: { count: 28, depth: 1.8, depthTop: 1.0, shadow: 0.6, rim: { bottom: 0.45, top: 0.7 } },
    fabric: "smooth",
    color: "#D8D3B3",
    optionColor: true,
  },
  light: { kelvin: 2700, lumen: 550, y: 19.6, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
  reflections: 3,
};

export default alderamin;
