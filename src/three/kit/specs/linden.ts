import type { KitSpec, Part } from ".";

// Linden: a drum shade on a socket at the end of a square arm, butted into a flat upright on a square base plate.
// Catalogue (k.pdf): base 300, H 160 cm. From the plain-background photo 4fabf316 at that height: shade Ø42.4 × 27,
// arm 3.4 square, upright 5 × 3.4 at 26.5 cm from the shade's axis, plate 30 × 30 × 3, socket Ø5.2. The finish
// is a guess from the photo (Sanity lists none for this lamp): bronz.
const linden: KitSpec = {
  mount: "floor",
  finish: "bronz",
  parts: [
    // the square base plate
    { kind: "plate", at: [17, 1.5, 0], rot: [-90, 0, 0], w: 30, h: 30, t: 3, round: 0.4, bevel: 0.25 },
    // the upright, a flat bar wider than it is deep, and the square arm butted into its top
    { kind: "tube", path: [[26.5, 2.9, 0], [26.5, 125.45, 0]], size: [5, 3.4], round: 0.25 },
    { kind: "tube", path: [[28.9, 123.75, 0], [2, 123.75, 0]], size: [3.4, 3.4], round: 0.25 },
    // the socket and the collar into the shade
    { kind: "turned", profile: [[0, 122.1], [2.5, 122.1], [2.6, 122.2, 1], [2.6, 127.9], [2.5, 128.0, 1], [2.0, 128.0, 1], [2.0, 131.4], [0, 131.4]] },
    // the charging module on its spider in the shade's top
    { kind: "turned", finish: "siyah", profile: [[0, 155.4], [3.6, 155.4, 1], [3.6, 157.6], [3.45, 157.95], [3.1, 158.05], [0, 158.05]] },
    ...[0, 120, 240].map((a): Part => ({
      kind: "rod", finish: "siyah", r: 0.12, points: [[3.4 * Math.sin((a * Math.PI) / 180), 156.6, 3.4 * Math.cos((a * Math.PI) / 180)], [20.9 * Math.sin((a * Math.PI) / 180), 157.6, 20.9 * Math.cos((a * Math.PI) / 180)]],
    })),
  ],
  shade: {
    y: 131, h: 27, rBottom: 21.2, rTop: 21.2, thickness: 0.12, tape: 0.5, transmission: 0.12, liner: 0.04,
    color: "#36190a",
    // the linen's white sheen greys a dark shade: smooth keeps its sheen in its own brown
    fabric: "smooth",
    // lit, the photo's linen glows amber rather than the dye's red-brown
    glowLeak: { amount: 0.4, color: "#ffb070" },
    linerColor: "#e8d6b0",
    tapeColor: "#2c1408",
  },
  light: { kelvin: 2700, lumen: 550, y: 146, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default linden;
