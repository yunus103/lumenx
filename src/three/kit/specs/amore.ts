import type { KitSpec } from ".";

// The Ahşap casting (its own spec, KitSpec variants): an all-beech lamp, proportions from its studio photo (392ece91)
// with the same 300 mm height. A straight Ø98 cone to Ø63 on a 12 mm black rubber ring continuing it, a chrome push
// button low on the front left, and a thick Ø216 hat turned from its own blank: a flat underside, a near-vertical
// wall and a dome rising to a slightly tapered cap. The underside isn't shown: lit edge to edge as Alba's.
const ahsap: KitSpec = {
  body: {
    // beech: a vertical pith far behind the cone gives straight streaks with dense dark flecks
    grain: { pith: [0.3, 12, -14], dir: [0.02, 1, 0], ring: 0.16, contrast: 0.25, figure: { wood: "beech", flecks: 1.5 } },
    profile: [
      [0, 1.2], [4.86, 1.2, 1],
      // one straight cone, evenly spaced points
      [4.811, 1.8], [4.747, 2.6], [4.667, 3.6], [4.587, 4.6], [4.508, 5.6], [4.428, 6.6], [4.348, 7.6], [4.269, 8.6],
      [4.189, 9.6], [4.109, 10.6], [4.029, 11.6], [3.95, 12.6], [3.87, 13.6], [3.79, 14.6], [3.711, 15.6], [3.631, 16.6],
      [3.551, 17.6], [3.472, 18.6], [3.392, 19.6], [3.312, 20.6], [3.232, 21.6], [3.185, 22.2], [3.133, 22.85, 1],
      [0, 22.85],
    ],
    foot: { r: 4.86, h: 1.2, rBottom: 4.92, round: 0.08 },
  },
  hat: {
    // a side-grain blank of its own: level streaks round the wall, parallel lines across the dome
    grain: { pith: [0, -8, -28], dir: [1, 0.03, 0.08], ring: 0.15, contrast: 0.25, pores: 0.5, figure: { wood: "beech" } },
    profile: [
      // the flat underside (the LED disc), a small round into the wall
      [3.1, 22.85], [10.56, 22.85, 1], [10.68, 22.87], [10.76, 22.93], [10.8, 23.02], [10.81, 23.15], [10.81, 23.6],
      [10.81, 23.95],
      // the dome: a superellipse (exponent 2.6) from the wall to the cap, points evenly spaced
      [10.81, 24.3], [10.803, 24.716], [10.768, 25.13], [10.691, 25.538], [10.561, 25.932], [10.378, 26.305],
      [10.143, 26.647], [9.864, 26.955], [9.55, 27.228], [9.21, 27.465], [8.849, 27.672], [8.474, 27.85],
      [8.087, 28.002], [7.692, 28.133], [7.292, 28.244], [6.887, 28.337], [6.479, 28.414], [6.068, 28.478],
      [5.655, 28.529], [5.242, 28.57], [4.827, 28.6], [4.412, 28.622], [3.997, 28.637], [3.581, 28.645],
      [3.166, 28.649], [2.95, 28.65],
      // a small fillet into the cap, tapering up to a soft top edge
      [2.8, 28.68], [2.73, 28.76], [2.71, 28.9], [2.66, 29.1], [2.6, 29.4], [2.53, 29.7], [2.5, 29.86], [2.44, 29.95],
      [2.34, 30, 1], [0, 30],
    ],
    led: { y: 22.84, rIn: 3.2, rOut: 10.45, wash: { metal: 0.15, wood: 3 } },
  },
  details: [{ type: "button", y: 3.18, x: -3.15, side: "front", r: 0.6, ring: "krom", centre: { finish: "krom", r: 0.42 } }],
  // the photo's pale honey beech, not the price list's darker generic ahsap
  woodTone: { ahsap: { early: "#eca56e", late: "#a8643a", rough: 0.6, clearcoat: 0.1 } },
  light: { kelvin: 2700, lumen: 550, y: 22.84, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

// Height 300 mm from the datasheet, proportions from the bronz studio photo: a Ø206 hat (datasheet 210) over a Ø95
// cone. This is the Mermer body, the one on every metal finish: an ivory translucent body with a crackle print (a
// stone zone with crackle veins, whatever the finish) that glows warm from inside at night, brightest under the hat,
// with the hat and its cap in the selected finish, on a 12 mm black rubber foot ring with the charge port. The Ahşap (all beech) body is another casting, built from
// its own spec above; the Metal (all black) one isn't modelled. The hat's underside isn't shown beyond its thin rim: the LED plate is recessed
// 3 mm as Astra's.
const amore: KitSpec = {
  body: {
    profile: [
      [0, 1.2], [4.62, 1.2, 1], [4.72, 1.24], [4.77, 1.34],
      // a short upright wall easing into the straight cone; points evenly spaced so the spline can't fold
      [4.79, 1.8], [4.79, 2.3], [4.74, 2.8], [4.667, 3.4], [4.614, 4], [4.526, 5], [4.437, 6], [4.348, 7],
      [4.259, 8], [4.170, 9], [4.081, 10], [3.992, 11], [3.903, 12], [3.814, 13], [3.725, 14], [3.636, 15],
      [3.547, 16], [3.458, 17], [3.369, 18], [3.280, 19], [3.191, 20], [3.102, 21], [3.06, 21.5], [3.04, 22.3, 1],
      [0, 22.3],
    ],
    foot: { r: 4.6, h: 1.2, round: 0.15 },
    fixed: [
      {
        from: 1.2,
        to: 22.3,
        stone: {
          color: "#e6d9bc",
          rough: 0.32,
          speckle: 0.2,
          veins: { color: "#33200f", scale: 2.2, width: 0.8, style: "crackle" },
          glow: { strength: 5, fade: 5 },
        },
      },
    ],
  },
  hat: {
    profile: [
      // recessed LED plate, the inner wall, a thin rim
      [3.04, 22.3], [10.18, 22.3, 1], [10.2, 22.0, 1], [10.27, 22.0, 1], [10.29, 22.05],
      // a squashed dome (superellipse, exponent 2.8, its top raised 1 mm into a fillet at the cap), points evenly spaced
      [10.288, 22.252], [10.278, 22.653], [10.254, 23.054], [10.209, 23.453], [10.138, 23.848], [10.039, 24.237],
      [9.906, 24.616], [9.738, 24.981], [9.536, 25.327], [9.305, 25.655], [9.065, 25.969], [8.789, 26.256],
      [8.486, 26.517], [8.157, 26.752], [7.810, 26.961], [7.448, 27.149], [7.074, 27.315], [6.692, 27.461],
      [6.303, 27.590], [5.909, 27.702], [5.512, 27.799], [5.112, 27.883], [4.711, 27.955], [4.308, 28.017],
      [3.905, 28.068], [3.502, 28.109], [3.102, 28.141], [2.701, 28.167], [2.42, 28.17], [2.3, 28.21], [2.25, 28.26, 1],
      // the cap: a fine seam near its foot, a soft top edge
      [2.25, 28.44, 1], [2.19, 28.48], [2.25, 28.52, 1],
      [2.25, 29.68], [2.23, 29.84], [2.16, 29.94], [2.02, 30, 1], [0, 30],
    ],
    led: { y: 22.29, rIn: 3.1, rOut: 10.16, wash: { metal: 0 } },
  },
  light: { kelvin: 2700, lumen: 550, y: 22.29, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
  variants: { ahsap },
};

export default amore;
