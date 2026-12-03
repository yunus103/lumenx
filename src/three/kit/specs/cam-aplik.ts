import type { KitSpec, Pose } from ".";

// Cam Aplik: a wall lamp, a round metal puck on the wall with a domed shoulder and a short collar, a black socket
// holding a clear fluted glass cylinder round a white opal LED module, closed by a metal cap; its axis straight out
// of the wall. Not in the 2027 catalogue and no datasheet: the puck is taken as the Alpha family's Ø100 base (the
// catalogue's "Alt/Base Ø100" for Alpha Aplik; this product's page is a copy of Alpha Aplik's), everything else in
// proportion from the four upright studio photos (gold, nickel, copper, black), fitted to the gold one (a91ac358)
// standing on its wall face. Puck Ø10 × 3.5 on a black rubber ring Ø9.3, collar Ø4.1, glass Ø5.26 × 3.56 with ~88
// round reeds, cap Ø4.8 × 0.92, 9.45 cm out from the wall. The room photos show it gold (Sanity lists no finish).
// Profiles are upright (y out of the wall), all placed by one pose.
const AXIS: Pose = { at: [0, 0, -10], rot: [90, 0, 0] };

const camAplik: KitSpec = {
  mount: "wall",
  finish: "gold",
  parts: [
    // the black rubber ring against the wall
    { kind: "turned", ...AXIS, finish: "siyah", rough: 0.8, profile: [[0, 0], [4.65, 0, 1], [4.65, 0.42, 1], [0, 0.42]] },
    // the puck: a plain wall, a rounded edge, a gently rising face and a concave flare up to the collar
    {
      kind: "turned",
      ...AXIS,
      profile: [
        [0, 0.42], [4.97, 0.42, 1], [5.0, 0.5, 1],
        [5.0, 1.5], [5.0, 2.9], [4.97, 3.12], [4.88, 3.3], [4.74, 3.44], [4.55, 3.52],
        [3.9, 3.72], [3.3, 3.84], [2.85, 3.96], [2.7, 4.1], [2.4, 4.3], [2.18, 4.5], [2.05, 4.65, 1], [0, 4.65],
      ],
    },
    // the black socket: a short neck, a cup under the glass, a black core inside it under the opal module
    {
      kind: "turned",
      ...AXIS,
      finish: "siyah",
      rough: 0.4,
      profile: [[0, 4.65], [1.6, 4.65, 1], [1.55, 4.75], [1.6, 4.88], [1.8, 4.98], [1.9, 5.02, 1], [1.5, 5.02, 1], [1.5, 5.9, 1], [0, 5.9]],
    },
  ],
  head: AXIS,
  // the cap on the glass's end; its LED is hidden over the opal module
  hat: {
    profile: [[0, 8.53], [2.35, 8.53, 1], [2.39, 8.56], [2.4, 8.62, 1], [2.4, 9.38, 1], [2.38, 9.44], [2.33, 9.45, 1], [0, 9.45]],
    led: { y: 8.52, rIn: 0, rOut: 1.2 },
    brush: 0.4,
  },
  // the white LED module inside the glass (lit evenly in the night photo)
  opal: { profile: [[0, 5.9], [1.3, 5.9, 1], [1.3, 8.45, 1], [0, 8.45]], transmission: 0.03 },
  // A small capped fabric sleeve round the light, hidden inside the module: on a wall a shade blocks the exit lights
  // (the opal part casts no shadow, and the full-strength exit lights 8 cm out flooded the wall white; an opal shade
  // open towards the wall drew a hard ring instead), and lets the wall take the soft unshadowed glow a fabric shade
  // gives it: a warm halo round the puck fading out, as in the night photo.
  shade: { y: 6.2, h: 1.6, rBottom: 1.0, rTop: 1.0, thickness: 0.03, tape: 0, cap: true, transmission: 0.01, liner: 0.03, color: "#f6efe2" },
  // the reeded glass, rounding in at its foot onto the socket; ~88 reeds from their 1.8 mm pitch in the photo. The
  // plain band with a wavy edge under the cap (~4 mm) is reeded here too.
  glass: {
    profile: [[1.95, 4.97], [2.2, 5.02], [2.4, 5.1], [2.53, 5.22], [2.6, 5.36], [2.63, 5.52, 1], [2.63, 6.5], [2.63, 8.53]],
    thickness: 0.22,
    flutes: { count: 88, depth: 0.08 },
  },
  light: { kelvin: 2700, lumen: 550, y: 7.0, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default camAplik;
