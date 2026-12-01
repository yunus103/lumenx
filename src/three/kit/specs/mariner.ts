import type { KitSpec } from ".";

// Height 150 mm and the Ø80 head from the datasheet (and the catalogue p.26); the rest from the one photo, which draws
// the base Ø~94 (the datasheet's "100mm Alt" is the template value). The drum and cap are round: the sharp vertical
// bands on both are studio reflections (same angles on both, round outlines top and bottom). A drum on a black rubber
// ring, a collar holding a clear tube of 28 round reeds, a steel threaded rod through the middle to the cap. No night
// photo: the LED is assumed under the cap ("side and down" light), as Regulus Cam's. The photo's finish is olive
// brushed brass with little patina: eskitme as an antique brass, greener and lighter than Avena's.
const mariner: KitSpec = {
  body: {
    profile: [
      // the black rubber ring, the drum with a small round on its top edge, the flat top face
      [0, 0.02], [4.3, 0.02, 1], [4.48, 0.07], [4.6, 0.18], [4.65, 0.58, 1], [4.68, 0.59, 1], [4.68, 4.12, 1], [4.66, 4.2], [4.6, 4.24], [4.52, 4.25, 1],
      // the collar holding the glass, a fine shadow groove at its foot
      [3.98, 4.25, 1], [3.9, 4.3, 1], [3.95, 4.34, 1], [3.95, 4.76, 1], [3.93, 4.8, 1],
      // the brass disc inside the glass, a short boss and the threaded rod up into the cap
      [0.43, 4.8, 1], [0.42, 4.81, 1], [0.42, 5.05, 1], [0.3, 5.05, 1], [0.3, 14.2, 1], [0, 14.2],
    ],
    foot: { r: 4.0, h: 0.02 },
    fixed: [
      { from: 0.02, to: 0.58, finish: "siyah", rough: 0.8 },
      { from: 4.81, to: 14.2, finish: "satine-nikel" },
    ],
    brush: 0.3,
  },
  hat: {
    // the cap: a plain band, a small round into the flat top
    profile: [[0.32, 14.2], [4.0, 14.2, 1], [4.0, 14.86, 1], [3.97, 14.96], [3.89, 15, 1], [0, 15]],
    led: { y: 14.19, rIn: 0.35, rOut: 3.3 },
    brush: 0.3,
  },
  glass: { profile: [[3.86, 4.8], [3.86, 14.2]], thickness: 0.4, flutes: { count: 28, depth: 0.3 } },
  antique: { finish: "eskitme", hex: "#AEB27E", rough: 0.3, metal: 0.9, patina: 0.2 },
  light: { kelvin: 2700, lumen: 550, y: 14.19, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default mariner;
