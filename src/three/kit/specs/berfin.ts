import type { KitSpec, Part } from ".";

// Berfin Aplik: a drum shade over a flat gold strap bent into two pointed loops, the strands crossing over and under
// (a twisted figure-eight) and fixed to the wall inside the shade. Catalogue (k.pdf): Ø300 × H 750 mm; the photo
// gives H ≈ 49 cm at Ø30, so 750 looks like a typo. From the plain-background photo 2eb68d4e at Ø30: shade 15.2 tall,
// strap 1.35 × 0.3, crossings at 34.4 and 16.2, loops 7.7 and 6.4 wide. The real shade is a half drum against the
// wall (the room photo cc16e509): the turned drum cut by the wall's plane on its axis (`wall`). The wall plate and the
// module on its spider in the shade's top are hidden in the photos (as Alpha Aplik's). No finish in Sanity: gold.

// the strap's plane (its centre, cm in front of the wall) and how far the crossings stand apart
const Z0 = 0.4;
const D = 0.2;
const Y1 = 34.38;
const Y2 = 16.21;
const TIP = 0.68;

const berfin: KitSpec = {
  mount: "wall",
  wall: { z: 0 },
  finish: "gold",
  reflections: 3,
  parts: [
    // the wall bracket inside the shade, the strap's ends fixed to it
    { kind: "plate", at: [0, 40.5, 0.2], w: 5, h: 7, t: 0.4, round: 0.6 },
    { kind: "tube", path: strap(), size: [1.35, 0.3], round: 0.14, bend: bends() },
    // the charging module on its spider in the shade's top
    { kind: "turned", at: [0, 0, 6], finish: "siyah", profile: [[0, 47.0], [3.6, 47.0, 1], [3.6, 48.6], [3.45, 48.95], [3.1, 49.05], [0, 49.05]] },
    ...[[0, 14.9], [-14.9, 0.3], [14.9, 0.3]].map(([x, z]): Part => ({
      kind: "rod", finish: "siyah", r: 0.12, points: [[x * 0.24, 47.8, 6 + (z - 6) * 0.24], [x, 48.6, z]],
    })),
  ],
  shade: {
    y: 33.8, h: 15.2, rBottom: 15, rTop: 15, thickness: 0.1, tape: 0.4, transmission: 0.02, liner: 0.03,
    fabric: "smooth",
    color: "#f2ead8",
  },
  light: { kelvin: 2700, lumen: 550, y: 41.4, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
};

export default berfin;

// One strand from its top end down to the tip, [x, y] measured on the photo: it crosses to the left at Y1, round the
// upper loop, back to the right at Y2, round the lower loop to the tip. The other strand is it turned half round.
function strand(): [number, number][] {
  return [
    [1.8, 39], [0, Y1], [-0.904, 32.81], [-1.677, 31.68], [-2.339, 30.56], [-2.9, 29.43], [-3.33, 28.31], [-3.7, 27.18],
    [-3.827, 26.06], [-3.869, 25.49], [-3.855, 24.93], [-3.756, 23.8], [-3.559, 22.68], [-3.222, 21.55], [-2.757, 20.43],
    [-2.195, 19.3], [-1.491, 18.18], [-0.943, 17.39], [0, Y2], [1.109, 14.91], [1.975, 13.67], [2.583, 12.55], [3.024, 11.42],
    [3.312, 10.3], [3.434, 9.17], [3.45, 8.61], [3.419, 8.05], [3.267, 6.92], [2.962, 5.8], [2.507, 4.67], [2.233, 4.11],
    [1.625, 2.98], [0.987, 2.08], [0, TIP],
  ];
}

// how far the strand stands out of the strap's plane: in front at the top crossing, behind at the middle one
function lift(y: number) {
  const keys: [number, number][] = [[TIP, 0], [Y2, -D], [Y1, D], [39, 0]];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [y0, z0] = keys[i];
    const [y1, z1] = keys[i + 1];
    if (y <= y1) return z0 + (z1 - z0) * (0.5 - 0.5 * Math.cos((Math.PI * (y - y0)) / (y1 - y0)));
  }
  return 0;
}

// The strand as a smooth curve (uniform Catmull-Rom, 6 samples a span), clear of the tip by the tip bend's reach
function strandPath(): [number, number, number][] {
  const P = strand();
  const out: [number, number, number][] = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const [p1, p2] = [P[i], P[i + 1]];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      const c = (j: 0 | 1) =>
        0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t);
      const [x, y] = [c(0), c(1)];
      if (Math.hypot(x, y - TIP) > 1.4) out.push([x, y, Z0 + lift(y)]);
    }
  }
  out.push([0, TIP, Z0]);
  return out;
}

// Down one strand and up the other (the first turned half round about the vertical through the tip)
function strap(): [number, number, number][] {
  const a = strandPath();
  const b = a.slice(0, -1).reverse().map(([x, y, z]): [number, number, number] => [-x, y, 2 * Z0 - z]);
  return [...a, ...b];
}

// sharp (smooth enough at this spacing) everywhere but the tip, which is rounded
function bends() {
  const n = strandPath().length;
  return Array.from({ length: 2 * n - 3 }, (_, i) => (i === n - 2 ? 0.7 : 0));
}
