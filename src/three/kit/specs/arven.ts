import type { KitSpec } from ".";

// Height 215 mm, base Ø105 and shade top Ø80 from the 2027 catalogue (p.31), which the gallery's dimension photo
// repeats with a Ø180 shade hem; proportions from the studio photo, which agree with those. The same photo's 10 cm
// shade and 13.5 cm body labels don't fit its own drawing (8.5 and 10.3 cm at its 21.5 cm scale).
// A turned beech drum that runs from a sharp edge into a straight cone up under the shade, on a satin black band with
// a brass touch key at the front and a thin rubber pad. The cone's top and the lamp holder inside the shade are
// hidden, copied in size from Siena. The shade: crisp cream paper accordion pleats, both rims a bare zigzag, a white
// disc seen inside the top opening.
const arven: KitSpec = {
  body: {
    // beech: a vertical pith far behind the lamp gives straight streaks round the drum and the cone, as Alba
    grain: { pith: [0.3, 8, -14], dir: [0.02, 1, 0], ring: 0.16, contrast: 0.25, figure: { wood: "beech", flecks: 1.5 }, seam: { angle: 114, offset: 1.85, width: 0.05, dark: 0.5 } },
    profile: [
      // the black band on its rubber pad
      [0, 0.1], [5.16, 0.1, 1], [5.2, 0.14], [5.2, 0.45], [5.2, 0.8], [5.2, 1.1, 1],
      // the wooden drum, a hair of a round on its bottom edge, a sharp edge into the cone
      [5.4, 1.1, 1], [5.45, 1.13], [5.46, 1.2], [5.46, 1.9], [5.46, 2.6], [5.46, 3.3], [5.46, 4.0], [5.46, 4.6], [5.46, 4.85, 1],
      // the straight cone, evenly spaced points, its flat top hidden in the shade
      [5.17, 5.35], [4.88, 5.85], [4.58, 6.35], [4.29, 6.85], [4.0, 7.35], [3.71, 7.85], [3.42, 8.35], [3.12, 8.85],
      [2.83, 9.35], [2.54, 9.85], [2.25, 10.35], [1.96, 10.85], [1.66, 11.35], [1.37, 11.85], [1.08, 12.35], [0.84, 12.65, 1],
      // the stem and the lamp holder inside the shade
      [0.5, 12.65, 1], [0.5, 13.4, 1], [1.2, 13.4, 1], [1.2, 14.6], [1.1, 14.8, 1], [0, 14.8],
    ],
    foot: { r: 4.95, h: 0.1 },
    fixed: [{ from: 0.1, to: 1.1, finish: "siyah" }],
  },
  shade: {
    y: 12.2, h: 9.3, rBottom: 8.8, rTop: 4.0, thickness: 0.1, tape: 0, cap: true, transmission: 0.026, liner: 0.03,
    // V notches 4 mm up into the bottom rim, the ridges standing 6 mm up past the top rim (studio photo, from above)
    pleats: { count: 36, depth: 1.3, depthTop: 0.8, shadow: 0.6, rim: { bottom: 0.4, top: 0.6 } },
    fabric: "smooth",
    color: "#eee0b8",
    capColor: "#f6f3ec",
  },
  details: [{ type: "button", y: 0.6, x: 0, side: "front", r: 0.33 }],
  // the photos' stain (pale honey beech), not the kayin calibrated on Defne
  woodTone: { kayin: { early: "#f0ab58", late: "#b06e30", rough: 0.55, clearcoat: 0.12 } },
  light: { kelvin: 2700, lumen: 550, y: 14.4, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default arven;
