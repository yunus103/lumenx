import type { KitSpec } from ".";

// A new lamp (2026-12-18), no datasheet: H 170 and cap Ø60 from Light Design's dimension photo, proportions from the
// studio photos. They give base Ø91 at 170 mm against the photo's "Ø100" label (cap Ø58 fits its Ø60). A glossy
// lacquered base of three stepped drums under a smooth white opal tube and a cap with a rounded top edge, on a
// black foot ring. Charge port and touch key are underneath, unseen.
const inci: KitSpec = {
  body: {
    profile: [
      [0, 0.5], [4.42, 0.5, 1], [4.51, 0.53], [4.545, 0.6], [4.55, 0.7, 1],
      // the base drum, its top edge rolled
      [4.55, 1.1], [4.55, 1.5], [4.55, 1.9], [4.55, 2.38, 1],
      [4.54, 2.53], [4.5, 2.67], [4.43, 2.76], [4.33, 2.8, 1],
      // the middle step
      [3.56, 2.8, 1], [3.51, 2.83, 1], [3.51, 3.2], [3.51, 3.55], [3.51, 3.8, 1],
      [3.495, 3.89], [3.46, 3.95], [3.4, 3.98, 1],
      // the collar round the tube's foot
      [2.95, 3.98, 1], [2.9, 4.01, 1], [2.9, 4.4], [2.9, 4.77, 1], [2.89, 4.85], [2.86, 4.9, 1],
      // a hair-thin core through the tube (hidden)
      [0.05, 4.9, 1], [0.05, 15.43, 1],
      // the cap, its bottom edge eased, its top edge well rounded
      [2.86, 15.43, 1], [2.9, 15.47, 1], [2.9, 15.9], [2.9, 16.35, 1],
      [2.885, 16.55], [2.84, 16.72], [2.76, 16.85], [2.64, 16.94], [2.48, 16.99], [2.3, 17.0, 1], [0, 17.0],
    ],
    foot: { r: 4.4, h: 0.5 },
  },
  // the smooth opal tube, its ends hidden in the collar and the cap
  opal: {
    profile: [
      [2.78, 4.75], [2.78, 5.5], [2.78, 6.25], [2.78, 7.0], [2.78, 7.75], [2.78, 8.5], [2.78, 9.25], [2.78, 10.0],
      [2.78, 10.75], [2.78, 11.5], [2.78, 12.25], [2.78, 13.0], [2.78, 13.75], [2.78, 14.5], [2.78, 15.25], [2.78, 15.5],
    ],
    transmission: 0.015,
    rough: 0.35,
  },
  light: { kelvin: 2700, lumen: 300, y: 10, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 150 },
};

export default inci;
