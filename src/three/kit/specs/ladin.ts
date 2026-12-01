import type { KitSpec } from ".";

// Height 280 mm and base Ø105 x 35 from the 2027 catalogue (p.30) and the gallery's dimension photo; shade 100 mm
// high, Ø180 at the bottom. The studio photo draws the shade ~12 % bigger (Ø~202 at 280 mm high), but the lit photo,
// the night photo and the dimension photo's own drawing all give Ø170-185, as the label does. A black metal base (a
// low drum with a rounded foot edge under a cap with a rolled rim), a black tube rising from it into a pale oak stem
// of the same diameter, and a cream paper accordion shade, both rims a bare zigzag, open at the top over a white
// holder ring (not modelled), the ridges standing up past it as spikes. The stem's top and the light holder inside the shade are in no photo.
const ladin: KitSpec = {
  body: {
    // oak, a straight vertical blank: the pith far behind gives straight streaks down the stem
    grain: { pith: [0.3, 12, -16], dir: [0, 1, 0], ring: 0.18, contrast: 0.18, pores: 1.5, figure: { wood: "oak", streaks: 1.4 } },
    profile: [
      // the lower drum on its rubber foot, a rounded bottom edge
      [0, 0.15], [4.55, 0.15, 1], [4.74, 0.2], [4.88, 0.31], [4.97, 0.48], [5.0, 0.7], [5.0, 1.2], [5.0, 1.7],
      [5.0, 2.2], [5.0, 2.7], [5.0, 2.9, 1],
      // the cap: its rolled rim a little proud of the drum, the flat top face
      [5.12, 2.93], [5.21, 3.0], [5.25, 3.1], [5.25, 3.2], [5.22, 3.33], [5.13, 3.43], [5.0, 3.49], [4.85, 3.5, 1],
      // the black tube, a fine joint into the oak stem, which runs on up into the shade
      [1.64, 3.5, 1], [1.64, 4.6], [1.64, 5.7], [1.64, 6.8], [1.64, 7.9], [1.64, 8.9, 1], [1.61, 8.93, 1], [1.64, 8.96, 1],
      [1.64, 10.1], [1.64, 11.3], [1.64, 12.5], [1.64, 13.7], [1.64, 14.9], [1.64, 16.1], [1.64, 17.3],
      [1.64, 18.5, 1], [1.0, 18.5, 1], [1.0, 19.5, 1], [0, 19.5],
    ],
    foot: { r: 4.55, h: 0.15 },
    fixed: [{ from: 0, to: 8.93, finish: "siyah" }],
  },
  shade: {
    y: 18.0, h: 10.0, rBottom: 9.0, rTop: 4.2, thickness: 0.08, tape: 0, transmission: 0.026, liner: 0.03,
    // the valleys stop short of the rims: V notches 4.5 mm up into the bottom rim, the ridges standing 8 mm up past
    // the top rim as spikes round the holder ring (top-view photo)
    pleats: { count: 28, depth: 2.0, depthTop: 1.0, shadow: 0.6, rim: { bottom: 0.45, top: 0.8 } },
    fabric: "smooth",
    color: "#f6e6b8",
  },
  // the photos' stain (pale honey oak), not the kayin calibrated on Defne
  woodTone: { kayin: { early: "#eab878", late: "#a8703a", rough: 0.55, clearcoat: 0.12, contrast: 1.3 } },
  light: { kelvin: 2700, lumen: 550, y: 22.0, dimmer: [0.4, 0.7, 1], body: 0.005, bounce: 200 },
};

export default ladin;
