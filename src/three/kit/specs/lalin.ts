import type { KitSpec } from ".";

// Ø100 × 100 mm from the gallery's labelled dimension photos (no datasheet, not in the 2027 catalogue). A white salt
// block turned into a cup with softly rounded edges: a Ø80 bore, ~10 mm wall, open at the top. The light is a puck
// dropped into it (gallery hand photos and the puck on its own): a dark lid Ø64 sitting 4 mm below the rim, under it a
// white Ø44 body, a thin silver ring and an opal dome, ~60 mm in all. The lid is the only part that can take a metal
// finish, so it follows the selected finish; the salt is a stone zone whatever the finish, glowing from inside at night.
// The studio photos show the cup's top closed (no bore): they contradict the hand and night photos, which show the
// bore and the lid; modelled with the bore. Touch dimmer assumed on the lid; no foot ring, button or port shows.
const lalin: KitSpec = {
  body: {
    profile: [
      [0, 0.05], [4.6, 0.05, 1], [4.753, 0.08], [4.883, 0.167], [4.97, 0.297],
      // the outer wall, evenly spaced points so the spline can't fold into rings
      [5, 0.45], [5, 0.755], [5, 1.06], [5, 1.365], [5, 1.67], [5, 1.975], [5, 2.28], [5, 2.585], [5, 2.89], [5, 3.195],
      [5, 3.5], [5, 3.805], [5, 4.11], [5, 4.415], [5, 4.72], [5, 5.025], [5, 5.33], [5, 5.635], [5, 5.94], [5, 6.245],
      [5, 6.55], [5, 6.855], [5, 7.16], [5, 7.465], [5, 7.77], [5, 8.075], [5, 8.38], [5, 8.685], [5, 8.99], [5, 9.295],
      [5, 9.6], [4.97, 9.753], [4.883, 9.883], [4.753, 9.97],
      // the rim and a smaller round into the bore
      [4.6, 10], [4.3, 10], [4.2, 10], [4.1, 9.973], [4.027, 9.9],
      [4, 9.8], [4, 9.5], [4, 9.2], [4, 8.9], [4, 8.6], [4, 8.3], [4, 8], [4, 7.7], [4, 7.4], [4, 7.1], [4, 6.8], [4, 6.5],
      [4, 6.2], [4, 5.9], [4, 5.6], [4, 5.3], [4, 5], [4, 4.7], [4, 4.4], [4, 4.1], [4, 3.8], [4, 3.5], [4, 3.2, 1],
      [0, 3.2],
    ],
    // hidden under the rounded bottom edge: the salt stands on the table
    foot: { r: 4.0, h: 0.05 },
    fixed: [{ from: 0, to: 10.2, stone: { color: "#e8ebec", rough: 0.85, speckle: 0.4, pores: 0.04, glow: { strength: 3, fade: 6, up: 8 } } }],
  },
  // the puck: silver ring, white body, the lid in the selected finish
  hat: {
    profile: [
      [0, 5.55], [2.3, 5.55, 1], [2.3, 5.9, 1], [2.2, 5.9, 1], [2.2, 7.5], [2.2, 9.1, 1], [3.2, 9.1, 1], [3.2, 9.5],
      [3.185, 9.565], [3.15, 9.59], [3.1, 9.6, 1], [0, 9.6],
    ],
    led: { y: 5.54, rIn: 0, rOut: 1.9 },
    fixed: [
      { from: 5.55, to: 5.9, finish: "satine-nikel" },
      { from: 5.9, to: 9.1, finish: "beyaz" },
    ],
    opal: {
      profile: [
        [0, 3.55], [0.321, 3.575], [0.633, 3.648], [0.931, 3.768], [1.205, 3.932], [1.45, 4.136], [1.658, 4.374],
        [1.827, 4.642], [1.95, 4.932], [2.025, 5.237], [2.05, 5.55],
      ],
      transmission: 0.015,
    },
  },
  light: { kelvin: 2700, lumen: 300, y: 4.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, closed: true },
};

export default lalin;
