import type { KitSpec } from ".";

// New product (no datasheet). Height 250 mm from Light Design's dimension photo (body 120 + shade 130, shade Ø120),
// proportions from the studio photo. The dimension photo labels the body Ø75 but draws it Ø80 against its own Ø120
// shade, as every photo does: the photos win. A plain drum of 24 sunk flutes (counted on the studio photos), ending
// in round tips over a plain band at the bottom, on a black rubber foot; a linen drum shade with tape on both rims,
// closed by a linen disc. The light module inside the shade is hidden; the touch key and charge port are in no photo.
const sim: KitSpec = {
  body: {
    profile: [
      [0, 0.12], [3.96, 0.12, 1], [4.03, 0.15], [4.06, 0.22],
      [4.06, 0.9], [4.06, 1.6], [4.06, 2.3], [4.06, 3.0], [4.06, 3.7], [4.06, 4.4], [4.06, 5.1], [4.06, 5.8], [4.06, 6.5],
      [4.06, 7.2], [4.06, 7.9], [4.06, 8.6], [4.06, 9.3], [4.06, 10.0], [4.06, 10.7], [4.06, 11.4], [4.06, 12.13],
      [4.04, 12.21], [3.99, 12.25, 1],
      // the stem up to the light, inside the shade (hidden)
      [0.6, 12.25, 1], [0.6, 20.2, 1], [0, 20.2],
    ],
    foot: { r: 3.96, h: 0.12 },
    ribs: [{ from: 0.62, to: 12.25, count: 24, depth: -0.14, width: 0.3, tips: [0.25, 0.05] }],
  },
  shade: { y: 12.25, h: 12.85, rBottom: 5.97, rTop: 5.97, thickness: 0.12, tape: 0.45, cap: true, transmission: 0.016, liner: 0.03, color: "#d8c8a4" },
  light: { kelvin: 3300, lumen: 420, y: 20.0, dimmer: [0.25, 0.55, 1], body: 0.012, bounce: 200 },
};

export default sim;
