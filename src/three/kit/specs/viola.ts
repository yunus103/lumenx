import type { KitSpec, MosaicColor } from ".";

// Height 210 mm from the 2027 catalogue (p.30) and the dimension photo, proportions from the studio photo: base Ø83
// and dome Ø117 against the catalogue's Ø75 / Ø115 and the photo's "Kafa Alt Çapı 11 cm" label (client). The photo's
// "Ahşap Gövde Boyu 14,5 cm" label doesn't fit its own drawing, where the cone meets the dome at 13.4 cm.
// A straight turned beech cone on a thin black rubber foot, a mosaic dome on a black rim ring, a polished brass knob.
// The dome (kit `mosaic`, read off magnified crops of the studio photo): an upright rim row of rectangular mirror
// tiles, three medallions (as the top view shows) of a mirror diamond in rings of beads inside a ring of mirror
// squares, cathedral glass triangles between, near-black grout. The dome's underside is unseen: a black plate with an
// LED ring round the cone's top (the night photos light the cone's top), guessed. Touch key and USB-C port on the
// back, from the one back photo.
const GROUT = "#262323";

// iridescent metal beads in the photo; drawn as glass beads in their colours (the kit has no anodised metal beads)
const BEADS: MosaicColor[] = [
  "#a8205a", "#a8205a", "#801870", "#802090", "#4a2296", "#1a3ca8", "#1a3ca8", "#107888", "#1e7a38", "#b08418",
  "#b08418", "#a03c14", "#9a1020",
];

// cathedral glass triangles, weighted by how often each colour shows on the photos
const GLASS: MosaicColor[] = [
  "#1530b0", "#1530b0", "#1530b0", "#0a2088", "#1a88cc", "#0e98aa", "#4c1898", "#4c1898", "#7034c0",
  "#b00616", "#b00616", "#7a0410", "#e04406", "#e07c0c", "#e8c014", "#78b014", "#0c7a28", "#0c7a28",
];

const viola: KitSpec = {
  body: {
    // beech: a vertical pith far behind, soft rings and fine flecks (Alba's flecks 1.5 read as cork dots at this size)
    grain: { pith: [0.3, 7, -40], dir: [0.02, 1, 0], ring: 0.16, contrast: 0.14, pores: 0.8, figure: { wood: "beech", flecks: 1 } },
    profile: [
      [0, 0.15], [4.1, 0.15, 1], [4.15, 0.17], [4.17, 0.22],
      // the straight cone, evenly spaced points, up under the dome's plate
      [4.16, 0.35], [4.0, 1.15], [3.79, 2.2], [3.58, 3.25], [3.37, 4.3], [3.15, 5.35], [2.94, 6.4], [2.73, 7.45],
      [2.51, 8.5], [2.3, 9.55], [2.09, 10.6], [1.87, 11.65], [1.66, 12.7], [1.51, 13.45, 1], [0, 13.45],
    ],
    foot: { r: 4.1, h: 0.15 },
  },
  hat: {
    profile: [
      // the black plate under the dome and the rim ring round its edge, then a cone hidden inside the dome up to the knob
      [1.5, 13.45], [5.2, 13.45, 1], [5.5, 13.48], [5.7, 13.54], [5.81, 13.6], [5.86, 13.66], [5.87, 13.7, 1], [5.5, 13.7, 1],
      [0.95, 20.0, 1],
      // the polished brass knob, a short drum under a rounded top
      [1.04, 20.0, 1], [1.04, 20.25], [1.02, 20.45], [0.95, 20.62], [0.83, 20.77], [0.66, 20.89], [0.45, 20.96],
      [0.22, 20.99], [0, 21],
    ],
    led: { y: 13.44, rIn: 1.6, rOut: 3.2, wash: { metal: 0.15, wood: 3 } },
    fixed: [
      { from: 13.45, to: 20.0, finish: "siyah" },
      { from: 20.0, to: 21, finish: "gold" },
    ],
    // the dome on the rim ring: the upright rim row, a small ledge, then a half ellipse (Ø113, 5.58 cm high) up to the knob
    opal: {
      profile: [
        [5.85, 13.7], [5.85, 13.92], [5.85, 14.12], [5.85, 14.32], [5.85, 14.52, 1], [5.74, 14.56],
        [5.65, 14.62], [5.63, 14.919], [5.603, 15.217], [5.558, 15.511], [5.498, 15.803], [5.42, 16.093],
        [5.328, 16.375], [5.22, 16.654], [5.099, 16.926], [4.962, 17.192], [4.811, 17.451], [4.648, 17.7],
        [4.472, 17.942], [4.284, 18.172], [4.085, 18.393], [3.873, 18.606], [3.652, 18.806], [3.422, 18.994],
        [3.18, 19.172], [2.931, 19.335], [2.673, 19.487], [2.41, 19.624], [2.137, 19.749], [1.861, 19.858],
        [1.578, 19.953], [1.29, 20.033], [1.0, 20.098],
      ],
      transmission: 0.009,
      mosaic: {
        from: 13.71,
        mirror: "#d8d6d2",
        tilt: 8,
        grout: { color: GROUT, width: 2 },
        bands: [
          // the rim row: rectangular mirror tiles
          { tile: "square", size: [1.15, 0.8], colors: ["mirror"], to: 14.55 },
          // cathedral glass triangles up to the knob, a few mirror squares among them
          { tile: "triangle", size: [1.6, 1.35], mirror: 0.04, colors: GLASS },
        ],
        motifs: [
          // each medallion's centre: a mirror square standing on its corner
          { type: "star", at: 17.5, count: 3, points: 1, r: 1.06, width: 1.06, from: -0.53, colors: ["mirror"] },
          {
            type: "rosette",
            at: 17.5,
            count: 3,
            rings: [
              { tile: "square", size: 1.2, r: 0.62, colors: [GROUT] },
              // rings of beads, grout between the rings
              { tile: "bead", size: [0.25, 0.4], r: 2.45, colors: BEADS },
              // the ring of mirror squares
              { tile: "square", size: [0.82, 0.9], r: 3.4, colors: ["mirror"] },
            ],
          },
        ],
      },
    },
  },
  details: [
    { type: "button", y: 5.3, x: 2.3, side: "back", r: 0.3 },
    { type: "usbc", y: 3.6, x: 2.55, side: "back", r: 0.6 },
  ],
  // the photos' stain (pale honey beech), not the kayin calibrated on Defne
  woodTone: { kayin: { early: "#f0ab58", late: "#b06e30", rough: 0.55, clearcoat: 0.12 } },
  light: { kelvin: 2700, lumen: 450, y: 13.44, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default viola;
