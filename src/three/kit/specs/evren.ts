import type { KitSpec, Part } from ".";

// Evren: two cream drum shades on cups at the ends of a square T-arm, on a square upright over a square base plate.
// Catalogue (k.pdf): "Base Ø300, Head Ø80, W 160 mm"; read as base plate 30 cm and height 160 cm (the W is the
// sibling floor lamps' H 160; Ø80 fits no part). The room photo 0c4b16a5 agrees with both (height / plate 5.27);
// the plain-background photo d72c4e29 is squatter (4.63, the upright shorter), with the same widths. So widths from
// both photos scaled by the 30 cm plate, the upright's length from the catalogue height: upright 4.5 square, shades
// Ø35.2 × 21, their axes 27.8 cm out, arm 2.6 tall, cups Ø4.7 × 5.6. The charging modules in the shades' tops are
// unseen: Linden's. Sanity lists no finish: bronz, as Linden and Alpina (same family, same photographed metal); the
// photo's warm satin brass sits between bronz and princ-eskitme. Shades glow as Alpina's white drum.

// the shades' axes off the upright's
const OUT = 27.8;
// the arm's centre line
const ARM = 133.2;
const shade: NonNullable<KitSpec["shade"]> = { y: 139, h: 21, rBottom: 17.6, rTop: 17.6, thickness: 0.12, tape: 0.5, transmission: 0.06, liner: 0.04, fabric: "smooth", color: "#efe6d2", glowLeak: { amount: 0.3, color: "#ffb070" } };
const light = { kelvin: 2700, lumen: 550, y: 150, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 };

// a cup on the arm's end, its stem into the shade, and the charging module on its spider in the shade's top
const head = (x: number): Part[] => [
  {
    kind: "turned", at: [x, 0, 0],
    profile: [[0, 130.9], [2.25, 130.9, 1], [2.35, 131.0], [2.35, 133.15, 1], [2.27, 133.25, 1], [2.27, 133.35, 1], [2.35, 133.45], [2.35, 136.4, 1], [2.25, 136.5, 1], [0.45, 136.5, 1], [0.45, 141], [0, 141]],
  },
  { kind: "turned", at: [x, 0, 0], finish: "siyah", profile: [[0, 157.4], [3.6, 157.4, 1], [3.6, 159.6], [3.45, 159.95], [3.1, 160.05], [0, 160.05]] },
  ...[0, 120, 240].map((a): Part => {
    const [s, c] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    return { kind: "rod", finish: "siyah", r: 0.12, at: [x, 0, 0], points: [[3.4 * s, 158.6, 3.4 * c], [17.3 * s, 159.6, 17.3 * c]] };
  }),
];

const evren: KitSpec = {
  mount: "floor",
  finish: "bronz",
  parts: [
    // the square base plate on four small rubber feet
    { kind: "plate", at: [0, 1.25, 0], rot: [-90, 0, 0], w: 30, h: 30, t: 1.9, round: 0.4, bevel: 0.2 },
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]): Part => ({
      kind: "turned", at: [sx * 12.5, 0, sz * 12.5], finish: "siyah", rough: 0.7, profile: [[0, 0], [1.0, 0, 1], [1.0, 0.31], [0, 0.31]],
    })),
    // the square upright and its chamfered top
    { kind: "tube", path: [[0, 2.15, 0], [0, 159.45, 0]], size: [4.5, 4.5], round: 0.2 },
    { kind: "turned", facets: { n: 4, across: "flats", angle: 0 }, profile: [[0, 159.4], [2.25, 159.4, 1], [2.25, 159.65, 1], [1.85, 160, 1], [0, 160]] },
    // the T-arm, butted into the upright's sides and running into the cups
    { kind: "tube", path: [[-OUT, ARM, 0], [-2.2, ARM, 0]], size: [2.6, 2.0], round: 0.15 },
    { kind: "tube", path: [[2.2, ARM, 0], [OUT, ARM, 0]], size: [2.6, 2.0], round: 0.15 },
    ...head(-OUT),
    ...head(OUT),
  ],
  head: { at: [-OUT, 0, 0] },
  shade,
  heads: [{ at: [OUT, 0, 0], shade, light }],
  light,
};

export default evren;
