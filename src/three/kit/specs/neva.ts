import type { KitSpec } from ".";

// Height 125 mm from the 2027 catalogue (p. 28: "Alt 85, Kafa 85, H 125"; the photo draws it 87 wide); proportions from
// the price-list cutout (132 × 182 px, the only photo; Sanity has the same). A square block of thick glass tiles, 3
// across each side, 4 rows, a 3 × 3 top, glittering grout, on a white slab and four round feet (kit `mosaicBox`).
// Pale green ice glass: crazed inside, each tile set a little askew. No finishes are listed. The night is after
// Gaye's gallery photo "neva-turuncu-2" (the same 3 × 4 block, orange): tiles glowing in their colour, joints brighter.
const neva: KitSpec = {
  mosaicBox: {
    cols: [3, 3],
    rows: 4,
    pitch: 2.56,
    joint: 0.38,
    thickness: 0.5,
    round: 0.14,
    tilt: 2.5,
    wave: 0.8,
    grout: { color: "#d4caa6", depth: 0.25, glow: 0.6, sparkle: 0.6 },
    base: { h: 0.69, inset: 0.3, round: 0.2 },
    feet: { r: 0.65, h: 1.04, inset: 1.7, round: 0.25 },
    transmission: 0.012,
    tiles: {
      colors: [{ color: "#88c082", glow: "#34906e" }, { color: "#92c68a", glow: "#3c9876" }, { color: "#80b87a", glow: "#2e8a68" }],
      crackle: 0.3,
      jitter: 0.06,
    },
  },
  light: { kelvin: 2700, lumen: 250, y: 5, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default neva;
