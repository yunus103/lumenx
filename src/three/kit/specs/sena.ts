import type { KitSpec } from ".";

// A round wooden salt lantern: ten flat slats set in slots round a turned base drum and a top ring, a lid disc and a
// knob on top, a pile of Himalayan rock salt inside, a brown leather strap riveted to the knob. Ø120 (catalogue base
// and head Ø); heights from the catalogue photo's proportions at that width (body and knob 28.4, the catalogue's H 315
// is 2.4 % more than the drawn 28.4 + ... see the report), the strap's top 43.8.
const sena: KitSpec = {
  lantern: {
    w: 12,
    h: 24.2,
    bevel: 0.08,
    base: 3.8,
    sides: { style: "bars", count: 10, bar: 1.5, depth: 1.0, angle: -12.5 },
    turned: [
      // the black rubber foot under the drum
      { profile: [[0, 0], [4.3, 0, 1], [4.48, 0.1], [4.55, 0.3, 1], [4.55, 0.7, 1], [0, 0.7]], finish: "siyah", rough: 0.8 },
      // the base drum, its bottom edge rounded, the top a hair rounded
      { profile: [[0, 0.6], [5.2, 0.6, 1], [5.62, 0.72], [5.88, 1.0], [5.97, 1.5, 1], [5.97, 4.45, 1], [5.95, 4.56], [5.87, 4.6, 1], [0, 4.6]] },
      // the top ring the slats are set in
      { profile: [[0, 23.2], [5.87, 23.2, 1], [5.95, 23.24], [5.97, 23.32, 1], [5.97, 24.85, 1], [5.94, 24.97], [5.84, 25.0, 1], [0, 25.0]] },
      // the lid disc
      { profile: [[0, 24.98], [4.6, 24.98, 1], [4.6, 25.65, 1], [4.57, 25.76], [4.48, 25.8, 1], [0, 25.8]] },
      // the knob
      { profile: [[0, 25.78], [2.2, 25.78, 1], [2.2, 28.15, 1], [2.16, 28.32], [2.04, 28.4, 1], [0, 28.4]] },
    ],
    wood: { pith: [0, 0, -9], dir: [0, 1, 0], ring: 0.22, contrast: 0.6, pores: 0.7, figure: { wood: "beech", flecks: 0.6 } },
    floor: { y: 4.6, t: 0 },
    salt: { size: 4.2, w: 9.7, h: 18.2, seed: 7, glow: { strength: 3, fade: 8 } },
  },
  strap: {
    w: 2.4,
    t: 0.35,
    color: "#7a4325",
    loop: { angle: 20, x: 2.4, y: 27.1, top: 43.8, width: 8.6, crown: 6.5 },
    rivets: { r: 0.5, h: 0.45, finish: "gold" },
  },
  // the pale orange-tan beech of the photos
  woodTone: { ahsap: { early: "#fbac56", late: "#dc8a3c", rough: 0.55, clearcoat: 0.1, contrast: 0.5 } },
  details: [
    { type: "button", y: 2.9, x: -1.45, side: "front", r: 0.3 },
    { type: "hole", y: 2.9, x: 0.5, side: "front", r: 0.62 },
  ],
  light: { kelvin: 2700, lumen: 200, y: 11, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 60 },
};

export default sena;
