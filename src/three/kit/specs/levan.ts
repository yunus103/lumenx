import type { KitSpec } from ".";

// Height 390 mm from the gallery's labelled dimension photo (39 cm overall; shade Ø10 top, Ø21 at the scallops, 16 cm
// tall; base Ø14), proportions from that photo; the catalogue's "H 125 mm" is Dulcet's line copied. A thin disc base on
// small feet, a rounded collar, a slender stem up to a flattened bowl that holds the drop-in light module (white, inside
// the shade). The shade: a cone of fine knife pleats with five scallops at the hem, edged top and bottom with a braided
// taupe cord.
const levan: KitSpec = {
  body: {
    profile: [
      // the disc base, its top edge rounded
      [0, 0.45], [6.72, 0.45, 1], [6.8, 0.5], [6.82, 0.6], [6.82, 0.9], [6.82, 1.1], [6.79, 1.22], [6.7, 1.28, 1],
      // the rounded collar at the stem's foot
      [0.9, 1.28, 1], [0.92, 1.4], [0.93, 1.55], [0.91, 1.7], [0.84, 1.8, 1], [0.7, 1.8, 1],
      // the stem up to the bowl
      [0.7, 4.0], [0.7, 7.0], [0.7, 10.0], [0.7, 13.0], [0.7, 16.0], [0.7, 19.0], [0.7, 22.0], [0.7, 23.07, 1],
      // the flattened bowl, a fine groove at its widest, and the holder's tapered top inside the shade
      [1.0, 23.16], [1.3, 23.29], [1.55, 23.45], [1.75, 23.63], [1.88, 23.82], [1.92, 24.0, 1],
      [1.86, 24.04, 1], [1.88, 24.1, 1], [1.84, 24.6], [1.78, 25.3], [1.72, 26.0], [1.68, 26.6, 1],
      // the white light module dropped into the holder
      [1.55, 26.6, 1], [1.55, 27.0], [1.55, 27.4], [1.5, 27.62], [1.38, 27.75], [1.2, 27.8, 1], [0, 27.8],
    ],
    foot: { r: 5.6, h: 0.45, round: 0.15, balls: { n: 3, r: 0.6, inset: 0.8 } },
    fixed: [{ from: 26.6, to: 27.8, finish: "beyaz" }],
  },
  shade: {
    y: 26.2, h: 12.45, rBottom: 9.43, rTop: 4.7, thickness: 0.1, tape: 0.5, transmission: 0.02, liner: 0.03,
    pleats: { count: 48, depth: 1.0, jitter: 0.15 },
    hem: { scallops: 5, drop: 2.6, round: 0.3 },
    cord: { r: 0.15, color: "#b4a696", top: true, style: "gimp", width: 0.9 },
    fabric: "smooth",
    color: "#f0ebdc",
  },
  light: { kelvin: 2700, lumen: 420, y: 28.3, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default levan;
