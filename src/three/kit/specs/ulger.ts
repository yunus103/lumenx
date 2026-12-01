import type { KitSpec } from ".";

// Height 245 mm from the datasheet (and the 2027 catalogue p.29); proportions from the gold studio photo. Its sheet's
// Ø120 head / Ø100 base are the template values: the photo gives a Ø12.6 shade hem and a Ø10.8 base flange at 245 mm.
// A drum base on a black rubber pad under an overhanging flange (flat underside, short upright edge, a wide chamfer up
// to the flat top), a collar where the thin stem meets the top. The shade: a white cone of knife pleats, bare hem,
// its top closed by a lit white disc inside a metal band in the body's finish (every finish photo shows the band
// matching the base). The lamp holder inside the shade is hidden, copied in size from Siena.
const ulger: KitSpec = {
  body: {
    profile: [
      // the drum on its rubber pad
      [0, 0.5], [4.72, 0.5, 1], [4.755, 0.56], [4.755, 1.12], [4.755, 1.66], [4.755, 2.2], [4.755, 2.72, 1],
      // the flange: flat underside, short upright edge, the chamfer up to the flat top
      [5.4, 2.72, 1], [5.42, 2.74, 1], [5.42, 3.02, 1], [5.4, 3.05, 1], [4.86, 3.53, 1], [4.82, 3.55, 1],
      // a rounded collar on the top face, the stem up into the shade, the lamp holder inside it
      [0.84, 3.55, 1], [0.86, 3.6], [0.87, 3.72], [0.86, 3.84], [0.81, 3.91], [0.73, 3.95, 1], [0.66, 3.95, 1],
      [0.65, 6.0], [0.65, 8.1], [0.65, 10.2], [0.65, 12.3], [0.65, 14.4, 1], [1.3, 14.4, 1], [1.3, 15.8], [1.2, 16.0, 1],
      [0, 16.0],
    ],
    foot: { r: 4.7, h: 0.5 },
    brush: 0.35,
  },
  shade: {
    y: 13.05, h: 11.4, rBottom: 6.22, rTop: 4.42, thickness: 0.1, tape: 0, cap: true, transmission: 0.013, liner: 0.03,
    pleats: { count: 26, depth: 0.25, style: "knife", shadow: 0.35, ribs: { width: 0.05, day: 0, night: 0.35 } },
    color: "#f2eee3",
    capColor: "#f6f4ee",
    ring: { h: 1.2, t: 0.1, lip: 0.4, recess: 0.35 },
    fabric: "smooth",
  },
  light: { kelvin: 2700, lumen: 550, y: 19.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default ulger;
