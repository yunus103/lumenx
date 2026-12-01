import type { KitSpec } from ".";

// A price-list lamp: one studio photo (the price list's, and the same one larger in the 2027 catalogue p.35), no
// datasheet. Height 300 mm from the catalogue; proportions from the photo, where the catalogue's other two figures
// fit too, though not under their labels: the shade's top Ø~120 ("Base Ø120") and the body's top Ø~97 ("Head Ø100").
// The body: a glazed porcelain drum, slightly tapered (Ø110 at the foot, Ø99 under the shoulder), rounding over into
// a low domed top, on a thin black foot, painted with a navy harlequin (three rows of ten diamonds) up to the
// shoulder. A brass collar, a flared skirt under a short neck, carries a cone shade of crisp
// cream knife pleats edged top and bottom with a wide navy looped scroll gimp. The light module inside is hidden, sized as Levan's.
const lilia: KitSpec = {
  body: {
    profile: [
      // the foot's rounded bottom edge, then the tapered wall
      [0, 0.25], [5.25, 0.25, 1], [5.4, 0.3], [5.5, 0.4], [5.55, 0.55],
      [5.52, 1.3], [5.47, 2.05], [5.42, 2.8], [5.37, 3.55], [5.32, 4.3], [5.27, 5.05], [5.22, 5.8], [5.17, 6.55],
      [5.12, 7.3], [5.07, 8.05], [5.02, 8.8], [4.99, 9.3],
      // the shoulder rounding over into the low dome of the top
      [4.98, 9.75], [4.95, 10.1], [4.88, 10.38], [4.74, 10.6], [4.52, 10.76], [4.2, 10.86], [3.8, 10.93], [3.3, 10.97], [2.9, 10.99],
      [2.45, 11.0, 1],
      // the brass collar: a flared skirt under a short neck, running up into the shade
      [2.44, 11.1], [2.38, 11.3], [2.26, 11.55], [2.1, 11.78], [1.99, 11.95, 1], [1.97, 12.4], [1.97, 13.0], [1.97, 13.6, 1],
      // the white light module inside the shade
      [1.55, 13.6, 1], [1.55, 14.6], [1.55, 15.6], [1.55, 16.3], [1.5, 16.55], [1.38, 16.7], [1.2, 16.75, 1], [0, 16.75],
    ],
    foot: { r: 5.15, h: 0.25 },
    fixed: [
      {
        from: 0.25,
        to: 11.0,
        stone: {
          color: "#efeadc",
          rough: 0.12,
          print: { pattern: "harlequin", color: "#020a66", count: 10, rows: 3, from: 0.55, to: 9.95, angle: 2 },
        },
      },
      { from: 11.0, to: 13.6, finish: "gold" },
      { from: 13.6, to: 16.75, finish: "beyaz" },
    ],
  },
  shade: {
    y: 13.35, h: 16.45, rBottom: 12.3, rTop: 5.8, thickness: 0.1, tape: 0.5, transmission: 0.018, liner: 0.03,
    pleats: { count: 48, depth: 0.5, jitter: 0.1, style: "knife", shadow: 0.45, ribs: { width: 0.06, day: 0, night: 0.35 } },
    cord: { r: 0.22, color: "#0a1258", top: true, style: "scroll", width: 1.7, pitch: 0.6, fabric: "velvet" },
    fabric: "smooth",
    color: "#f2ede0",
  },
  light: { kelvin: 2700, lumen: 420, y: 17.3, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default lilia;
