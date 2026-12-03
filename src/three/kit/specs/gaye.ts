import type { KitSpec } from ".";

// Height 175 mm from the 2027 catalogue (p. 28: "Alt 120, Kafa 120, H 175"); proportions from the face-on main photo
// (Sanity gallery 1, also the beyaz/mavi/mor variant photo), which draws it 111 wide (client). A square block of thick
// glass tiles, 3 across each side, 5 rows, a 3 × 3 top, wide joints of glittering grout, on a white slab and four
// round feet (kit `mosaicBox`). The Light Design gallery also shows a 4-across, 6-row block (b2, y2, t2, "2"): another
// size or an older batch; the Sanity variant photos (1 for beyaz, 3 for turuncu) are this one. beyaz: pearl tiles,
// cream to pale yellow under a strong pink-gold-blue thin-film sheen, a few showing the white backing; turuncu: glossy
// vivid orange (photo 3), the touch key under the middle tile of the second row. mavi and mor have no photo (their
// variant photo is the pearl one): sky-blue and purple glass after the Light Design swatches, guessed (client).
const gaye: KitSpec = {
  mosaicBox: {
    cols: [3, 3],
    rows: 5,
    pitch: [3.29, 2.94],
    joint: 0.5,
    thickness: 0.6,
    round: 0.16,
    tilt: 1.5,
    wave: 0.8,
    grout: { color: "#e2dccb", depth: 0.3, glow: 1.6, sparkle: 0.6 },
    base: { h: 0.85, inset: 0.55, round: 0.25 },
    feet: { r: 0.75, h: 1.34, inset: 2.15, round: 0.3 },
    transmission: 0.018,
    button: { face: "front", col: 1, row: 3, glow: 0.6 },
    tiles: {
      colors: [
        { color: "#ece6ae", glow: "#eef0ff" }, { color: "#ece0b0", glow: "#eef0ff" }, { color: "#e8c4c6", glow: "#f4ecff" },
        { color: "#c8cce6", glow: "#e8f0ff" }, { color: "#f0bea8", glow: "#f8ecf8" }, { color: "#e8d8b8", glow: "#f0f0ff" },
      ],
      film: { amount: 1, thickness: [280, 720] },
      frost: 0.25,
      jitter: 0.06,
    },
    byFinish: {
      turuncu: { colors: [{ color: "#ef4e1b", glow: "#ff5410" }, { color: "#f05520", glow: "#ff5a14" }, { color: "#ec4c1c", glow: "#ff500c" }], jitter: 0.06 },
      mavi: { colors: [{ color: "#6cb4ea", glow: "#80c8ff" }, { color: "#62aae4", glow: "#78c0ff" }, { color: "#74bcee", glow: "#88ccff" }], jitter: 0.06 },
      mor: { colors: [{ color: "#8a2a7a", glow: "#c040b0" }, { color: "#80246f", glow: "#b83aa8" }, { color: "#923284", glow: "#c848b8" }], jitter: 0.06 },
    },
  },
  light: { kelvin: 2700, lumen: 300, y: 7, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default gaye;
