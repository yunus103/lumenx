import type { KitSpec } from ".";

// Height 250 mm from the datasheet, proportions from the real (lit) photo `aef0138e`; the other photo is a squatter
// render with a shorter stem. Base Ø98 fits the datasheet's 100; the dome draws Ø119 against the datasheet's 110
// (catalogue: head Ø100) (client). A brushed brass drum on a black rubber foot, a concave trumpet up to a small
// bead ring, a Ø10 stem, a near-hemispherical mosaic glass dome with an upright rim band and a brass knob with a
// rounded top. The mosaic (kit `mosaic`) after the modeller's reading of the lit photo: four bead medallions ringed with mirror squares, cathedral glass triangles between, a rim row of mirror squares, near-black grout. The LED housing hidden
// under the dome's top is guessed (the stem lights up under it in the lit photo); touch key and charge port are
// underneath (datasheet), unseen.
const segenMozaik: KitSpec = {
  body: {
    profile: [
      [0, 0.4], [4.86, 0.4, 1], [4.91, 0.43], [4.92, 0.5, 1],
      // drum wall, a soft rolled top edge, the gently sloping top running into the concave trumpet
      [4.92, 1.4], [4.92, 2.3], [4.92, 3.15, 1], [4.9, 3.3], [4.84, 3.4], [4.74, 3.47],
      [4.2, 3.62], [3.6, 3.79], [3.03, 4.0], [2.52, 4.28], [2.1, 4.62], [1.74, 5.0], [1.42, 5.42], [1.18, 5.86],
      [0.99, 6.3], [0.83, 6.74], [0.72, 7.08], [0.68, 7.18, 1],
      // the bead ring at the trumpet's top, then the stem up into the LED housing under the dome
      [0.6, 7.18, 1], [0.62, 7.22], [0.63, 7.34], [0.62, 7.46], [0.58, 7.5, 1],
      [0.48, 7.5, 1], [0.48, 11.4], [0.48, 15.2], [0.48, 19.0], [0.48, 22.9, 1], [0, 22.9],
    ],
    foot: { r: 4.62, h: 0.4 },
    brush: 0.4,
  },
  hat: {
    // the LED housing hidden under the dome's top, then the knob standing on the dome
    profile: [
      [0.46, 22.9], [1.6, 22.9, 1], [1.6, 23.5, 1], [0.86, 23.78, 1],
      [0.86, 24.2], [0.86, 24.55], [0.84, 24.7], [0.77, 24.83], [0.63, 24.93], [0.43, 24.985], [0.2, 25], [0, 25],
    ],
    led: { y: 22.89, rIn: 0.5, rOut: 1.5 },
    // the dome: open underneath with a thin lip, an upright rim band (the mirror tile row), then a quarter superellipse
    // (n 1.85, Ø119, 5.55 cm high) up to the knob
    opal: {
      profile: [
        [5.62, 17.62], [5.8, 17.6], [5.91, 17.64], [5.945, 17.72], [5.95, 17.85],
        [5.95, 18.12], [5.95, 18.4], [5.92, 18.845], [5.842, 19.284], [5.723, 19.714], [5.567, 20.132], [5.377, 20.536],
        [5.156, 20.923], [4.908, 21.294], [4.633, 21.645], [4.334, 21.977], [4.013, 22.287], [3.673, 22.574],
        [3.313, 22.839], [2.937, 23.079], [2.546, 23.293], [2.141, 23.48], [1.724, 23.639], [1.297, 23.768], [0.861, 23.865],
      ],
      transmission: 0.015,
      mosaic: {
        from: 17.66,
        mirror: "#d8d4cc",
        tilt: 9,
        grout: { color: "#20130e", width: 2 },
        bands: [
          // the rim band: one row of square mirror tiles
          { tile: "square", size: [1.25, 0.9], colors: ["mirror"], to: 18.5 },
          // cathedral glass triangles up to the knob, a few mirror bits
          {
            tile: "triangle",
            size: [1.65, 1.4],
            mirror: 0.04,
            colors: [
              { color: "#f6f040", glow: "#ffff41" }, { color: "#f6f040", glow: "#ffff41" },
              { color: "#d91145", glow: "#fb1a7c" },
              { color: "#cd0f36", glow: "#e0103a" },
              { color: "#9613f7", glow: "#9c4ffa" },
              { color: "#49c0db", glow: "#88fffa" }, { color: "#49c0db", glow: "#88fffa" },
              { color: "#e8f4f2", glow: "#fffbe8" },
              { color: "#1351c3", glow: "#0b5af4" },
              { color: "#fa9a43", glow: "#ffb060" },
              { color: "#06892a", glow: "#20c050" },
            ],
          },
        ],
        motifs: [
          // four medallions, one facing the front: a pink centre tile, rings of beads, a ring of mirror squares set radially
          {
            type: "rosette",
            at: 20.5,
            count: 4,
            rings: [
              { tile: "square", size: 1.2, r: 0.6, colors: [{ color: "#fe5a8c", glow: "#ff8cb4" }] },
              {
                tile: "bead",
                size: 0.36,
                r: 2.05,
                colors: [
                  { color: "#f0a030", glow: "#ffd890" }, { color: "#f6e04a", glow: "#fff4b0" }, { color: "#e0302a", glow: "#ff8068" },
                  { color: "#f4f0e6", glow: "#fffaf0" }, { color: "#f4f0e6", glow: "#fffaf0" }, { color: "#1a50d0", glow: "#7aa0ff" },
                  { color: "#2a9a40", glow: "#90e0a0" }, { color: "#fec7bc", glow: "#fff0ea" }, { color: "#a8c8e8", glow: "#e8f4ff" },
                ],
              },
              { tile: "square", size: [1.05, 0.95], r: 3.05, colors: ["mirror"] },
            ],
          },
        ],
      },
    },
  },
  light: { kelvin: 2700, lumen: 550, y: 22.0, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default segenMozaik;
