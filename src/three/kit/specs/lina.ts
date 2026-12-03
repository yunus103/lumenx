import type { KitSpec } from ".";

// Height 230 mm from the 2027 catalogue (p. 28: "Alt 145, Kafa 245, H 230", the box's depth and width); proportions
// from the face-on photo of the narrow side (lina-beyaz-2), which draws it 135 wide (catalogue 145, client). A block of
// thick square glass tiles, 9 across the front, 5 on the sides, 8 rows, a 5 × 9 top, on a white slab and four round
// feet (kit `mosaicBox`). beyaz: pearl tiles, pale with a pink-gold-blue thin-film sheen, a few showing the white
// backing low on the tile; turuncu: glossy coral glass, glowing deep orange at night with yellow joints. The photos'
// third colour (yeşil) is not a Sanity finish. The touch key sits under a top tile near the front (dark in the night
// photos).
const lina: KitSpec = {
  mosaicBox: {
    cols: [9, 5],
    rows: 8,
    pitch: [2.5, 2.575],
    joint: 0.38,
    thickness: 0.5,
    round: 0.13,
    tilt: 1.5,
    wave: 0.9,
    grout: { color: "#d2d0c2", depth: 0.22, glow: 1.6 },
    base: { h: 0.75, inset: 0.4, round: 0.2 },
    feet: { r: 1.0, h: 1.15, inset: 3.0, round: 0.3 },
    transmission: 0.016,
    button: { face: "top", col: 4, row: 1 },
    tiles: {
      colors: [
        { color: "#eef0dc", glow: "#e4ecff" }, { color: "#eef0dc", glow: "#e4ecff" }, { color: "#ece4e0", glow: "#e8ecfc" },
        { color: "#e4e4ee", glow: "#e0eaff" }, { color: "#dfeaec", glow: "#e0ecff" }, { color: "#efe8d6", glow: "#e8ecf8" },
      ],
      film: { amount: 0.5, thickness: [260, 640] },
      frost: 0.15,
      jitter: 0.06,
    },
    byFinish: {
      turuncu: { colors: [{ color: "#ec7a5c", glow: "#ff5a10" }, { color: "#ee8062", glow: "#ff6a18" }, { color: "#e8735a", glow: "#ff5208" }], jitter: 0.08 },
    },
  },
  light: { kelvin: 2700, lumen: 400, y: 9, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default lina;
