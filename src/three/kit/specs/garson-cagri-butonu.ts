import type { KitSpec } from ".";

// Height 230 mm from the datasheet and the 2027 catalogue (p.17 "BUTON"), proportions from the two gold photos, shot
// from about 32 cm high and 69 cm away (the base's top face and the cap's top show): Ø105 base, Ø39 cap, where the
// catalogue says Ø100 and Ø35. A waiter call button: a drum base with a low boss and collar, a straight tapered stem,
// a small brass bowl holding a white opal cap with the pin showing in its top. The second photo shows the cap lit pink
// red (the call signal): the viewer's call button (`call`), pressed on and off; it has no white light of its own.
const garsonCagriButonu: KitSpec = {
  body: {
    profile: [
      [0, 0.45], [5.035, 0.45, 1], [5.141, 0.48], [5.215, 0.55], [5.25, 0.65, 1],
      // drum wall, a rounded edge into the flat top
      [5.25, 1.1], [5.25, 1.6], [5.25, 2.1], [5.25, 2.42, 1], [5.23, 2.55], [5.17, 2.65], [5.07, 2.71], [4.93, 2.74], [4.8, 2.75, 1],
      [3.92, 2.75], [3.05, 2.75, 1],
      // the boss: a low convex mound, then the collar round the stem's foot
      [2.85, 2.78], [2.64, 2.85], [2.45, 2.95], [2.29, 3.07], [2.17, 3.19], [2.09, 3.3], [2.06, 3.37, 1],
      [2.05, 3.45], [2.01, 3.5], [1.95, 3.52, 1], [1.452, 3.52, 1],
      // the stem: a straight taper
      [1.452, 3.54, 1], [1.0, 19.82, 1],
      // the cup: a small step, a round bowl, the rim, the floor and the pin up through the cap
      [1.3, 19.82, 1], [1.48, 19.85], [1.64, 19.92], [1.78, 20.02], [1.9, 20.14], [1.98, 20.27], [2.03, 20.38],
      [2.046, 20.45, 1],
      [2.046, 20.85, 1], [1.993, 20.85, 1], [1.993, 20.73, 1], [0.28, 20.73, 1], [0.28, 22.88], [0.27, 22.92], [0.24, 22.94], [0, 22.95],
    ],
    foot: { r: 5.18, h: 0.45, rBottom: 5.15 },
  },
  // the white opal cap, a small rounded top edge; the brass pin shows in a hole in its top
  opal: {
    profile: [
      [0.28, 20.75], [1.95, 20.75, 1], [1.95, 21.2], [1.95, 21.65], [1.95, 22.1], [1.95, 22.55], [1.95, 22.72],
      [1.94, 22.82], [1.91, 22.9], [1.86, 22.96], [1.79, 22.99], [1.7, 23, 1], [0.29, 23, 1], [0.29, 22.9],
    ],
    transmission: 0.06,
    // satin milky acrylic, as the photo shows (soft highlight)
    rough: 0.4,
  },
  // the call signal: the whole opal cap lit red when pressed (buton-2)
  call: { part: "opal", from: 20.75 },
  // no light but the call signal: a black LED colour keeps the lamp's own light dark whatever the switch says
  light: { kelvin: 2700, lumen: 550, y: 22.85, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200, color: "#000000" },
};

export default garsonCagriButonu;
