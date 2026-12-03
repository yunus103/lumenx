import type { KitSpec, Part } from ".";

// Köşe: a tall pleated cone shade on a slim pole over a flat round base, the charging module seated in the shade's
// top. Catalogue (k.pdf p.37): base Ø300, H 160 cm. The rest in proportion from the full-length room photo (20384c85)
// at that height: base Ø27.6 × 1.6 (the photo draws it narrower than the catalogue's Ø30), pole Ø2.0 in three
// lengths (joints at 53 and 91.4 cm), a collar under the shade, the shade Ø36 / Ø21.3 × 36.7 of fine gathered white
// pleats (~140 round, from the close-up 4c0ae525) with a white tape on both rims. The pole runs on up inside the shade
// (its shadow shows through the lit fabric); the module (black puck, opal dome down, as the close-up shows it lifted
// off) rests on a white wire ring with three rods to the top rim, as the top-view photo's frame (that photo's base
// differs; only its frame is used). Module Ø~9 from the close-up. Sanity lists no finish: the photos' pale brass is gold.
const RIM = 10.5;
const kose: KitSpec = {
  mount: "floor",
  finish: "gold",
  body: {
    profile: [
      // the base disc on its rubber foot, a small round on its top edge
      [0, 0.2], [13.5, 0.2, 1], [13.7, 0.3], [13.8, 0.5], [13.8, 1.0], [13.78, 1.4], [13.7, 1.55], [13.55, 1.6, 1],
      // a low collar round the pole's foot
      [1.6, 1.6, 1], [1.6, 2.1], [1.5, 2.2, 1], [1.0, 2.2, 1],
      // the pole, a fine joint between each of its three lengths
      [1.0, 8.71], [1.0, 15.03], [1.0, 21.34], [1.0, 27.65], [1.0, 33.96], [1.0, 40.27], [1.0, 46.59], [1.0, 52.9, 1],
      [0.96, 53.0, 1], [1.0, 53.1, 1],
      [1.0, 59.47], [1.0, 65.83], [1.0, 72.2], [1.0, 78.57], [1.0, 84.93], [1.0, 91.3, 1], [0.96, 91.4, 1], [1.0, 91.5, 1],
      [1.0, 97.36], [1.0, 103.22], [1.0, 109.08], [1.0, 114.94], [1.0, 120.8, 1],
      // the collar under the shade, widening up into its bottom rim
      [1.6, 120.8, 1], [1.7, 121.4], [1.85, 122.3], [2.05, 123.2, 1], [1.0, 123.2, 1],
      // on up inside the shade to a small cap under the module
      [1.0, 129.16], [1.0, 134.92], [1.0, 140.68], [1.0, 146.44], [1.0, 152.2, 1], [0.9, 152.4], [0, 152.45],
    ],
    foot: { r: 13.4, h: 0.2 },
  },
  parts: [
    // the module: black puck with a flange at its foot, the opal dome hanging into the shade
    { kind: "turned", finish: "siyah", profile: [[0, 155.2], [4.8, 155.2, 1], [4.8, 155.6, 1], [4.3, 155.6, 1], [4.3, 158.2], [4.2, 158.5], [3.9, 158.6], [0, 158.6]] },
    { kind: "turned", finish: "beyaz", profile: [[0, 153.35], [0.9, 153.42], [1.5, 153.7], [1.9, 154.2], [2.05, 154.8], [2.05, 155.2, 1], [0, 155.2]] },
    // its white wire ring and the three rods out to the top rim
    { kind: "rod", finish: "beyaz", r: 0.12, closed: true, points: [0, 60, 120, 180, 240, 300].map((a): [number, number, number] => [4.7 * Math.sin((a * Math.PI) / 180), 155.1, 4.7 * Math.cos((a * Math.PI) / 180)]) },
    ...[60, 180, 300].map((a): Part => ({
      kind: "rod", finish: "beyaz", r: 0.12,
      points: [[4.7 * Math.sin((a * Math.PI) / 180), 155.1, 4.7 * Math.cos((a * Math.PI) / 180)], [RIM * Math.sin((a * Math.PI) / 180), 159.3, RIM * Math.cos((a * Math.PI) / 180)]],
    })),
  ],
  shade: {
    y: 123.0, h: 36.7, rBottom: 18.0, rTop: 10.65, thickness: 0.1, tape: 0.6, transmission: 0.16, liner: 0.03,
    pleats: { count: 140, depth: 0.45, jitter: 0.6 },
    fabric: "smooth",
    color: "#f4f1ea",
    tapeColor: "#f4f1ea",
    glowLeak: { amount: 0.2, color: "#ffc890" },
  },
  light: { kelvin: 2700, lumen: 550, y: 145.0, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default kose;
