import type { KitSpec } from ".";

// A tapered wooden salt lantern: ten flat slats leaning in from a turned base drum on a black foot to a narrower top
// ring, set in slots in both, a knob on top, a pile of Himalayan rock salt inside, a brown leather strap fixed to the
// knob with a copper ball screw. Base Ø120 (catalogue); heights from the catalogue photo's proportions at that width
// (body and knob 28.4, the catalogue's H 290), the strap's top 43.5.
const verda: KitSpec = {
  lantern: {
    w: 12,
    h: 24.7,
    bevel: 0.08,
    base: 4.1,
    sides: { style: "bars", count: 10, bar: 1.5, depth: 0.9, rTop: 4.12, angle: 12 },
    turned: [
      // the black foot
      { profile: [[0, 0], [5.0, 0, 1], [5.25, 0.12], [5.35, 0.4, 1], [5.4, 1.4, 1], [0, 1.4]], finish: "siyah", rough: 0.7 },
      // the base drum
      { profile: [[0, 1.4], [5.97, 1.4, 1], [5.97, 4.75, 1], [5.95, 4.86], [5.87, 4.9, 1], [0, 4.9]] },
      // the top ring the slats are set in
      { profile: [[0, 23.6], [4.04, 23.6, 1], [4.1, 23.64], [4.12, 23.72, 1], [4.12, 24.88, 1], [4.09, 24.98], [4.0, 25.0, 1], [0, 25.0]] },
      // the knob
      { profile: [[0, 24.98], [1.6, 24.98, 1], [1.6, 28.2, 1], [1.56, 28.34], [1.45, 28.4, 1], [0, 28.4]] },
    ],
    wood: { pith: [0, 0, -9], dir: [0, 1, 0], ring: 0.22, contrast: 0.6, pores: 0.7, figure: { wood: "beech", flecks: 0.6 } },
    floor: { y: 4.9, t: 0 },
    salt: { size: 4.2, w: 9.8, wTop: 7.0, h: 13.8, seed: 5, glow: { strength: 3, fade: 8 } },
  },
  strap: {
    w: 2.6,
    t: 0.4,
    color: "#6e3519",
    loop: { angle: 65, x: 1.8, y: 27.4, top: 43.5, width: 9.8, crown: 5 },
    rivets: { r: 0.75, h: 1.0, finish: "bronz" },
  },
  // the pale orange-tan beech of the photos (as Sena)
  woodTone: { ahsap: { early: "#fbac56", late: "#dc8a3c", rough: 0.55, clearcoat: 0.1, contrast: 0.5 } },
  details: [{ type: "hole", y: 3.4, x: -4.7, side: "front", r: 0.5 }],
  light: { kelvin: 2700, lumen: 200, y: 9.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 60 },
};

export default verda;
