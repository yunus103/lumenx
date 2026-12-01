import type { KitSpec } from ".";

// Height 150 mm from the gallery's dimension photo (no datasheet), proportions from the studio photo: a Ø113 beech
// drum (labelled 11 cm) under a Ø104 white marble dome (labelled 10 cm). The dome is the lamp's only light-giving part,
// so it is the top-level `opal`: glossy white by day, glowing at night with the warm clouding of the night photo
// (`alabaster`) and its thin veins, faint grey by day and orange at night (`veins`). Charge port and touch key are underneath, unseen.
const flora: KitSpec = {
  body: {
    // a side-grain blank: the pith far below and behind gives the photo's level, wavy streaks round the drum
    grain: { pith: [0, -28, -10], dir: [1, 0.03, 0.08], ring: 0.15, contrast: 0.4, pores: 0.5 },
    // the drum, its top and bottom edges rounded, on a thick black rubber foot nearly flush with it
    profile: [
      [0, 0.65], [5.45, 0.65, 1], [5.53, 0.69], [5.59, 0.78], [5.63, 0.92], [5.645, 1.1], [5.65, 1.3],
      [5.65, 1.7], [5.65, 2.1], [5.65, 2.6], [5.65, 3.1], [5.65, 3.6], [5.65, 4.1], [5.65, 4.6],
      [5.65, 5.0], [5.63, 5.22], [5.58, 5.38], [5.5, 5.5], [5.38, 5.57], [5.22, 5.6, 1], [0, 5.6],
    ],
    foot: { r: 5.45, h: 0.65 },
  },
  opal: {
    // seated on the drum with an eased lower edge (the dark seam), a straight wall and a superellipse cap (exponent 2.65)
    profile: [
      [5.05, 5.55], [5.12, 5.6], [5.18, 5.66], [5.21, 5.74], [5.22, 5.85],
      [5.22, 6.3], [5.22, 6.8], [5.22, 7.3], [5.22, 7.8], [5.22, 8.3], [5.22, 8.8], [5.22, 9.3], [5.22, 9.8],
      [5.22, 10.3], [5.22, 10.8], [5.22, 11.3], [5.22, 11.8], [5.22, 12.3],
      [5.214, 12.606], [5.182, 12.905], [5.112, 13.198], [4.994, 13.477], [4.830, 13.732], [4.627, 13.956], [4.392, 14.150], [4.139, 14.313], [3.869, 14.451], [3.588, 14.568], [3.302, 14.664], [3.008, 14.744], [2.713, 14.809], [2.415, 14.862], [2.116, 14.904], [1.814, 14.937], [1.511, 14.961], [1.209, 14.979], [0.904, 14.990], [0.603, 14.997], [0.301, 14.999], [0, 15],
    ],
    transmission: 0.012,
    alabaster: { scale: 1.5, strength: 0.55 },
    veins: { color: "#ebe8e1", scale: 26, width: 0.8, glow: "#ffc890", specks: 0.35 },
  },
  // the photo's stain: a deeper, more orange beech than the shared pale honey kayin
  woodTone: { kayin: { early: "#cc8238", late: "#7e4214", rough: 0.5, clearcoat: 0.15 } },
  light: { kelvin: 2700, lumen: 350, y: 9.5, dimmer: [0.4, 0.7, 1], body: 0.015, bounce: 90, spill: 260 },
};

export default flora;
