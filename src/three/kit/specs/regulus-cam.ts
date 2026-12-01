import type { KitSpec } from ".";

// Height 290 mm and the Ø80 cap from the datasheet; the base is Ø131 from the photos (1.64 caps on both, as the
// datasheet drawing's ~Ø130); its "100mm Alt" is the template value and its 130 × 30 mm the wireless charging cassette.
// A cage of ~24 clear solid glass rods (Ø~9 mm) held in black notched holders between a metal cap with a knob and a
// stepped base. Charge port and touch key are underneath
// (datasheet), unseen. No night photo: the LED is assumed in the cap, shining down through the cage.
const regulusCam: KitSpec = {
  body: {
    profile: [
      [0, 0.12], [6.45, 0.12, 1], [6.52, 0.15], [6.55, 0.22, 1],
      // plinth wall, a chamfer up to the ledge, the second step with a rounded top edge
      [6.55, 1.48, 1], [6.0, 1.95, 1], [5.28, 1.95, 1], [5.28, 2.68, 1], [5.26, 2.76], [5.21, 2.81], [5.13, 2.83, 1],
      // a fine groove under the collar that holds the rods
      [4.06, 2.83, 1], [3.85, 2.88, 1], [3.85, 2.96, 1], [4.0, 2.98, 1],
      [4.0, 4.52, 1], [3.98, 4.56], [3.94, 4.58, 1], [3.5, 4.58, 1],
      // the black notched rod holder, a hair step above the collar's rim; its top face metal
      [3.49, 4.59, 1], [3.49, 5.14, 1], [3.48, 5.15, 1], [0, 5.15],
    ],
    foot: { r: 6.1, h: 0.12 },
    fixed: [{ from: 4.59, to: 5.14, finish: "siyah" }],
  },
  hat: {
    profile: [
      // the upper rod holder, black, round the LED
      [0.3, 25.8], [3.49, 25.8, 1], [3.49, 26.19, 1], [3.5, 26.2, 1],
      // the cap: a plain drum, a small roll into the flat top and the knob
      [4.0, 26.2, 1], [4.0, 28.28, 1], [3.98, 28.35], [3.93, 28.39], [3.85, 28.4, 1],
      [0.62, 28.4, 1], [0.62, 28.72], [0.6, 28.84], [0.54, 28.93], [0.44, 28.98], [0.3, 29.0, 1], [0, 29.0],
    ],
    led: { y: 25.79, rIn: 0.3, rOut: 3.4 },
    fixed: [{ from: 25.8, to: 26.19, finish: "siyah" }],
  },
  // the rod cage: 24 rods Ø9 mm, outer edges at r 3.95, nearly touching (far copies: a plain wall as thick as a rod)
  glass: { profile: [[3.95, 4.58], [3.95, 26.2]], thickness: 0.9, rods: { count: 24, r: 0.45 } },
  light: { kelvin: 2700, lumen: 550, y: 25.79, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default regulusCam;
