import type { KitSpec } from ".";

// Height 290 mm from the 2027 catalogue (p.35) and the labelled dimension photo, proportions from the studio photo. A
// glazed porcelain drum tapering up to a rounded shoulder, a brass cone collar and holder tube carrying the drop-in
// light module (white, black flange ring on top), and a cone linen shade with five scallops at the hem, edged top and
// bottom with a crimson velvet binding. The glaze is painted with 16 stripes, crimson and pink, up to the shoulder.
const dalia: KitSpec = {
  body: {
    profile: [
      // the porcelain drum, its bottom edge eased, a slight taper up to the rounded shoulder and the flat top
      [0, 0.35], [5.42, 0.35, 1], [5.52, 0.39], [5.56, 0.48, 1],
      [5.46, 1.63], [5.35, 2.77], [5.24, 3.92], [5.14, 5.06], [5.04, 6.21], [4.93, 7.36], [4.82, 8.5], [4.72, 9.65],
      [4.64, 10.07], [4.4, 10.43], [4.04, 10.67], [3.62, 10.75], [2.85, 10.75, 1],
      // the brass cone collar with a soft foot, a fine step to the holder tube
      [2.84, 10.82], [2.8, 10.88], [2.74, 10.93], [2.47, 11.35], [2.19, 11.78], [1.9, 12.22, 1],
      [1.76, 12.26, 1], [1.76, 13.0], [1.76, 13.75], [1.76, 14.5], [1.76, 15.2, 1],
      // the drop-in light module: white, a black flange ring round its top
      [1.72, 15.2, 1], [1.72, 15.8], [1.72, 16.4, 1], [1.86, 16.45, 1], [1.86, 16.6, 1], [1.55, 16.62, 1], [1.0, 16.68], [0, 16.7],
    ],
    foot: { r: 5.3, h: 0.35 },
    fixed: [
      // glazed porcelain: the pink ground and the crimson stripes, a pink one at the front
      {
        from: 0.35,
        to: 10.8,
        stone: {
          color: "#fcc4bc",
          rough: 0.12,
          print: { pattern: "stripes", color: "#a60d15", count: 8, share: 0.467, from: 0, to: 9.75, angle: 31.5 },
        },
      },
      { from: 15.2, to: 16.4, finish: "beyaz" },
      { from: 16.4, to: 16.62, finish: "siyah" },
      { from: 16.62, to: 16.75, finish: "beyaz" },
    ],
  },
  shade: {
    y: 14.8, h: 14.05, rBottom: 12.08, rTop: 6.34, thickness: 0.1, tape: 0.5, transmission: 0.015, liner: 0.03,
    hem: { scallops: 5, drop: 3.8, round: 0.1 },
    cord: { r: 0.22, color: "#7c0214", top: true, style: "binding", width: 0.85, fabric: "velvet" },
    color: "#efe9dd",
  },
  light: { kelvin: 2700, lumen: 420, y: 16.9, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default dalia;
