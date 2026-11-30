import type { KitSpec } from ".";

// Height 140 mm, base Ø100 and opening Ø70 from the 2027 catalogue and the labelled dimension photo; the night photos
// draw it ~1.45 times as tall as wide, as the labels do, while the studio photos draw it squatter (~1.17). A white
// stone planter: a plain cylinder with a rounded top edge and a flower pocket sunk into its top, glowing from inside
// at night. The LED module (an opal dome on a collar, on a plate) sits in a second pocket under the stone; the floor
// between the two pockets, both depths and the module's size are guessed from the installation photos. The listed
// finishes are metals, but every photo shows the same white stone: a stone zone whatever the finish.
const melia: KitSpec = {
  body: {
    profile: [
      // the module pocket's ceiling and wall, the narrow bottom ring rounding into the outer wall
      [0, 5], [4.2, 5, 1], [4.2, 0, 1], [4.75, 0, 1], [4.875, 0.033], [4.967, 0.125], [5, 0.25, 1],
      [5, 12.8, 1],
      // the rounded top edge, the flat rim, a small round into the flower pocket, its wall and floor
      [4.966, 13.111], [4.866, 13.4], [4.707, 13.649], [4.5, 13.839], [4.259, 13.959], [4.0, 14, 1],
      [3.7, 14, 1], [3.6, 13.973], [3.527, 13.9], [3.5, 13.8, 1],
      [3.5, 6.8, 1], [3.46, 6.65], [3.35, 6.54], [3.2, 6.5, 1], [0, 6.5],
    ],
    // the module's plate, hidden in the pocket
    foot: { r: 3.9, h: 0.3 },
    fixed: [{ from: 0, to: 14, stone: { color: "#d9dcdd", speckle: 0.8, pores: 0.15, glow: { strength: 2.5, fade: 5, up: 8 } } }],
  },
  // the module's opal dome and collar, hidden in the stone: the lamp's light source
  opal: {
    profile: [
      [0, 0.3], [2.4, 0.3, 1], [2.4, 1.6, 1], [2.1, 1.6, 1], [2.1, 2.0], [2.05, 2.5], [1.88, 3.0], [1.5, 3.45],
      [0.8, 3.72], [0, 3.8],
    ],
    transmission: 0.012,
  },
  light: { kelvin: 2700, lumen: 400, y: 2.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default melia;
