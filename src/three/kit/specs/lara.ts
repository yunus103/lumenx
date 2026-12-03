import type { KitSpec } from ".";

// A square wooden salt lantern, dark red-brown: four corner posts and two slats a side between rails, standing on a
// wide tray over a plinth block and a round black foot, a wide cap plate and a handle block on top, a pile of
// Himalayan rock salt inside, a narrow leather strap riveted to the block's sides with brass domes. 130 square
// (catalogue base and head Ø); heights from the catalogue photo's proportions at that width (body and block 28.6,
// the catalogue's H 330), the strap's top 42.6.
const lara: KitSpec = {
  lantern: {
    w: 11.0,
    h: 24.9,
    bevel: 0.08,
    base: 4.7,
    sides: { style: "posts", post: 1.4, rail: [1.5, 1.2], slats: { n: 2, w: 1.3, d: 1.0 } },
    boxes: [
      // the plinth block, the tray, the cap plate and the handle block
      { w: 10.4, h: 2.6, y: 0.8 },
      { w: 13, h: 1.3, y: 3.4 },
      { w: 13, h: 1.2, y: 24.9 },
      { w: 4.4, d: 3, h: 2.5, y: 26.1 },
    ],
    // the round black foot
    turned: [{ profile: [[0, 0], [3.8, 0, 1], [3.95, 0.1], [4.0, 0.3, 1], [4.0, 0.82, 1], [0, 0.82]], finish: "siyah", rough: 0.7 }],
    wood: { pith: [0, 0, -8], dir: [0, 1, 0], ring: 0.25, contrast: 0.45, pores: 1.2, figure: { wood: "oak", streaks: 1.2 } },
    floor: { y: 4.75, t: 0.3 },
    salt: { size: 4.2, w: 8.2, h: 18.3, seed: 11, glow: { strength: 3, fade: 8 } },
  },
  strap: {
    w: 1.5,
    t: 0.45,
    color: "#a85a2c",
    loop: { angle: 8, x: 2.42, y: 28.0, top: 42.55, width: 7.7, crown: 5 },
    rivets: { r: 0.55, h: 0.65, finish: "gold" },
  },
  // the photo's brighter orange-red stain
  woodTone: { ahsap: { early: "#e07a26", late: "#8f4212", rough: 0.5, clearcoat: 0.15 } },
  light: { kelvin: 2700, lumen: 200, y: 11, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 60 },
};

export default lara;
