import type { KitSpec } from ".";

// Height 145 mm from the labelled dimension photo and the 2027 catalogue (base Ø115, head Ø100); proportions from the
// photos, which draw the lamp ~1.37 times as tall as the base is wide (the labels give 1.26): at 145 mm the stone base
// is Ø107 and the dome Ø95. A sandy travertine drum with rounded edges on a thin black foot, a glossy white opal dome
// (top-level `opal`) standing in it, clouded like alabaster at night (night photos). A brass touch key on the base,
// off to the right of the front. The only listed finish is `beyaz`, but the base is the same sand-coloured stone in
// every photo: a stone zone (travertine: fine speckle, pinhole pores, matte), whatever the finish.
const alis: KitSpec = {
  body: {
    profile: [
      [0, 0.35], [4.76, 0.35, 1], [4.915, 0.37], [5.06, 0.43], [5.184, 0.526], [5.28, 0.65], [5.34, 0.795],
      [5.36, 0.95], [5.36, 1.249], [5.36, 1.547], [5.36, 1.846], [5.36, 2.144], [5.36, 2.443], [5.36, 2.741],
      [5.36, 3.04], [5.36, 3.339], [5.36, 3.637], [5.36, 3.936], [5.36, 4.234], [5.36, 4.533], [5.36, 4.831],
      [5.36, 5.13], [5.346, 5.239], [5.304, 5.34], [5.237, 5.427], [5.15, 5.494], [5.049, 5.536],
      [4.94, 5.55, 1], [0, 5.55],
    ],
    foot: { r: 4.95, h: 0.35 },
    fixed: [{ from: 0.35, to: 5.55, stone: { color: "#dcc59a", speckle: 1, pores: 0.5 } }],
  },
  // the dome: a straight wall and a superellipse top (n 2.7), its foot hidden in the stone
  opal: {
    profile: [
      [0, 5.3], [4.66, 5.3, 1], [4.74, 5.38], [4.74, 5.681], [4.74, 5.982], [4.74, 6.283], [4.74, 6.584], [4.74, 6.885],
      [4.74, 7.186], [4.74, 7.487], [4.74, 7.788], [4.74, 8.089], [4.74, 8.39], [4.74, 8.691], [4.74, 8.992],
      [4.74, 9.293], [4.74, 9.594], [4.74, 9.895], [4.74, 10.196], [4.74, 10.497], [4.74, 10.798], [4.74, 11.099],
      [4.74, 11.4], [4.737, 11.698], [4.719, 11.997], [4.679, 12.291], [4.608, 12.58], [4.501, 12.857], [4.358, 13.117],
      [4.179, 13.356], [3.97, 13.567], [3.736, 13.751], [3.482, 13.909], [3.216, 14.042], [2.939, 14.152], [2.656, 14.242],
      [2.369, 14.314], [2.074, 14.372], [1.782, 14.416], [1.486, 14.449], [1.186, 14.473], [0.888, 14.487], [0.593, 14.496],
      [0.295, 14.499], [0, 14.5],
    ],
    transmission: 0.012,
    alabaster: { scale: 2, strength: 0.6 },
  },
  details: [{ type: "button", y: 2.4, x: 2.8, side: "front", r: 0.4 }],
  light: { kelvin: 2700, lumen: 400, y: 9.5, dimmer: [0.4, 0.7, 1], body: 0.06, bounce: 120, spill: 240 },
};

export default alis;
