import type { KitSpec, Part } from ".";

// Alpina: Linden's family turned round: a flat square upright on a square base plate, rising past the shade, with a
// square arm out to a socket under a white drum shade. Catalogue (k.pdf): base 300, H 160 cm. From the catalogue's
// plain-background photo (the price-list cutout's larger copy) at that height: upright 5.2 × 3.4 standing in the
// plate's left edge, its axis 30.6 cm from the shade's; arm 3.3 square; socket Ø6.5 with a seam at the arm's top;
// shade Ø44.8 × 27.2; plate 30 × 30 × 2.5. The upright's depth, the plate's depth and the module in the shade's top
// are Linden's (no photo shows them). Sanity lists no finish: bronz ("bronz tonlu" in its copy, as Linden); the photo's amber
// sits between bronz and gold.
const U = -30.6;
const alpina: KitSpec = {
  mount: "floor",
  finish: "bronz",
  parts: [
    // the square base plate, the upright standing in its left edge
    { kind: "plate", at: [U - 2.6 + 15, 1.25, 0], rot: [-90, 0, 0], w: 30, h: 30, t: 2.5, round: 0.4, bevel: 0.25 },
    // the upright, a flat bar wider than it is deep, and the square arm butted into it
    { kind: "tube", path: [[U, 2.4, 0], [U, 160, 0]], size: [5.2, 3.4], round: 0.25 },
    { kind: "tube", path: [[U + 2, 110.15, 0], [-1, 110.15, 0]], size: [3.3, 3.3], round: 0.25 },
    // the socket, a seam at the arm's top, and the collar into the shade
    {
      kind: "turned",
      profile: [
        [0, 108.5], [3.15, 108.5], [3.25, 108.6, 1], [3.25, 111.95], [3.15, 112.05], [3.15, 112.15], [3.25, 112.25],
        [3.25, 118.9], [3.15, 119.0, 1], [2.0, 119.0, 1], [2.0, 121.4], [0, 121.4],
      ],
    },
    // the charging module on its spider in the shade's top
    { kind: "turned", finish: "siyah", profile: [[0, 142.25], [3.6, 142.25, 1], [3.6, 144.45], [3.45, 144.8], [3.1, 144.9], [0, 144.9]] },
    ...[0, 120, 240].map((a): Part => ({
      kind: "rod", finish: "siyah", r: 0.12, points: [[3.4 * Math.sin((a * Math.PI) / 180), 143.45, 3.4 * Math.cos((a * Math.PI) / 180)], [22.1 * Math.sin((a * Math.PI) / 180), 144.45, 22.1 * Math.cos((a * Math.PI) / 180)]],
    })),
  ],
  shade: { y: 117.7, h: 27.2, rBottom: 22.4, rTop: 22.4, thickness: 0.12, tape: 0.5, transmission: 0.06, liner: 0.04, glowLeak: { amount: 0.3, color: "#ffb070" } },
  light: { kelvin: 2700, lumen: 550, y: 132.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default alpina;
