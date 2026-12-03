import type { KitSpec } from ".";

// Height 300 mm, shade Ø130 and base Ø100 from the datasheet, which the one studio photo matches; proportions from
// that photo. A brushed brass drum on a black rubber foot ring, its top running up as a concave trumpet to a beaded
// collar, a thin stem, a small knob under a shallow bowl that holds the shade. The shade: a cream cone of fine knife
// pleats with seven scallops at the hem, a cream looped scroll gimp on both rims. The light module inside is hidden:
// a holder tube copied in size from Siena's.
const vega: KitSpec = {
  body: {
    profile: [
      // the drum on its rubber ring, a round on its top edge
      [0, 0.4], [4.84, 0.4, 1], [4.88, 0.45], [4.9, 0.55],
      [4.9, 1.0], [4.9, 1.45], [4.9, 1.9], [4.88, 2.3], [4.84, 2.5], [4.74, 2.66], [4.58, 2.76],
      // the shallow top curving up into the trumpet
      [4.3, 2.84], [3.9, 2.94], [3.5, 3.05], [3.0, 3.2], [2.5, 3.42], [2.0, 3.75], [1.6, 4.2], [1.3, 4.75],
      [1.1, 5.3], [0.95, 5.8], [0.8, 6.2], [0.64, 6.5, 1],
      // the collar: two beads
      [0.72, 6.53], [0.76, 6.62], [0.76, 6.75], [0.73, 6.82, 1], [0.76, 6.89], [0.76, 7.02], [0.72, 7.1], [0.6, 7.14, 1],
      // the stem
      [0.44, 7.14, 1], [0.44, 8.2], [0.44, 9.3], [0.44, 10.4], [0.44, 11.5], [0.44, 12.6], [0.44, 13.7], [0.44, 14.8], [0.44, 15.75, 1],
      // the knob and a short neck into the bowl
      [0.62, 15.76], [0.72, 15.8], [0.75, 15.87], [0.72, 15.95], [0.6, 15.99], [0.32, 16.0, 1], [0.32, 16.08, 1],
      // the bowl's convex underside up to its rim
      [0.9, 16.12], [1.5, 16.18], [2.1, 16.27], [2.6, 16.38], [2.95, 16.5], [3.18, 16.62], [3.27, 16.75], [3.25, 16.85, 1],
      // inside the shade (hidden): the bowl's top and the holder tube
      [3.0, 16.88, 1], [1.3, 16.88, 1], [1.3, 17.6], [1.3, 18.4], [1.3, 19.0], [1.2, 19.2, 1], [0, 19.2],
    ],
    foot: { r: 4.8, h: 0.4 },
    brush: 0.4,
  },
  shade: {
    y: 18.1, h: 11.9, rBottom: 6.38, rTop: 4.3, thickness: 0.1, tape: 0.3, transmission: 0.012, liner: 0.03,
    pleats: { count: 40, depth: 0.15, jitter: 0.6, style: "knife", shadow: 0.12, ribs: { width: 0.05, day: 0, night: 0.35 } },
    hem: { scallops: 7, drop: 1.1, round: 0.2 },
    cord: { r: 0.2, color: "#f3e3c6", top: true, style: "scroll", width: 1.4, pitch: 0.42, open: true, fabric: "velvet", glow: 0.25 },
    fabric: "smooth",
    color: "#f6e6cc",
  },
  light: { kelvin: 2700, lumen: 550, y: 20.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default vega;
