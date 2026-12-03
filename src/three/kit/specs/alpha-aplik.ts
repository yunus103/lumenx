import type { KitSpec } from ".";

// Alpha Aplik: the table Alpha's red shade and charging module on a wall bracket (a rose, a short arm, a stem with a
// socket collar). Catalogue (k.pdf): base Ø100, head Ø150, H 250 mm; the shade as the table Alpha's (Ø12.1/8.4 × 13),
// the rest in proportion from the room photos (no plain-background photo: compared by eye). Rose Ø8.6, arm 8 cm from
// the rose to the stem (a guess), stem Ø1.1, height 24.2.
const alphaAplik: KitSpec = {
  mount: "wall",
  finish: "gold",
  body: {
    profile: [
      [0, 0], [0.45, 0.02], [0.55, 0.15, 1], [0.55, 3], [0.55, 6], [0.55, 9.6, 1], [0.88, 9.6, 1], [0.88, 10.3], [0.95, 10.4], [0.95, 10.6], [0.88, 10.7], [0.88, 11.2, 1], [0, 11.2],
    ],
    foot: { r: 0, h: 0 },
  },
  parts: [
    // the wall rose, its axis out of the wall
    { kind: "turned", at: [0, 5.5, -10], rot: [90, 0, 0], profile: [[0, 0], [4.1, 0], [4.3, 0.2], [4.3, 1.1], [4.1, 1.35], [2.4, 1.4, 1], [2.35, 1.5], [2.1, 1.9], [1.6, 2.2], [1.1, 2.3, 1], [1.0, 2.6], [1.0, 3.0], [0, 3.0]] },
    // the arm from the rose to the stem
    { kind: "tube", path: [[0, 5.5, -8], [0, 5.5, 0]], r: 0.62 },
    // the charging module in the shade's top
    { kind: "turned", at: [0, 0, 0], finish: "siyah", profile: [[0, 22.4], [3.4, 22.4, 1], [3.4, 23.3, 1], [4.3, 23.3, 1], [4.3, 23.55, 1], [3.4, 23.55, 1], [3.4, 23.75], [3.3, 24.05], [3.0, 24.15], [0, 24.15]] },
  ],
  shade: {
    y: 10.5, h: 13.0, rBottom: 6.03, rTop: 4.22, thickness: 0.1, tape: 0.45, transmission: 0.011, liner: 0.03,
    color: "#b4042c",
    fabric: "smooth",
    tapeColor: "#080808",
  },
  light: { kelvin: 2700, lumen: 550, y: 17.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default alphaAplik;
