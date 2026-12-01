import type { KitSpec } from ".";

// A price-list lamp: one small lit photo, no datasheet, no catalogue figures read (see the report). Sized as its
// marble siblings at the same price (Alis, Flora, Minkar: head Ø100, base Ø107-115): at 135 mm the photo's
// proportions (1.2 times as tall as the base is wide) give a Ø113 travertine drum and a Ø101 dome. A grey-beige
// travertine drum with rounded edges (a stone zone, whatever the finish) on a thin hidden foot, holding a veined
// alabaster dome (top-level `opal`): a straight wall and a near-elliptic cap. A brass touch key on the front of the drum.
const sera: KitSpec = {
  body: {
    profile: [
      [0, 0.2], [5.3, 0.2, 1], [5.45, 0.22], [5.55, 0.28], [5.605, 0.37], [5.62, 0.48],
      [5.62, 0.8], [5.62, 1.12], [5.62, 1.44], [5.62, 1.76], [5.62, 2.08], [5.62, 2.4], [5.62, 2.72], [5.62, 3.04],
      [5.62, 3.36], [5.62, 3.68], [5.62, 4.0], [5.62, 4.3],
      [5.62, 4.45], [5.6, 4.54], [5.54, 4.59], [5.45, 4.6, 1], [0, 4.6],
    ],
    foot: { r: 5.3, h: 0.2 },
    fixed: [{ from: 0.2, to: 4.6, stone: { color: "#bfb9a6", speckle: 0.6, pores: 0.8, pits: { size: 2, aspect: 2, amount: 0.35 }, blotches: { scale: 2.5, strength: 0.35, stretch: 2.5 } } }],
  },
  opal: {
    // its foot hidden in the stone
    profile: [
      [0, 4.4], [4.98, 4.4, 1], [5.06, 4.48], [5.06, 4.8], [5.06, 5.1], [5.06, 5.4], [5.06, 5.7], [5.063, 6],
      [5.073, 6.3], [5.083, 6.6], [5.093, 6.9], [5.1, 7.2], [5.1, 7.5], [5.1, 7.8], [5.1, 8.1], [5.1, 8.4],
      [5.099, 8.7], [5.092, 8.982], [5.047, 9.316], [4.986, 9.632], [4.909, 9.935], [4.83, 10.228], [4.738, 10.509],
      [4.63, 10.781], [4.508, 11.041], [4.378, 11.291], [4.234, 11.53], [4.078, 11.758], [3.908, 11.973],
      [3.725, 12.176], [3.528, 12.366], [3.314, 12.542], [3.085, 12.705], [2.844, 12.853], [2.59, 12.987],
      [2.32, 13.106], [2.037, 13.21], [1.744, 13.298], [1.44, 13.37], [1.124, 13.427], [0.795, 13.468],
      [0.447, 13.492], [0, 13.5],
    ],
    transmission: 0.012,
    alabaster: { scale: 1.2, strength: 0.85, tint: "#9c6c5c" },
    veins: { color: "#e2dbd0", scale: 32, width: 0.7, glow: "#f0c8a4", specks: 0.9 },
  },
  details: [{ type: "button", y: 1.75, x: 0, side: "front", r: 0.42, ring: "gold" }],
  light: { kelvin: 2700, lumen: 350, y: 8.5, dimmer: [0.4, 0.7, 1], body: 0.06, bounce: 200, spill: 60 },
};

export default sera;
