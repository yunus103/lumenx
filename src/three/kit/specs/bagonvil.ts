import type { KitSpec } from ".";

// Height 450 mm and Ø250 from the gallery's labelled dimension photo; the 2027 catalogue (p.29) gives Ø250 × H 600
// for Zelal and Bagonvil together, which no photo fits. Proportions from the main studio photo (Ø~23.8 at 45 cm). A
// lantern: beige fabric stretched over 15 vertical wire ribs (the top view's star: the ribs are the outward ridges, the
// panels sag in between), gathered into a top rim edged with an ivory gimp braid and into a bottom ring that rests on
// a thin metal disc. The light is the drop-in module (catalogue: "Modül ile kullanılmaktadır"), hanging in the
// frame's wire ring a few cm under the top rim: a metal puck in the finish (the night photo shows its gold top), opal
// dome down.
const bagonvil: KitSpec = {
  // a large lamp: on a console, not on the dining table
  mount: "console",
  body: {
    // the thin base disc
    profile: [[0, 0.15], [6.05, 0.15, 1], [6.15, 0.2], [6.2, 0.3], [6.2, 0.5], [6.15, 0.6], [6.05, 0.65, 1], [0, 0.65]],
    foot: { r: 6.0, h: 0.15 },
  },
  shade: {
    y: 0.7, h: 44.15, rBottom: 4.4, rTop: 6.8, thickness: 0.1, tape: 0, transmission: 0.08, liner: 0.03,
    // the wall: tucked in under the belly onto the bottom ring, the belly (points evenly spaced), and the upright band
    // of the top rim under the braid
    profile: [
      [4.4, 0.7], [5.0, 0.72], [5.5, 0.8], [5.9, 1.0], [6.3, 1.3], [6.66, 1.6], [7.2, 1.91], [7.81, 2.28], [8.89, 2.8], [9.83, 3.54],
      [10.56, 4.49], [11.07, 5.58], [11.39, 6.74], [11.62, 7.92], [11.76, 9.11], [11.82, 10.31], [11.85, 11.52],
      [11.87, 12.72], [11.87, 13.92], [11.88, 15.12], [11.88, 16.33], [11.89, 17.53], [11.89, 18.73], [11.89, 19.94],
      [11.9, 21.14], [11.9, 22.34], [11.9, 23.54], [11.9, 24.75], [11.9, 25.95], [11.9, 27.15], [11.9, 28.35],
      [11.9, 29.56], [11.9, 30.76], [11.9, 31.96], [11.9, 33.16], [11.9, 34.37], [11.9, 35.57], [11.88, 36.77],
      [11.85, 37.97], [11.75, 39.17], [11.46, 40.34], [10.94, 41.42], [10.18, 42.35], [9.23, 43.08], [8.16, 43.62],
      [7.0, 43.95, 1], [6.9, 44.3], [6.87, 44.65], [6.85, 45.0],
    ],
    profileTapes: true,
    // the wire ribs show as thin dark lines on the ridges, faint by day, dark against the glow
    pleats: { count: 15, depth: 0.5, depthTop: 0.35, shadow: 0.25, ribs: { width: 0.25, day: 0.4, night: 0.85 } },
    // the fabric's bottom edge drawn up in arcs 2 cm high between the ribs, the rib ends lowest (night photo, photo 2)
    hem: { scallops: 15, drop: 2.0, up: true },
    // the braid on the top rim only
    cord: { r: 0.18, color: "#d2c8b6", top: true, bottom: false, style: "gimp", width: 1.0 },
    fabric: "smooth",
    color: "#d0b08e",
  },
  hat: {
    // the module's puck
    profile: [
      [2.65, 38.6], [3.85, 38.6, 1], [3.95, 38.65], [4.0, 38.75, 1], [4.0, 39.5], [4.0, 40.3], [4.0, 41.2, 1],
      [3.95, 41.33], [3.85, 41.4, 1], [0, 41.4],
    ],
    led: { y: 38.58, rIn: 0.2, rOut: 2.5 },
    opal: {
      profile: [[0, 37.3], [0.9, 37.38], [1.7, 37.62], [2.25, 37.98], [2.55, 38.32], [2.65, 38.6]],
      transmission: 0.015,
    },
  },
  light: { kelvin: 2700, lumen: 420, y: 38.0, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default bagonvil;
