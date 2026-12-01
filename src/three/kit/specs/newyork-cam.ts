import type { KitSpec } from ".";

// Height 250 mm and the Ø120 hat from the datasheet; the base is Ø113 from the photo (its "Ø120" there is the hat's,
// "100mm Alt" the template value). A cage of ~20 separate clear glass rods (Ø~9.6 mm, rounded ends in the photo, flat
// here) standing on a low boss of the base, under a plain chrome drum with a rolled top edge and a small knob. The dark
// patches on the drum and the boss are the studio's reflections. Only one photo (chrome) and no night photo: the LED
// is assumed under the hat, shining down through the cage, as on Regulus Cam.
const newyorkCam: KitSpec = {
  body: {
    profile: [
      [0, 0.15], [5.55, 0.15, 1], [5.62, 0.19], [5.65, 0.27, 1],
      // base wall, a rolled top edge into the flat top
      [5.65, 1.1], [5.65, 1.95, 1], [5.61, 2.3], [5.5, 2.55], [5.33, 2.7], [5.1, 2.75, 1],
      // the low boss the rods stand on, a fine line round its top
      [3.95, 2.75, 1], [3.95, 3.18, 1], [3.92, 3.25], [3.85, 3.28, 1], [3.6, 3.28, 1], [3.55, 3.3, 1], [0, 3.3],
    ],
    foot: { r: 5.3, h: 0.15 },
  },
  hat: {
    profile: [
      // a black holder round the LED, inside the rods' tops
      [0.3, 21.15], [2.0, 21.15, 1], [2.0, 21.44, 1], [2.01, 21.45, 1],
      // the drum: a small roll at the bottom edge, a plain wall, a larger roll into the flat top
      [5.9, 21.45, 1], [5.98, 21.48], [6.0, 21.56, 1], [6.0, 22.5], [6.0, 23.45, 1], [5.97, 23.85], [5.88, 24.15], [5.74, 24.38], [5.56, 24.5],
      [5.35, 24.55, 1],
      // the knob
      [0.5, 24.55, 1], [0.5, 24.8], [0.48, 24.9], [0.42, 24.97], [0.3, 25.0, 1], [0, 25.0],
    ],
    led: { y: 21.14, rIn: 0.3, rOut: 1.9 },
    fixed: [{ from: 21.15, to: 21.44, finish: "siyah" }],
  },
  // 20 rods Ø9.6 mm, nearly touching, outer edges from r 3.41 up to 3.54 (the photo widens upwards; far copies: a
  // plain wall as thick as a rod)
  glass: { profile: [[3.41, 3.3], [3.54, 21.45]], thickness: 0.96, rods: { count: 20, r: 0.48 } },
  light: { kelvin: 2700, lumen: 550, y: 21.14, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default newyorkCam;
