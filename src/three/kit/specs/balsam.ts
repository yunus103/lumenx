import type { KitSpec, Part } from ".";

// Balsam Aplik: a cone fabric shade on a tall thin stem, held off the wall by a short arm on a round rose. Price-list
// product; the 2027 catalogue (k.pdf) gives H 600 mm and Ø100/150 (template-like: the photos' proportions give a
// Ø17.5 shade at H 60, the same on the front, side and price-list photos, so H wins). From the catalogue's face-on
// photo at H 60: shade Ø17.5/12.6 × 18.7, rose Ø10.6 with the arm at 34.8, stem Ø1.7 with a collar and a flared cup
// under the shade. Arm from the rose to the stem's axis ~8.6 (side photos). The wireless module in the shade's top is
// hidden in the product photos: white as the catalogue's room photo shows, on a spider as Linden's.
const Y_ARM = 34.8;
const stem: [number, number][] = Array.from({ length: 10 }, (_, i) => [0.86, 0.45 + (i * (40.3 - 0.45)) / 9]);

const balsam: KitSpec = {
  mount: "wall",
  finish: "krom",
  body: {
    profile: [
      [0, 0], [0.42, 0.04], [0.7, 0.16], [0.86, 0.45, 1], ...stem.slice(1, -1), [0.86, 40.3, 1], [1.05, 40.3, 1], [1.05, 41.1, 1], [1.15, 41.1, 1],
      [3.4, 41.85, 1], [3.4, 41.95, 1], [0, 41.95],
    ],
    foot: { r: 0, h: 0 },
  },
  parts: [
    // the wall rose, its axis out of the wall, and the collar where the arm leaves it
    { kind: "turned", at: [0, Y_ARM, -12], rot: [90, 0, 0], profile: [[0, 0], [5.2, 0, 1], [5.3, 0.1], [5.3, 1.4], [5.2, 1.62], [5.0, 1.75], [4.75, 1.8, 1], [0, 1.8]] },
    { kind: "turned", at: [0, Y_ARM, -10.2], rot: [90, 0, 0], profile: [[0, 0], [1.05, 0, 1], [1.05, 0.7, 1], [0, 0.7]] },
    // the arm from the rose to the stem
    { kind: "tube", path: [[0, Y_ARM, -9.5], [0, Y_ARM, 0]], r: 0.75 },
    // the wireless module on its spider in the shade's top
    { kind: "turned", finish: "beyaz", profile: [[0, 58.4], [3.6, 58.4, 1], [3.6, 59.8, 1], [0, 59.8]] },
    ...[0, 120, 240].map((a): Part => ({
      kind: "rod", r: 0.1, points: [[3.5 * Math.sin((a * Math.PI) / 180), 59.1, 3.5 * Math.cos((a * Math.PI) / 180)], [6.2 * Math.sin((a * Math.PI) / 180), 59.7, 6.2 * Math.cos((a * Math.PI) / 180)]],
    })),
  ],
  shade: {
    y: 41.3, h: 18.7, rBottom: 8.75, rTop: 6.3, thickness: 0.1, tape: 0.45, transmission: 0.02, liner: 0.03,
    color: "#ffd4ae",
    tapeColor: "#ffd4ae",
  },
  light: { kelvin: 2700, lumen: 550, y: 51, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default balsam;
