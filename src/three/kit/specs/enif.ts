import type { KitSpec } from ".";

// A glazed square-tube frame lantern on a stepped base, the top closed by a recessed lid under a raised plate on four
// spacers, a wire bail pivoting on the plate's sides, a white pillar candle on the floor. The small model ("22x40"):
// 220 square, frame 40.6, 500 with the bail up (datasheet small 500); the large ("22x60", datasheet 750) is not
// modelled. Sizes from the 22x40-7016 photo, the plate and bail heights from the 22x60 front photo.
const enif: KitSpec = {
  // a large lamp: on a console, not on the dining table
  mount: "console",
  lantern: {
    w: 22,
    h: 40.6,
    bevel: 0.08,
    sides: { style: "posts", post: 1.5, rail: 1.5 },
    plinth: { h: 1.4, inset: 0.75 },
    floor: { y: 2.6, t: 0.4 },
    lid: { t: 0.5, recess: 0.3 },
    top: { w: 19.7, t: 1.4, raise: 1.0, spacer: { r: 0.4, inset: 1.5 } },
    glass: true,
    handle: { style: "bail", w: 21.2, h: 7, wire: 0.35 },
    candle: { r: 3.9, h: 22, transmission: 0.012, tint: "#ece7de" },
  },
  light: { kelvin: 2700, lumen: 550, y: 20, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default enif;
