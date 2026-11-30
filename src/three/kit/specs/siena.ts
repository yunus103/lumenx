import type { KitSpec } from ".";

// Height 250 mm from the datasheet (and the 2027 catalogue p.29), proportions from the one studio photo: the shade
// Ø~14.6 over its piping and the base Ø9.4 there, against the catalogue's Ø130 head and Ø100 base (their ratio
// doesn't match the photo's). A drum base on a rubber pad, a raised boss and collar round a thin stem; the lamp holder
// inside the shade is hidden, copied in size from Defne. The shade: a slightly bowed cone of fine, uneven gathered pleats bound top
// and bottom with a rolled tan tape, open at the top. The photo's finish is brushed antique brass: eskitme as Gemini's.
const siena: KitSpec = {
  body: {
    profile: [
      // the drum on its rubber pad, a small round on its top edge, the flat top face
      [0, 0.3], [4.62, 0.3, 1], [4.66, 0.4], [4.68, 1.0], [4.68, 1.6], [4.68, 2.2], [4.66, 2.5], [4.58, 2.66], [4.44, 2.72, 1],
      // the raised boss round the stem and the stem's collar
      [2.3, 2.72, 1], [2.05, 2.84], [1.8, 2.98], [1.55, 3.06, 1], [0.92, 3.06, 1], [0.92, 3.4], [0.86, 3.46, 1],
      // the stem up into the shade, the lamp holder inside it
      [0.72, 3.46, 1], [0.72, 6.0], [0.72, 9.0], [0.72, 12.0], [0.72, 15.6, 1], [1.3, 15.6, 1], [1.3, 17.0], [1.2, 17.2, 1],
      [0, 17.2],
    ],
    foot: { r: 4.45, h: 0.3 },
    brush: 0.4,
  },
  shade: {
    y: 12.6, h: 12.2, rBottom: 7.48, rTop: 3.32, thickness: 0.1, tape: 0.5, transmission: 0.013, liner: 0.03,
    // the wall bows out: wider than the cone over its lower half, drawing in under the top tape
    profile: [
      [7.48, 12.6], [7.29, 13.71], [7.0, 14.82], [6.65, 15.93], [6.24, 17.04], [5.79, 18.15], [5.32, 19.25], [4.85, 20.36],
      [4.25, 21.47], [3.76, 22.58], [3.44, 23.69], [3.32, 24.8],
    ],
    profileTapes: true,
    pleats: { count: 72, depth: 0.5, jitter: 0.6 },
    color: "#f1eedb",
    tapeColor: "#c9b080",
    tapeRoll: 0.2,
    fabric: "smooth",
  },
  details: [{ type: "button", y: 1.3, x: 0, side: "back", r: 0.3 }],
  antique: { finish: "eskitme", hex: "#948F6C", rough: 0.32, metal: 0.85, patina: 1 },
  light: { kelvin: 2700, lumen: 420, y: 18.6, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default siena;
