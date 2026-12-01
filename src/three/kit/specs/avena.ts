import type { KitSpec } from ".";

// Height 270 mm from the 2027 catalogue (p.29) and the gallery's dimension photo; proportions from the studio photo
// and the night photo, which agree: base Ø~10.9, stem Ø3.0, shade Ø~19.8 over 8.5 at the top. The dimension photo's
// labels (Ø10, Ø17, Ø8, Ø2.8) sit on a copy of the studio photo stretched ~10 % taller, so they don't fit it at 27 cm.
// A stepped base (a drum on a black rubber foot, an upper tier on a dark recessed neck) and a plain stem with a fine
// joint near its top end in a shallow dish under the shade (seen in the night photo); the light holder inside is
// hidden. The shade: 28 crisp accordion pleats of cream linen-textured fabric, both rims a bare zigzag, open top.
// The photo's finish is brushed antique brass: eskitme as Siena's, brighter and less patinated.
const avena: KitSpec = {
  body: {
    profile: [
      // the lower drum on its rubber foot, a small round on its top edge, the flat top face
      [0, 0.4], [5.4, 0.4, 1], [5.44, 0.46], [5.45, 0.65], [5.45, 1.2], [5.45, 1.75], [5.45, 2.3], [5.43, 2.72],
      [5.36, 2.88], [5.24, 2.95, 1],
      // the upper tier on a dark recessed neck, a round on its top edge, the flat top face
      [4.02, 2.95, 1], [3.9, 2.99, 1], [3.9, 3.2], [3.98, 3.32], [4.12, 3.38, 1], [4.14, 3.5], [4.14, 3.9], [4.12, 4.28],
      [4.04, 4.41], [3.92, 4.45, 1],
      // the stem, a fine groove near its top
      [1.5, 4.45, 1], [1.5, 5.75], [1.5, 7.05], [1.5, 8.35], [1.5, 9.65], [1.5, 10.95], [1.5, 12.25], [1.5, 13.55], [1.5, 14.2, 1],
      [1.45, 14.23, 1], [1.45, 14.29, 1], [1.5, 14.32, 1], [1.5, 15.0, 1],
      // the shallow dish under the shade, its rim, the inside and the light holder
      [1.75, 15.08], [2.3, 15.26], [2.88, 15.5], [3.32, 15.78], [3.56, 16.08], [3.62, 16.2, 1], [3.54, 16.23, 1],
      [3.32, 16.0], [2.85, 15.76], [2.2, 15.6], [1.5, 15.55, 1], [1.2, 15.55, 1], [1.2, 16.6], [1.1, 16.8, 1], [0, 16.8],
    ],
    foot: { r: 5.36, h: 0.4 },
    brush: 0.5,
  },
  shade: {
    y: 16.3, h: 10.7, rBottom: 9.9, rTop: 4.25, thickness: 0.1, tape: 0, transmission: 0.026, liner: 0.03,
    // V notches 4.5 mm up into the bottom rim, the ridges standing 8 mm up past the top rim (studio and top-view photos)
    pleats: { count: 28, depth: 2.0, depthTop: 1.1, shadow: 0.6, rim: { bottom: 0.45, top: 0.8 } },
    fabric: "smooth",
    color: "#e9ddbd",
  },
  antique: { finish: "eskitme", hex: "#AC9258", rough: 0.2, metal: 0.95, patina: 0.4 },
  light: { kelvin: 2700, lumen: 550, y: 17.6, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default avena;
