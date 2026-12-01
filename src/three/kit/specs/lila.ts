import type { KitSpec } from ".";

// Height 190 mm from the 2027 catalogue (p.30), proportions from the studio photo. Its Ø85 head is about the shade's
// top (Ø78 in the photo at 190 mm), its Ø50 base no part of the body (the bulb is Ø73). Two turned pieces: a bowl and
// the bulb-and-neck set into it, a dark groove between them. Brass touch key above the groove and USB-C on it, at the
// back. The shade is an open-topped cone (no cap) of the same size as Defne's; its coarse, uneven paper basket weave is
// `shade.weave` with `irregular`. Both variants share the photos, whose stain matches the other ceviz lamps (Alya, Dora).
const lila: KitSpec = {
  body: {
    // a pith running front to back near the bulb's front-left: the photo's bullseye there, arcs on the bowl
    grain: { pith: [-1.6, 3.7, 3.2], dir: [0.4, 0.15, -1], ring: 0.32, contrast: 0.38 },
    profile: [
      // the bowl: a felt pad, the rounded bottom, the wall up to its flat rim
      [0, 0.1], [2.1, 0.1], [2.36, 0.18], [2.45, 0.35], [2.71, 0.6], [2.99, 0.95], [3.23, 1.35], [3.43, 1.8],
      [3.56, 2.25], [3.64, 2.7], [3.66, 3.05], [3.66, 3.2, 1],
      // the groove: the rim's top face, the upper piece's recessed foot and its rounded bottom edge
      [3.4, 3.2, 1], [3.37, 3.23, 1], [3.37, 3.29, 1], [3.43, 3.35], [3.51, 3.42], [3.58, 3.51], [3.63, 3.64],
      // the bulb, its shoulder creasing into the neck
      [3.64, 3.85], [3.61, 4.2], [3.54, 4.6], [3.39, 5.0], [3.18, 5.4], [2.87, 5.8], [2.61, 6.15], [2.43, 6.38, 1],
      [2.33, 6.62], [2.11, 6.98], [1.91, 7.36], [1.74, 7.78], [1.6, 8.22], [1.52, 8.7], [1.47, 9.2],
      // hidden inside the shade
      [1.45, 9.7], [1.38, 10.0], [0, 10.1],
    ],
    foot: { r: 2.1, h: 0.1 },
  },
  shade: {
    y: 9.05, h: 9.8, rBottom: 5.08, rTop: 3.92, thickness: 0.12, tape: 0.45, transmission: 0.026, liner: 0.03,
    weave: { pitch: 0.3, open: 0.36, color: "#d8cca6", irregular: { jitter: 0.5, wave: 0.5, fray: 0.7 }, night: { open: 0.62, ribbon: 0.4 } },
  },
  details: [
    { type: "button", y: 4.5, x: 0, side: "back", r: 0.3 },
    { type: "usbc", y: 2.75, x: 0, side: "back", r: 0.65 },
  ],
  // the photo's satin orange-brown stain, between the golden-brown (Deren) and dark red-brown (Alya) tones
  woodTone: { ceviz: { early: "#b86e30", late: "#713816", rough: 0.5, clearcoat: 0.2, coatRough: 0.3, contrast: 1.15 } },
  light: { kelvin: 3300, lumen: 420, y: 14.5, dimmer: [0.25, 0.55, 1], body: 0.012, bounce: 200 },
};

export default lila;
