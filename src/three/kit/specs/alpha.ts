import type { KitSpec } from ".";

// Height 250 mm from the datasheet, proportions from the red studio photo: shade Ø12.1/8.4 × 13 cm (the datasheet's
// Ø120), base Ø9.5 (its template Ø100). A polished brass drum on a black rubber ring, a big round-over into a gently
// rising top, a low dome and a collar at the stem's foot; a fabric cone with black tape on both rims, open at the top,
// drawn `smooth` (the linen's white sheen turned the red pink).
// The lamp holder inside the shade is unseen, copied in kind from Ülger. Sanity's finishes for this lamp are the shade
// colours (kirmizi, pembe, krem, mor) and every photo shows the same gold base, so the metal is fixed to gold and the
// shade follows the shade option: pembe and mor are calibrated on these photos (finishes.ts SHADES), kirmizi and krem
// here differ from Alderamin's calibration (a brighter raspberry red, a paler ivory), so they are this lamp's own.

const alpha: KitSpec = {
  body: {
    profile: [
      [0, 0.5], [4.72, 0.5, 1], [4.75, 0.56], [4.75, 0.95], [4.75, 1.35], [4.75, 1.75], [4.74, 2.0], [4.7, 2.2],
      [4.6, 2.38], [4.45, 2.52], [4.25, 2.61], [4.0, 2.66], [3.6, 2.72], [3.2, 2.78], [2.8, 2.83], [2.4, 2.87, 1],
      // the low dome round the stem's foot
      [2.36, 2.95], [2.24, 3.07], [2.03, 3.18], [1.75, 3.26], [1.4, 3.31], [0.95, 3.33, 1],
      // the collar, then the stem up into the shade and the lamp holder inside it
      [0.86, 3.35, 1], [0.86, 3.65, 1], [0.92, 3.69], [0.94, 3.77], [0.94, 4.0], [0.92, 4.07], [0.86, 4.1, 1],
      [0.76, 4.11, 1], [0.76, 6.3], [0.76, 8.6], [0.76, 10.9], [0.76, 13.2, 1], [1.3, 13.2, 1], [1.3, 15.0],
      [1.2, 15.2, 1], [0, 15.2],
    ],
    foot: { r: 4.6, h: 0.5 },
    fixed: [{ from: 0.5, to: 15.2, finish: "gold" }],
  },
  shade: {
    y: 11.95, h: 13.05, rBottom: 6.03, rTop: 4.22, thickness: 0.1, tape: 0.45, transmission: 0.011, liner: 0.03,
    color: "#b4042c",
    optionColor: { kirmizi: "#b4042c", krem: "#eddcc2" },
    fabric: "smooth",
    tapeColor: "#080808",
  },
  light: { kelvin: 2700, lumen: 550, y: 17.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default alpha;
