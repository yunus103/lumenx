import type { KitSpec, Part } from ".";

// Vanda: a floor uplighter, a white tube with its top cut off at a slant, open, the light shining up out of it.
// Catalogue (k.pdf p.37): "Base Ø200, H 100mm". Ø20 cm is taken; the height is not 10 cm (nor 100 cm: the photos show
// a tube about twice as tall as wide). From the plain-background photo (a1030173) at Ø20, matched on a render from
// the photo's camera: the cut's centre 32.9 cm above the tube's bottom, the cut plane 33° off level (6.5 cm rise each
// side), its low side turned 45° from the front towards the right; on ~0.8 cm black rubber feet that makes 40.2 cm
// overall. The room photo agrees (about four and a half
// skirting boards tall). Wall ~2.5 mm, as the rim's thin highlight. Sanity lists no finish: white paint, `beyaz`.
// The kit turns profiles and can't cut one at a slant, so the tube is a ring of 144 narrow flat staves (plates), each
// cut along the slanted plane across its width, on a turned bottom (a turned cup under stave-built wedge showed a
// seam where they met).
// The LED module down inside is unseen. The light: an LED "disc" just above the cut, which lights the inside from
// above (the photo's interior is brightest at the back's top) and puts the exit lights at the opening.
// (The floor still takes a pool round the foot, as if the tube cast no shadow from them: a kit question.)

const R = 10;
const T = 0.25;
const FOOT = 0.8;
// the cut: its centre height, slope off level and the azimuth of its low side (degrees from the front towards +x)
const YC = 33.7;
const TILT = 33;
const LOW = 45;
const N = 144;

const tan = Math.tan((TILT * Math.PI) / 180);
const [sl, cl] = [Math.sin((LOW * Math.PI) / 180), Math.cos((LOW * Math.PI) / 180)];
const cutY = (x: number, z: number) => YC - tan * (x * sl + z * cl);
// where the turned foot stops and the staves start: just over its rounded bottom edge
const BASE = FOOT + 0.3;
const MID = R - T / 2;
const W = 2 * R * Math.tan(Math.PI / N);

const staves: Part[] = Array.from({ length: N }, (_, i) => {
  const a = ((i + 0.5) * 2 * Math.PI) / N;
  const [s, c] = [Math.sin(a), Math.cos(a)];
  // the cut's height over the stave's two top corners, on its mid-plane
  const [hl, hr] = [-W / 2, W / 2].map((x) => cutY(MID * s + x * c, MID * c - x * s) - BASE);
  const h = Math.max(hl, hr);
  const [bw, bh] = [W * 100, h * 100];
  const f = (v: number) => v.toFixed(2);
  return {
    kind: "plate",
    at: [MID * s, BASE + h / 2, MID * c],
    rot: [0, (a * 180) / Math.PI, 0],
    w: W,
    h,
    t: T,
    bevel: 0.001,
    d: `M0 ${f(bh)} L${f(bw)} ${f(bh)} L${f(bw)} ${f(bh - hr * 100)} L0 ${f(bh - hl * 100)} Z`,
    box: [bw, bh],
  };
});

const vanda: KitSpec = {
  mount: "floor",
  finish: "beyaz",
  parts: [
    // the bottom with its rounded edge, its top the floor inside
    {
      kind: "turned",
      profile: [[0, FOOT], [R - 0.3, FOOT, 1], [R - 0.12, FOOT + 0.03], [R - 0.03, FOOT + 0.12], [R, BASE, 1], [0, BASE]],
    },
    ...staves,
    // black rubber feet, one at the back and two at the front
    ...[180, 60, 300].map((d): Part => {
      const a = (d * Math.PI) / 180;
      return { kind: "turned", at: [7.5 * Math.sin(a), 0, 7.5 * Math.cos(a)], finish: "siyah", rough: 0.8, profile: [[0, 0], [0.9, 0, 1], [1.0, 0.1], [1.0, FOOT + 0.05], [0, FOOT + 0.05]] };
    }),
  ],
  // a hidden ring in the cup's floor stands for the hat: its `inside` hides the LED disc, which lights the tube's
  // inside from just above the cut
  hat: {
    profile: [[0, 1.6], [3, 1.6, 1], [3, 2.2, 1], [0, 2.2]],
    led: { y: 40.6, rIn: 0, rOut: 8 },
    inside: { from: 2.2, to: 2.2, finish: "beyaz" },
  },
  light: { kelvin: 2700, lumen: 550, y: 40.6, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 60 },
};

export default vanda;
