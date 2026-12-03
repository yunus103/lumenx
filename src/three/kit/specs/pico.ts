import type { KitSpec } from ".";

// A rechargeable square frame lantern: four side loops (flat corner posts, a thin bottom rail and a tall head band,
// the openings' corners rounded) closed on top by a flush lid and under the head by a plate with the LED, open bottom,
// a tan stitched leather strap loop rising from a slot in the middle of the top. Datasheet drawing: 300 tall (the
// frame, strap excluded) × 150; bars and head from the studio photo at that height.
const pico: KitSpec = {
  lantern: {
    w: 14.6,
    h: 30,
    bevel: 0.08,
    // the night photos: an LED strip behind opal down each corner post's inner faces, no light from the head
    sides: { style: "rings", bar: 1.25, top: 5.26, bottom: 1.34, depth: 1.25, round: 0.1, inner: 0.5, glow: { strength: 6, width: 0.7 } },
    // open bottom
    floor: { y: 0, t: 0 },
    lid: { t: 0.3 },
    // the head's underside closing the box
    boxes: [{ w: 12.2, h: 0.3, y: 24.74 }],
  },
  strap: {
    w: 2.6,
    t: 0.3,
    color: "#a8642e",
    stitch: { inset: 0.2, color: "#8a4d22" },
    loop: { angle: 70, x: 0.35, y: 29.0, top: 38.5, width: 3.2, crown: 1.6 },
  },
  light: { kelvin: 2700, lumen: 550, y: 13, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 120 },
};

export default pico;
