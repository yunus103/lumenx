import type { KitSpec } from ".";

// A cast frame lantern: four rounded-rectangle side loops with bevelled lips round the openings, a flush top with an
// upright loop handle, an alabaster-like opal pillar candle on the floor plate. Modelled as both photos show it: the
// large "22x60" (220 square, frame 62.3, 66.2 with the handle; the 3/4 photo, labelled 22x40 and shown for "Küçük",
// is the same tall lantern seen 28° off a face). The catalogue's 220 × 220 × 450 and the datasheet's 500 are the small
// one, which no photo shows (h 41.1, a shorter candle). Bars, radii, handle and candle from the front photo at W 22.
const azha: KitSpec = {
  // a large lamp: on a console, not on the dining table
  mount: "console",
  lantern: {
    w: 22,
    h: 62.3,
    bevel: 0.12,
    sides: { style: "rings", bar: 2.4, top: 2.0, bottom: 3.4, depth: 1.8, round: 2.1, inner: 4.2, lip: 0.5 },
    plinth: { h: 0.6, inset: 1.0 },
    floor: { y: 3.6, t: 0.6 },
    lid: { t: 1.0 },
    handle: { style: "loop", w: 10, h: 3.8, bar: 1.6, depth: 1.5, round: 1.4 },
    candle: { r: 5.35, h: 29.4, melt: 0.25, transmission: 0.012, tint: "#e6e0d6", alabaster: { scale: 2, strength: 0.15 } },
  },
  // the photos' dark brown satin bronze powder coat, not the kit's polished copper bronz
  antique: { finish: "bronz", hex: "#4d3c30", rough: 0.42, metal: 0.6, patina: 0 },
  light: { kelvin: 2700, lumen: 550, y: 29.5, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default azha;
