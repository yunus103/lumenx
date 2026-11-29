import type { KitSpec } from ".";

// Height 250 mm from the 2027 catalogue and the gallery's dimension photo, proportions from the studio photo: a Ø67.6
// body (catalogue and label Ø65) under a conical shade Ø117 at the bottom, Ø88 at the top (catalogue head Ø85, label
// Ø85/Ø100). The label's 150 mm body + 100 mm shade doesn't fit the studio and multi-angle photos, which show a
// ~133 mm body and a shade as tall as it is wide; the dimension photo's own body shoulder matches the studio photo's.
// A turned beech drum with a rounded shoulder, a flat top and a brass collar (dimension photo), on a thin black
// rubber foot. The shade's top is closed by a lit disc (the top-down night photo). The touch key is in no photo.
const kamelya: KitSpec = {
  body: {
    // beech, quarter-sawn: a vertical pith far off to the side and behind gives the photos' straight, even streaks
    grain: { pith: [-40, 7, -30], dir: [0, 1, 0], ring: 0.25, contrast: 0.3, figure: { wood: "beech" } },
    profile: [
      [0, 0.15], [3.25, 0.15, 1], [3.33, 0.18], [3.39, 0.25], [3.4, 0.45],
      [3.4, 1.05], [3.4, 1.66], [3.4, 2.26], [3.4, 2.86], [3.4, 3.46], [3.4, 4.07], [3.4, 4.67], [3.4, 5.27],
      [3.4, 5.88], [3.4, 6.48], [3.4, 7.08], [3.4, 7.68], [3.4, 8.29], [3.4, 8.89], [3.4, 9.49], [3.4, 10.09],
      [3.4, 10.7], [3.4, 11.3],
      // the shoulder rounds into the flat top under the shade's bottom rim
      [3.39, 11.6], [3.35, 11.9], [3.28, 12.2], [3.13, 12.5], [2.95, 12.75], [2.76, 12.95], [2.58, 13.1], [2.38, 13.22],
      [2.15, 13.3], [1.9, 13.33, 1],
      // brass: the collar on the flat top and the stem up to the LED inside the shade
      [0.83, 13.33, 1], [0.83, 13.65, 1], [0.4, 13.65, 1], [0.4, 19.0, 1], [0, 19.0],
    ],
    foot: { r: 3.25, h: 0.15 },
    fixed: [{ from: 13.33, to: 19.0, finish: "gold", brush: 0.35 }],
  },
  shade: {
    y: 13.42, h: 11.5, rBottom: 5.86, rTop: 4.42, thickness: 0.12, tape: 0.6, cap: true, capColor: "#f6f3ec", transmission: 0.013, liner: 0.03,
    weave: { pitch: 0.28, open: 0.5, color: "#efe5d0" },
  },
  // the photos' stain (pale honey beech), not the kayin calibrated on Defne
  woodTone: { kayin: { early: "#f6b05c", late: "#a05e24", rough: 0.55, clearcoat: 0.12 } },
  light: { kelvin: 3300, lumen: 420, y: 19.6, dimmer: [0.25, 0.55, 1], body: 0.012, bounce: 200 },
};

export default kamelya;
