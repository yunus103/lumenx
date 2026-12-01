import type { KitSpec } from ".";

// Height 130 mm from the datasheet, proportions from the gold studio photo (base Ø8.3, shade Ø7.7 over the pleats;
// the catalogue's Ø85 head and base and H 125 are close, the datasheet's "100mm Alt" is the template value). A low
// brushed drum on a black rubber foot ring, a short neck with a fine seam running up into the shade. The shade: a
// cream fabric drum of knife pleats, a cream looped scroll gimp on both rims, its top closed by a lit fabric disc (the
// night photo shows the top glowing evenly). The light module inside is hidden.
const dulcet: KitSpec = {
  body: {
    profile: [
      [0, 0.35], [4.1, 0.35, 1], [4.13, 0.38], [4.14, 0.45],
      [4.14, 0.8], [4.14, 1.15], [4.14, 1.5], [4.14, 1.85], [4.14, 2.2], [4.13, 2.37], [4.1, 2.45], [4.04, 2.48, 1],
      // the neck, a fine seam a third of the way up, running up into the shade
      [2.52, 2.48, 1], [2.52, 2.76, 1], [2.49, 2.78, 1], [2.49, 2.8, 1], [2.52, 2.82, 1],
      [2.52, 3.05], [2.52, 3.3, 1],
      // the shade holder plate inside the shade, closing its bottom (hidden)
      [3.55, 3.3, 1], [3.55, 3.5, 1], [0, 3.5],
    ],
    foot: { r: 4.1, h: 0.35 },
    brush: 0.35,
  },
  shade: {
    y: 3.2, h: 9.6, rBottom: 3.84, rTop: 3.84, thickness: 0.1, tape: 0.3, cap: true, transmission: 0.012, liner: 0.03,
    pleats: { count: 26, depth: 0.12, style: "knife", shadow: 0.2, ribs: { width: 0.05, day: 0, night: 0.35 } },
    cord: { r: 0.14, color: "#faeed6", top: true, style: "scroll", width: 0.8, pitch: 0.64, open: true, fabric: "velvet", glow: 0.25 },
    fabric: "smooth",
    color: "#f6e9cc",
  },
  light: { kelvin: 2700, lumen: 420, y: 8.0, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default dulcet;
