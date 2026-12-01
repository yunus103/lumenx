import type { KitSpec } from ".";

// Alis's twin: a glossy white opal dome standing in a travertine drum on a thin black foot, a brass touch key on the
// base off to the right of the front. 150 mm tall from the labelled dimension photo (head Ø100, base Ø110); the
// photos agree within a few %. Sanity lists seven metal finishes, but every photo shows the same sand stone base,
// white dome and brass key: the base is a stone zone and the dome opal, so no listed finish changes the lamp.
const azalya: KitSpec = {
  body: {
    profile: [
      [0, 0.35], [4.93, 0.35, 1], [5.039, 0.364], [5.14, 0.406], [5.227, 0.473], [5.294, 0.56], [5.336, 0.661],
      [5.35, 0.77], [5.35, 1.06], [5.35, 1.35], [5.35, 1.64], [5.35, 1.93], [5.35, 2.22], [5.35, 2.51], [5.35, 2.8],
      [5.35, 3.09], [5.35, 3.38], [5.35, 3.67], [5.35, 3.96], [5.35, 4.25], [5.35, 4.54], [5.35, 4.83], [5.336, 4.939],
      [5.294, 5.04], [5.227, 5.127], [5.14, 5.194], [5.039, 5.236], [4.93, 5.25, 1], [0, 5.25],
    ],
    foot: { r: 4.95, h: 0.35 },
    fixed: [{ from: 0.35, to: 5.25, stone: { color: "#e3d6bc", speckle: 0.5, pores: 0.8, pits: { size: 3, aspect: 1.8, amount: 0.75 }, blotches: { scale: 1.5, strength: 0.15, stretch: 5 } } }],
  },
  // the dome: a straight wall and a near-elliptic top, its foot hidden in the stone
  opal: {
    profile: [
      [0, 5], [4.79, 5, 1], [4.87, 5.08], [4.87, 5.387], [4.87, 5.693], [4.87, 6], [4.87, 6.307], [4.87, 6.613],
      [4.87, 6.92], [4.87, 7.227], [4.87, 7.533], [4.87, 7.84], [4.87, 8.147], [4.87, 8.453], [4.87, 8.76],
      [4.87, 9.067], [4.87, 9.373], [4.87, 9.68], [4.87, 9.987], [4.87, 10.293], [4.87, 10.6], [4.862, 10.894],
      [4.836, 11.187], [4.791, 11.477], [4.725, 11.764], [4.64, 12.046], [4.535, 12.32], [4.41, 12.586],
      [4.266, 12.843], [4.104, 13.088], [3.924, 13.321], [3.729, 13.541], [3.519, 13.747], [3.295, 13.938],
      [3.059, 14.113], [2.812, 14.273], [2.556, 14.417], [2.291, 14.544], [2.018, 14.656], [1.74, 14.751],
      [1.457, 14.83], [1.17, 14.894], [0.88, 14.942], [0.588, 14.975], [0.294, 14.994], [0, 15],
    ],
    transmission: 0.012,
    alabaster: { scale: 2, strength: 0.6 },
  },
  details: [{ type: "button", y: 3.4, x: 2.9, side: "front", r: 0.38, ring: "gold" }],
  light: { kelvin: 2700, lumen: 400, y: 9.8, dimmer: [0.4, 0.7, 1], body: 0.06, bounce: 80, spill: 800 },
};

export default azalya;
