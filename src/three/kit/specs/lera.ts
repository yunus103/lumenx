import type { KitSpec } from ".";

// Height 150 mm from the 2027 catalogue and the gallery's dimension photo (no datasheet), proportions from the studio
// photo: a Ø101 beech drum (catalogue and label 110) under a Ø93.5 white marble dome (100) with a tall rounded cap.
// Flora's sibling: the same build (wood drum on an inset black foot, the dome the only light-giving part, so the
// top-level `opal`), with a taller dome and a narrower drum. The night photo shows big honey clouds and no strands,
// so strong coarse `alabaster` and no veins. Charge port and touch key are underneath, unseen.
const lera: KitSpec = {
  body: {
    grain: { pith: [0, -28, -10], dir: [1, 0.03, 0.08], ring: 0.15, contrast: 0.4, pores: 0.5, figure: { wood: "beech", flecks: 1.2 } },
    // the drum, its bottom and top edges rounded, on a black rubber foot set in from its wall
    profile: [
      [0, 0.5], [4.66, 0.5, 1], [4.8, 0.52], [4.91, 0.58], [4.98, 0.67], [5.025, 0.78], [5.04, 0.92],
      [5.04, 1.4], [5.04, 1.9], [5.04, 2.4], [5.04, 2.9], [5.04, 3.4], [5.04, 3.9], [5.04, 4.4],
      [5.03, 4.62], [5.0, 4.78], [4.94, 4.9], [4.85, 4.98], [4.74, 5.03], [4.6, 5.05, 1], [0, 5.05],
    ],
    foot: { r: 4.6, h: 0.5, rBottom: 4.56 },
  },
  opal: {
    // seated on the drum with an eased lower edge (the dark seam), a straight wall and a tall cap (r = a(1 - t^1.7)^(1/3.9))
    profile: [
      [4.45, 5.0], [4.55, 5.04], [4.62, 5.1], [4.66, 5.19], [4.675, 5.32],
      [4.675, 5.8], [4.675, 6.3], [4.675, 6.8], [4.675, 7.3], [4.675, 7.8], [4.675, 8.3], [4.675, 8.8], [4.675, 9.3],
      [4.675, 9.8], [4.675, 10.2], [4.675, 10.5],
      [4.663, 10.803], [4.635, 11.105], [4.594, 11.406], [4.542, 11.705], [4.478, 12.001], [4.401, 12.295],
      [4.312, 12.585], [4.209, 12.87], [4.09, 13.149], [3.954, 13.42], [3.8, 13.681], [3.624, 13.928], [3.425, 14.157],
      [3.202, 14.363], [2.956, 14.54], [2.69, 14.686], [2.408, 14.798], [2.116, 14.879], [1.818, 14.933],
      [1.516, 14.967], [1.213, 14.986], [0.91, 14.996], [0.607, 14.999], [0.303, 14.999], [0, 15],
    ],
    transmission: 0.012,
    alabaster: { scale: 2.5, strength: 0.75 },
  },
  woodTone: { kayin: { early: "#f0a24e", late: "#a85e24", rough: 0.55, clearcoat: 0.12 } },
  light: { kelvin: 2700, lumen: 350, y: 9.5, dimmer: [0.4, 0.7, 1], body: 0.015, bounce: 80, spill: 200 },
};

export default lera;
