import type { KitSpec } from ".";

// Bagonvil's lantern frame (the 2027 catalogue p.29 lists both together) in Zelal's scarlet fabric, fitted to Zelal's
// own main studio photo, which differs from Bagonvil's: a broader, rounder shoulder up to a wider rim, the wall
// widening slightly upwards (Ø24 low, Ø26 under the shoulder), the bottom tucking in faster, and a red looped scroll
// gimp on the top rim instead of an ivory braid. Height 45 cm as Bagonvil; the photos disagree (AI-made): the labelled
// photo says 25 × 65 cm on a lamp drawn 1.7× as tall as wide, the catalogue Ø250 × H 600, the gallery's small
// composite frames show a 2.4:1 capsule, the main photo and the night photos ~1.7:1. With Ø25 the main photo gives
// ~H 44. 15 ribs (front panel width), the fabric drawn up in arcs between the rib ends at the bottom, a gold base
// disc. The drop-in module hangs under the rim as on Bagonvil (Zelal's photo 3 shows it: black puck, opal dome).
const zelal: KitSpec = {
  // a large lamp: on a console, not on the dining table
  mount: "console",
  body: {
    // the thin base disc
    profile: [[0, 0.15], [6.05, 0.15, 1], [6.15, 0.2], [6.2, 0.3], [6.2, 0.5], [6.15, 0.6], [6.05, 0.65, 1], [0, 0.65]],
    foot: { r: 6.0, h: 0.15 },
  },
  shade: {
    y: 0.7, h: 43.9, rBottom: 4.4, rTop: 6.95, thickness: 0.1, tape: 0, transmission: 0.12, liner: 0.03,
    // the wall: tucked in onto the bottom ring, the belly, the slightly widening wall (points evenly spaced), the
    // round shoulder and the upright band of the top rim under the gimp
    profile: [
      [4.4, 0.7], [5.0, 0.72], [5.6, 0.82], [6.2, 1.05], [6.8, 1.4], [7.5, 1.85], [8.3, 2.4], [9.1, 3.05], [9.8, 3.8],
      [10.4, 4.6], [10.95, 5.45], [11.4, 6.3], [11.75, 7.2], [11.95, 8.2], [12.05, 9.3], [12.1, 10.51], [12.15, 11.73],
      [12.19, 12.94], [12.24, 14.15], [12.29, 15.37], [12.34, 16.58], [12.38, 17.8], [12.43, 19.01], [12.48, 20.22],
      [12.53, 21.44], [12.57, 22.65], [12.62, 23.86], [12.67, 25.08], [12.72, 26.29], [12.77, 27.5], [12.81, 28.72],
      [12.86, 29.93], [12.91, 31.15], [12.96, 32.36], [13.0, 33.57], [13.05, 34.79], [13.1, 36.0], [13.06, 36.8],
      [12.95, 37.55], [12.74, 38.3], [12.42, 39.05], [11.98, 39.8], [11.43, 40.55], [10.77, 41.28], [10.0, 41.98],
      [9.12, 42.62], [8.13, 43.2], [7.1, 43.65, 1], [7.0, 44.0], [6.97, 44.3], [6.95, 44.6],
    ],
    profileTapes: true,
    pleats: { count: 15, depth: 0.5, depthTop: 0.35, shadow: 0.25, ribs: { width: 0.25, day: 0.4, night: 0.85 } },
    hem: { scallops: 15, drop: 2.0, up: true },
    // the looped scroll gimp in the fabric's red, on the top rim only
    cord: { r: 0.2, color: "#e41c34", top: true, bottom: false, style: "scroll", width: 1.4, fabric: "velvet", glow: 0.03 },
    fabric: "smooth",
    color: "#e41c34",
    // the night photos: a pinkish-white hot spot over pink-red panels (G/B ~80 there), not pure red
    glowLeak: { amount: 1, color: "#ffa0e4" },
  },
  hat: {
    // the module's puck
    profile: [
      [2.65, 38.2], [3.85, 38.2, 1], [3.95, 38.25], [4.0, 38.35, 1], [4.0, 39.1], [4.0, 39.9], [4.0, 40.8, 1],
      [3.95, 40.93], [3.85, 41.0, 1], [0, 41.0],
    ],
    led: { y: 38.18, rIn: 0.2, rOut: 2.5 },
    opal: {
      profile: [[0, 36.9], [0.9, 36.98], [1.7, 37.22], [2.25, 37.58], [2.55, 37.92], [2.65, 38.2]],
      transmission: 0.015,
    },
  },
  light: { kelvin: 2700, lumen: 420, y: 37.6, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default zelal;
