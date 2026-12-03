import type { KitSpec } from ".";

// Hebe Aplik: a fluted white opal shade on a wall, a black metal disc under its rounded bottom, open at the top. Price
// list product: one small studio photo (the Sanity gallery's), plus the 2027 catalogue's (k.pdf p.36) front, side and
// wall shots. The side shot and the Sanity description show a half cylinder flat against the wall: the turned drum
// cut by the wall's plane on its axis (`wall`), so it stands 10 cm out. The
// catalogue's "Ø200 × H300" disagrees with every photo (height ≈ 1.1 × width): Ø20 kept, height 22.2 from the photos.
// 16 flutes round (8 across the front half, a hollow at the front centre), crest-to-hollow ~3.5 mm from the scalloped
// top rim; the disc Ø11.8. The wireless module inside is the price list's module (white puck, opal dome), unseen in
// the photos: sized from its own photo at Alpha Aplik's flange Ø8.6.
const hebe: KitSpec = {
  mount: "wall",
  wall: { z: 0 },
  finish: "siyah",
  parts: [
    // the disc under the shade
    { kind: "turned", profile: [[0, 0], [5.75, 0, 1], [5.9, 0.12], [5.9, 0.42], [5.78, 0.55, 1], [0, 0.55]] },
    // the charging module standing on it inside the shade
    {
      kind: "turned", finish: "beyaz", rough: 0.35,
      profile: [
        [0, 0.55], [4.3, 0.55, 1], [4.3, 0.95, 1], [3.6, 0.95, 1], [3.6, 2.5], [3.6, 4.05, 1], [2.9, 4.05, 1],
        [2.85, 4.6], [2.6, 5.4], [2.1, 6.1], [1.4, 6.6], [0.7, 6.88], [0, 6.95],
      ],
    },
  ],
  // a profiled opal shade rather than a top-level opal part: a shade blocks the wall lamp's exit lights, so the light
  // leaves by the open top and washes the wall above it, as the catalogue's wall photo shows (the opal part casts no
  // shadow: its exit lights flooded the plaster round the lamp)
  shade: {
    opal: true,
    y: 0.55, h: 21.65, rBottom: 10, rTop: 10, thickness: 0.2, tape: 0, liner: 0.03,
    profile: [
      [5.7, 0.55, 1], [6.15, 0.56], [6.6, 0.58], [7.19, 0.64], [7.76, 0.87], [8.3, 1.25], [8.79, 1.78], [9.2, 2.43], [9.54, 3.17], [9.79, 4.0],
      [9.95, 4.89], [10, 5.8], [10, 6.65], [10, 7.5], [10, 8.35], [10, 9.2], [10, 10.05], [10, 10.9], [10, 11.75],
      [10, 12.6], [10, 13.45], [10, 14.3], [10, 15.15], [10, 16.0], [10, 16.85], [10, 17.7], [10, 18.55], [10, 19.4],
      [10, 20.25], [10, 21.1], [10, 21.95], [10, 22.2, 1], [9.82, 22.2],
    ],
    transmission: 0.018,
    relief: { pattern: "flutes", from: 0.7, to: 22.2, count: 16, depth: 0.35, angle: 11.25, fade: [0.5, 0], night: 0.4 },
  },
  light: { kelvin: 2700, lumen: 400, y: 10, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default hebe;
