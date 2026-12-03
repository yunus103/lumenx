import type { KitSpec } from ".";

// Arya: a spot head on a pin at the top of a thin stem, over a drum base with a trumpet flare. Not in the catalogue:
// height 34 cm (a guess), the rest in proportion from the plain-background photos (3a1cc37d, 360613fb), fitted to
// 3a1cc37d (head turned left and tilted toward the camera). Base Ø11.2, stem Ø1.4, head Ø4.66 × 9.9, its axis
// 3.4 cm from the stem's.

// the head's pivot: its height on the stem, the side it stands out to (degrees about the stem, 0 = left), its axis off the stem's
const PIN = 31;
const TURN = 0;
const OFF = 3.4;
const arya: KitSpec = {
  body: {
    profile: [
      [0, 0.4], [5.44, 0.4, 1], [5.58, 0.5], [5.6, 0.65, 1], [5.6, 2.6], [5.57, 2.8], [5.47, 2.92], [5.26, 2.98],
      [4.48, 3.15], [3.7, 3.4], [2.91, 3.75], [2.24, 4.2], [1.74, 4.8], [1.4, 5.4], [1.18, 6], [1.03, 6.6], [0.96, 7.1, 1],
      [0.96, 7.4, 1], [0.7, 7.45, 1], [0.7, 20], [0.7, 33.5], [0.63, 33.8], [0.42, 33.98], [0, 34.02],
    ],
    foot: { r: 5.43, h: 0.4 },
  },
  parts: [
    // the pin from the stem to the head's side
    { kind: "tube", at: [0, PIN, 0], rot: [0, TURN, 0], path: [[-0.5, 0, 0], [-(OFF - 2.2), 0, 0]], size: [1.0, 1.0], round: 0.2 },
  ],
  head: { at: [-OFF * Math.cos((TURN * Math.PI) / 180), PIN, OFF * Math.sin((TURN * Math.PI) / 180)], rot: [-40, TURN, 0] },
  // the head, in its own frame: a tube with the LED's lens recessed in its lower end
  hat: {
    profile: [
      [0, -6.42], [1.62, -6.42, 1], [1.7, -6.5], [1.92, -6.86, 1], [2.24, -6.9], [2.32, -6.82], [2.33, -6.6, 1],
      [2.33, 2.8, 1], [2.3, 2.94], [2.2, 3.0, 1], [0, 3.0],
    ],
    led: { y: -6.44, rIn: 0, rOut: 1.6 },
  },
  light: { kelvin: 2700, lumen: 550, y: -6.44, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default arya;
