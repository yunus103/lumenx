import type { KitSpec, Part } from ".";

// İdil Aplik: a wide pale grey fabric drum, a half drum flat against the wall (the room photo 899947c9 shows its cut
// back edge), over an oval ring of flat dark bronze bar hung from a short stub under the shade's front half.
// Catalogue (k.pdf p.36): "Ø200 × H300", Hebe's figures copied (the shade alone is 1.6 × wider than tall). Scale from
// the drop-in module in the room photo (flange Ø8.6, as Hebe's): shade Ø34.8; from the plain photo 64c86388 at that
// scale: shade 21.25 tall, the ring 12.1 × 23.5 outside, its bar 1.5 across × 1.5 deep, 1 cm under the shade. The bar
// face shows a pale line along its middle: a step between an inner and an outer band. The ring's depth from the wall
// and the shade's inside (the wall bracket, the module's spider) are hidden in every photo: as Berfin's. No finish in
// Sanity: the photo's dark satin bronze is princ-eskitme.

const RING_Z = 6; // the ring's plane, cm out from the wall (a guess: no side photo)
const RING_B = 11.75; // its outer half-height, the bottom at y 0
const RING_A = 6.05; // its outer half-width
const BAR = 1.5;
const DEEP = 1.5;
const SHADE_Y = 24.5;
const SHADE_TOP = 45.75;
const MOD_Z = 7; // the module's axis in the half drum

// an oval band's centreline from the top round, `inset` cm in from the ring's outer edge; ends meet at the top
function oval(inset: number): [number, number, number][] {
  const n = 96;
  const a = RING_A - inset;
  const b = RING_B - inset;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [a * Math.sin(t), RING_B + b * Math.cos(t), RING_Z] as [number, number, number];
  });
}

const idil: KitSpec = {
  mount: "wall",
  wall: { z: 0 },
  finish: "princ-eskitme",
  reflections: 3,
  parts: [
    // the ring as two bands side by side, the inner one standing 0.04 proud: the pale line between them
    { kind: "tube", path: oval(BAR * 0.25), size: [BAR / 2, DEEP], round: 0.08, bend: 0 },
    { kind: "tube", path: oval(BAR * 0.75), size: [BAR / 2, DEEP], round: 0.08, bend: 0, at: [0, 0, 0.04] },
    // the dark stub up into the shade and the bracket inside it (a wall plate, an arm out to the stub), kept high so
    // the photo's view up under the rim shows only the stub
    { kind: "rod", finish: "siyah", r: 0.3, points: [[0, 2 * RING_B - 0.3, RING_Z], [0, SHADE_Y + 6.3, RING_Z]] },
    { kind: "plate", at: [0, SHADE_Y + 7, 0.2], w: 5, h: 6, t: 0.4, round: 0.6 },
    { kind: "tube", path: [[0, SHADE_Y + 6.5, 0.4], [0, SHADE_Y + 6.5, RING_Z + 0.4]], size: [1.2, 0.6], round: 0.05 },
    // the charging module on its spider in the shade's top (white, as the room photo)
    {
      kind: "turned", finish: "beyaz", at: [0, 0, MOD_Z],
      profile: [[0, SHADE_TOP - 2.0], [3.6, SHADE_TOP - 2.0, 1], [3.6, SHADE_TOP - 0.4], [3.45, SHADE_TOP - 0.05], [3.1, SHADE_TOP + 0.05], [0, SHADE_TOP + 0.05]],
    },
    ...([[-15.8, MOD_Z], [15.8, MOD_Z], [0, 17.3]] as const).map(([x, z]): Part => ({
      kind: "rod", finish: "siyah", r: 0.12,
      points: [[Math.sign(x) * 3.4, SHADE_TOP - 1.2, z === MOD_Z ? MOD_Z : MOD_Z + 3.4], [x, SHADE_TOP - 0.4, z]],
    })),
  ],
  shade: {
    y: SHADE_Y, h: SHADE_TOP - SHADE_Y, rBottom: 17.4, rTop: 17.4, thickness: 0.1, tape: 0.4, transmission: 0.02, liner: 0.03,
    color: "#d8d1c6",
    tapeColor: "#8c8780",
  },
  light: { kelvin: 2700, lumen: 550, y: 38, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default idil;
