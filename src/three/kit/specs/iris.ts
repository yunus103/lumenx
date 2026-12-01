import type { KitSpec } from ".";

// Height 125 mm from the 2027 catalogue (p.27), proportions from the studio photo. The dimension photo labels the dome
// Ø11 cm and 7 cm high (rim to finial top) and the base Ø10 cm; the studio photo draws the dome 1.23 times the base,
// so at 125 mm the dome is Ø110 and 7.1 cm high, as labelled (the Viola mosaic lamp's sheet gives the same Ø11 dome),
// and the base Ø90, not 100 (client). A brushed brass drum on a thin black foot, a concave trumpet flaring up from a
// rounded shoulder into a neck under the dome; the neck runs on as a stem through the dome to the brass finial, which
// sits on a thin grey washer. The dome is a mosaic of coloured glass and mirror tiles on clear glass: here a plain
// glossy opal shell of its outline (a short straight skirt of mirror tiles, then a half ellipse) until the kit draws
// mosaic. The charge port and touch key are not in any photo (underneath or at the back).
// blue glass glows a bright sky blue in the night photo
const BLUE_GLOW = "#1aa0e0";
const TURQ = { color: "#18b8e0", glow: BLUE_GLOW };

const iris: KitSpec = {
  body: {
    profile: [
      [0, 0.25], [4.38, 0.25, 1], [4.44, 0.27], [4.475, 0.32], [4.49, 0.45],
      [4.487, 0.694], [4.485, 0.938], [4.482, 1.181], [4.48, 1.425], [4.478, 1.669], [4.475, 1.912], [4.473, 2.156],
      [4.47, 2.4],
      // a small rounded shoulder, then the concave trumpet up into the neck
      [4.455, 2.5], [4.42, 2.57], [4.36, 2.62],
      [4.3, 2.64], [4.067, 2.732], [3.835, 2.828], [3.606, 2.929], [3.377, 3.031], [3.148, 3.132], [2.921, 3.238],
      [2.698, 3.353], [2.482, 3.481], [2.278, 3.626], [2.083, 3.784], [1.901, 3.956], [1.732, 4.142], [1.579, 4.341],
      [1.445, 4.552], [1.331, 4.776], [1.24, 5.009], [1.178, 5.252], [1.14, 5.5], [1.12, 5.75], [1.11, 6.0, 1],
      // hidden in the dome: the stem up to its top
      [0.45, 6.0, 1], [0.45, 11.27, 1],
      // the grey washer and the finial, a cylinder with a rounded top
      [1.0, 11.27, 1], [1.0, 11.37, 1], [0.88, 11.37, 1], [0.88, 11.68], [0.88, 12.0],
      [0.87, 12.08], [0.83, 12.16], [0.75, 12.25], [0.62, 12.33], [0.45, 12.41], [0.25, 12.47], [0, 12.5],
    ],
    foot: { r: 4.38, h: 0.25 },
    brush: 0.5,
    fixed: [{ from: 11.27, to: 11.37, finish: "satine-nikel" }],
  },
  // the dome, open underneath: a short turned-in lip, the straight skirt of mirror tiles, a flattened half ellipse (Ø109,
  // 4.8 cm high, narrower on the shoulder as the photo) up to the washer
  opal: {
    profile: [
      [5.25, 5.6], [5.36, 5.6], [5.42, 5.63], [5.45, 5.7],
      [5.45, 5.9], [5.45, 6.1], [5.45, 6.3], [5.45, 6.5],
      [5.421, 6.804], [5.367, 7.105], [5.285, 7.399], [5.184, 7.687], [5.065, 7.969], [4.939, 8.247], [4.796, 8.517],
      [4.644, 8.782], [4.477, 9.038], [4.302, 9.288], [4.112, 9.528], [3.912, 9.759], [3.699, 9.978], [3.477, 10.188],
      [3.241, 10.381], [2.987, 10.551], [2.722, 10.704], [2.448, 10.837], [2.164, 10.95], [1.875, 11.049],
      [1.581, 11.132], [1.283, 11.2], [0.982, 11.254], [0.7, 11.27], [0.46, 11.27],
    ],
    transmission: 0.015,
    mosaic: {
      from: 5.68,
      grout: { color: "#cdbfa8", width: 1.1, glow: 0.2 },
      bands: [
        // the skirt: one row of rectangular mirror tiles
        { tile: "square", size: [1.14, 0.9], colors: ["mirror"], to: 6.5 },
        // packed round domed beads in random colours
        {
          tile: "bead",
          size: 0.4,
          to: 9.0,
          colors: [
            { color: "#e8b800", glow: "#ffdf04" }, { color: "#e8b800", glow: "#ffdf04" }, { color: "#e8b800", glow: "#ffdf04" },
            { color: "#f06a00", glow: "#fd5e02" }, { color: "#f06a00", glow: "#fd5e02" },
            { color: "#c80e10", glow: "#9d0303" }, { color: "#c80e10", glow: "#9d0303" },
            { color: "#0a2a9a", glow: BLUE_GLOW }, { color: "#0a2a9a", glow: BLUE_GLOW },
            { color: "#d8d6d2", glow: "#cbe4e3" }, { color: "#d8d6d2", glow: "#cbe4e3" },
            { color: "#7fd0d8", glow: "#cbe4e3" }, { color: "#2a9ab0", glow: BLUE_GLOW },
          ],
        },
        // the sunburst: four staggered rings of rhombi, red at the bottom to cobalt at the top
        {
          tile: "diamond",
          size: [1.2, 1.24],
          count: 24,
          zigzag: true,
          order: "rows",
          mirror: 0.04,
          to: 10.95,
          colors: [
            "#c80a1e",
            { color: "#c80a1e", glow: "#9d0303" },
            { color: "#f58a10", glow: "#fd5e02" },
            { color: "#f2d82a", glow: "#ffdf04" },
            { color: "#1f5fd0", glow: BLUE_GLOW },
          ],
        },
        // long narrow clear and mirror rhombi round the finial
        { tile: "diamond", size: [0.9, 1.0], count: 24, order: "cycle", colors: ["mirror", { color: "#e8e4dc", glow: "#c8af9b" }] },
      ],
      motifs: [
        // the chevrons, standing on the skirt: a fan of three turquoise rhombi, mirror and black rhombi in a V round it
        { type: "star", at: 6.5, count: 3, angle: -30, points: 8, r: 1.8, width: 0.95, colors: [TURQ, TURQ, "none", "none", "none", "none", "none", TURQ] },
        { type: "star", at: 6.5, count: 3, angle: -30, points: 8, turn: 22.5, r: 1.3, width: 0.7, from: 1.35, colors: ["mirror", "#141414", "none", "none", "none", "none", "#141414", "mirror"] },
      ],
    },
  },
  light: { kelvin: 2700, lumen: 400, y: 7.5, dimmer: [0.4, 0.7, 1], body: 0.06, bounce: 150 },
};

export default iris;
