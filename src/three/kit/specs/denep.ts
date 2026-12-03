import type { KitSpec } from ".";

// Height 280 mm, shade Ø185 at the bottom and Ø85 at the top from the datasheet's drawing (its "Ø85" is the shade top,
// not the base); the drawing also gives the base (cap rim Ø~110 over a Ø~104 drum, 38 mm high), the stem (Ø35) and the
// tube-to-wood joint (87 mm up), all of which the one studio photo confirms. The same family as Ladin: a black metal base
// (a drum on a rubber foot under a cap a little proud of it), a black tube rising into a pale oak stem of the
// same diameter, and a white paper accordion shade, its rims a bare zigzag. The base and tube take the selected finish;
// the stem stays wood. The light holder inside the shade is in no photo (Ladin's).
const denep: KitSpec = {
  body: {
    profile: [
      // the drum on its rubber foot, a softly rounded bottom edge
      [0, 0.4], [4.88, 0.4, 1], [4.99, 0.43], [5.08, 0.5], [5.13, 0.61], [5.15, 0.8], [5.15, 1.3], [5.15, 1.85],
      [5.15, 2.4], [5.15, 2.9, 1],
      // the cap: a short side a little proud of the drum, its top edge rounded into the flat top face
      [5.4, 2.9, 1], [5.42, 2.95], [5.43, 3.08], [5.43, 3.28], [5.4, 3.47], [5.32, 3.63], [5.18, 3.74], [5.0, 3.8, 1],
      // the tube, a fine joint into the oak stem, which runs on up into the shade
      [1.75, 3.8, 1], [1.75, 4.8], [1.75, 5.8], [1.75, 6.8], [1.75, 7.8], [1.75, 8.7, 1], [1.72, 8.73, 1], [1.75, 8.76, 1],
      [1.75, 9.9], [1.75, 11.1], [1.75, 12.3], [1.75, 13.5], [1.75, 14.7], [1.75, 15.9], [1.75, 17.1], [1.75, 18.3],
      [1.75, 19.4, 1], [1.0, 19.4, 1], [1.0, 20.4, 1], [0, 20.4],
    ],
    foot: { r: 4.88, h: 0.4 },
    // the stem: oak whatever finish is picked, Ladin's straight vertical blank (pith far behind: straight streaks)
    fixed: [
      {
        from: 8.73,
        to: 20.4,
        wood: {
          finish: "kayin",
          grain: { pith: [0.3, 12, -16], dir: [0, 1, 0], ring: 0.18, contrast: 0.18, pores: 1.5, figure: { wood: "oak", streaks: 1.2 }, mottle: { strength: 0.3, size: 0.35 } },
          tone: { early: "#fab864", late: "#b8682e", rough: 0.55, clearcoat: 0.12, contrast: 1.0 },
        },
      },
    ],
  },
  shade: {
    y: 18.7, h: 9.3, rBottom: 9.25, rTop: 4.25, thickness: 0.08, tape: 0, transmission: 0.026, liner: 0.03,
    pleats: { count: 28, depth: 1.8, depthTop: 0.9, shadow: 0.3, rim: { bottom: 0.5, top: 0.3 } },
    fabric: "smooth",
    color: "#f6efdc",
  },
  light: { kelvin: 2700, lumen: 550, y: 22.0, dimmer: [0.4, 0.7, 1], body: 0.005, bounce: 200 },
};

export default denep;
