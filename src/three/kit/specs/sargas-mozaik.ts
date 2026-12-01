import type { KitSpec } from ".";

// The large (Büyük) size of the three, as the datasheet's photo shows it: height 335 mm from the datasheet,
// proportions from the studio photos, which give a Ø152 globe and a Ø112 base (the datasheet's drawing says Ø130 and
// Ø100). Ottoman-style turned brass: a fluted bell foot, a knob on the neck, a cup under the globe, a pierced dome cap
// over it and a pierced filigree finial, a flat openwork plate on a turned spigot. The globe is mosaic glass (tiles,
// mirror squares, grout: kit `mosaic`, after the Büyük photos; night colours inferred, no night photo); its stem runs up through the
// globe to the cap. Stamped detail: sunk flutes on the skirt and the dome, petal ridges on the cap's dome, a rope band
// on the base and rows of short bars on the cup rim and the cap skirt; the diamond piercings are small dark holes.
// the globe's ground: hand-cut near-black glass with navy and violet lights, a few petrol, teal and violet pieces; lit
// from inside the dark glass lets through a deep blue-violet
const DARK = { color: "#14131c", glow: "#141038" };
const SHARDS = [...Array(12).fill(DARK), { color: "#1b1830", glow: "#201450" }, { color: "#1b1830", glow: "#201450" }, { color: "#101018", glow: "#0c0a24" }, { color: "#183a5c", glow: "#1a5aa0" }, { color: "#1f505c", glow: "#208090" }, { color: "#382452", glow: "#6a3aa0" }];
// the medallions' frit beads and their centres, glowing in their own colours
const FRIT = [
  { color: "#7c6128", glow: "#e0a040" }, { color: "#4b5620", glow: "#9ab040" }, { color: "#61291d", glow: "#d05030" },
  { color: "#3f2b56", glow: "#9060c0" }, { color: "#283f6c", glow: "#5080e0" }, { color: "#1c1a24", glow: "#302848" },
];
const CENTRE = { color: "#5e3e48", glow: "#a06070" };

const sargasMozaik: KitSpec = {
  body: {
    profile: [
      // rolled bottom lip, the beaded band, then the convex fluted skirt
      [0, 0.06], [5.5, 0.06, 1], [5.58, 0.1], [5.6, 0.2], [5.6, 0.42], [5.55, 0.55], [5.45, 0.62, 1],
      [5.4, 0.66, 1], [5.4, 1.32, 1],
      [5.36, 1.35, 1], [5.33, 1.55], [5.28, 1.8], [5.24, 2.05], [5.17, 2.3], [5.06, 2.55], [4.9, 2.8], [4.7, 3.05],
      [4.47, 3.3], [4.22, 3.55, 1],
      // sloped shoulder, the fluted dome, then the neck
      [4.0, 3.75], [3.72, 4.0], [3.4, 4.2], [3.1, 4.38, 1],
      [2.95, 4.55], [2.86, 4.85], [2.76, 5.1], [2.62, 5.35], [2.47, 5.6], [2.3, 5.85, 1],
      [1.9, 6.02], [1.6, 6.2], [1.4, 6.4], [1.24, 6.6], [1.16, 6.8], [1.13, 7.0, 1],
      // the knob
      [1.22, 7.12], [1.32, 7.3], [1.35, 7.5], [1.3, 7.72], [1.2, 7.88], [1.16, 8.0, 1],
      // the cup, a fillet ring, the beaded rim
      [1.25, 8.15], [1.45, 8.4], [1.7, 8.65], [1.95, 8.9], [2.2, 9.15], [2.4, 9.4], [2.55, 9.65], [2.66, 9.9],
      [2.74, 10.15], [2.82, 10.4], [2.95, 10.5, 1], [3.05, 10.62], [3.1, 10.78, 1],
      [3.18, 10.9, 1], [3.28, 11.0], [3.3, 11.25], [3.3, 11.6], [3.27, 11.8, 1],
      [3.0, 11.85, 1],
      // the stem through the globe (hidden)
      [0.3, 11.85, 1], [0.3, 20.95, 1],
      // the cap: beaded skirt, a ledge ring, the pierced dome, a neck and the collar
      [3.42, 20.95, 1], [3.42, 21.6, 1], [3.3, 21.65, 1], [3.28, 22.0], [3.2, 22.3, 1], [3.05, 22.4, 1],
      [2.95, 22.6], [2.88, 22.85], [2.8, 23.1], [2.7, 23.35], [2.56, 23.6], [2.38, 23.85], [2.15, 24.1], [1.88, 24.3],
      [1.62, 24.48], [1.45, 24.7], [1.3, 24.95], [1.2, 25.2], [1.16, 25.45, 1],
      [1.3, 25.55], [1.4, 25.75], [1.42, 26.0], [1.38, 26.25], [1.28, 26.4], [1.1, 26.5, 1],
      // the finial's spigot, closed under the plate
      [0.62, 26.55, 1], [0.55, 26.75], [0.5, 27.0], [0.45, 27.4], [0.38, 27.75], [0.3, 27.85, 1], [0, 27.9],
    ],
    foot: { r: 5.35, h: 0.06 },
    // sunk flutes with round ends: the skirt's upper half onto the shoulder, the dome up its neck; raised petal ridges
    // on the cap's dome
    ribs: [
      { from: 2.45, to: 3.9, count: 48, depth: -0.16, width: 0.66, tips: [0.35, 0.25] },
      { from: 4.45, to: 6.6, count: 32, depth: -0.16, width: 0.64, tips: [0.3, 0.45] },
      { from: 22.45, to: 24.3, count: 16, depth: 0.025, width: 0.12, tips: 0.3 },
    ],
    // the base's rope band, the cup rim's and the cap skirt's rows of short bars
    beads: [
      { y: 1.1, count: 180, size: [0.17, 0.3], depth: 0.05, tilt: 35 },
      { y: 11.3, count: 90, size: [0.13, 0.34], depth: 0.055 },
      { y: 21.22, count: 80, size: [0.15, 0.42], depth: 0.06 },
    ],
  },
  // the filigree finial, traced from the eskitme photo (left half mirrored): 4.2 cm wide, 3 mm thick, its cast strips rounded
  plate: { d: filigree(), w: 1046, h: 1438, width: 4.2, y: 27.7, thickness: 0.3, bevel: 0.07 },
  // placeholder for the mosaic glass globe: dark, glossy, dimly glowing
  opal: {
    profile: [
      [3.1, 11.6], [3.4, 11.85], [4.2, 12.1], [4.85, 12.35], [5.35, 12.65], [5.85, 13.0], [6.3, 13.4], [6.68, 13.8],
      [6.98, 14.2], [7.22, 14.6], [7.41, 15.0], [7.54, 15.4], [7.61, 15.8], [7.62, 16.2], [7.58, 16.6], [7.48, 17.05],
      [7.38, 17.5], [7.25, 17.9], [7.03, 18.3], [6.75, 18.7], [6.45, 19.1], [6.08, 19.5], [5.62, 19.9], [5.05, 20.3],
      [4.35, 20.65], [3.7, 20.9], [3.2, 21.1],
    ],
    transmission: 0.02,
    rough: 0.12,
    tint: "#1f1c2a",
    mosaic: {
      from: 11.95,
      to: 20.8,
      mirror: "#e8e8ea",
      tilt: 8,
      grout: { color: "#1a1a1c", width: 1.2 },
      bands: [
        { tile: "shard", size: 1.1, colors: SHARDS, mirror: 0.03, to: 15.75 },
        // a row of mirror squares between dark pieces round the widest part, between the medallions
        { tile: "square", size: 0.68, colors: ["mirror", DARK], order: "cycle", to: 16.45 },
        { tile: "shard", size: 1.1, colors: SHARDS, mirror: 0.03 },
      ],
      motifs: [
        // four medallions over the widest part, four smaller ones staggered below: frit bead rings round a
        // purple-bronze centre, a sunburst ring of mirror squares between dark pieces
        { type: "rosette", at: 16.9, count: 4, angle: 45, rings: [{ tile: "bead", size: 0.55, r: 0.35, colors: [CENTRE] }, { tile: "bead", size: 0.18, r: 2.0, colors: FRIT }, { tile: "square", size: [0.55, 0.68], r: 2.7, colors: ["mirror", DARK], order: "cycle" }] },
        { type: "rosette", at: 13.5, count: 4, rings: [{ tile: "bead", size: 0.5, r: 0.3, colors: [CENTRE] }, { tile: "bead", size: 0.18, r: 1.6, colors: FRIT }, { tile: "square", size: [0.55, 0.68], r: 2.3, colors: ["mirror", DARK], order: "cycle" }] },
      ],
    },
  },
  details: [
    // cap: eight piercings round the dome
    ...[5, 50, 95, 140, 185, 230, 275, 320].map((a) => hole(23.55, 2.6, a, 0.2)),
    // cup: four round the cup
    ...[45, 135, 225, 315].map((a) => hole(9.3, 2.33, a, 0.17)),
  ],
  // the eskitme photo is antique brass: brown brass under dark patina, not paint
  // princ-eskitme ("brass aging" in the photo file names) the same, lit as metal at night
  antique: [
    { finish: "eskitme", hex: "#8f7a4e", rough: 0.36, metal: 0.85, patina: 1 },
    { finish: "princ-eskitme", hex: "#8f7a4e", rough: 0.36, metal: 0.85, patina: 1 },
  ],
  light: { kelvin: 2700, lumen: 550, y: 16.2, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

// A dark piercing `a` degrees round from the front (towards +x) at height y, where the profile's radius is r
function hole(y: number, r: number, a: number, size: number): NonNullable<KitSpec["details"]>[number] {
  const s = Math.sin((a * Math.PI) / 180);
  const back = Math.cos((a * Math.PI) / 180) < 0;
  return { type: "hole", y, x: (back ? -s : s) * r, side: back ? "back" : "front", r: size };
}

// The finial plate's outline: the strips' centrelines measured on a magnified crop of the eskitme photo, drawn 2.6 mm
// wide, outer loop then the openings
function filigree() {
  return "M521 0L469 9L452 15L426 31L408 48L367 104L350 137L331 193L320 262L251 323L200 354L175 380L163 399L146 435L134 485L128 553L133 625L84 677L48 724L27 764L9 818L0 880L0 1000L7 1046L29 1095L53 1123L70 1135L86 1140L105 1141L161 1130L225 1128L289 1138L313 1147L322 1155L343 1185L414 1267L444 1310L434 1438L612 1438L602 1309L631 1267L703 1184L728 1150L742 1142L764 1136L820 1128L884 1130L932 1140L960 1140L986 1128L1014 1099L1035 1055L1043 1020L1046 987L1045 880L1036 818L1026 784L1005 737L961 677L912 625L917 566L913 500L904 450L882 399L870 380L845 354L798 326L725 262L716 201L695 137L678 104L637 48L619 31L593 15L576 9ZM517 990L534 993L545 1008L542 1025L527 1036L510 1033L499 1018L502 1001ZM404 776L463 843L494 895L511 909L409 1013L522 1128L634 1013L534 909L551 896L583 842L640 776L671 814L681 837L689 876L693 923L687 1100L675 1111L649 1147L583 1223L544 1278L501 1278L458 1218L392 1142L370 1111L358 1100L352 952L356 876L369 823ZM710 700L741 685L781 674L813 669L865 670L913 721L946 765L958 789L973 834L981 894L981 984L977 1021L965 1052L947 1075L876 1064L807 1064L753 1071L757 901L750 847L740 807L730 785L684 726L689 718ZM335 700L347 709L361 726L315 785L297 837L288 908L292 1071L238 1064L183 1063L98 1075L80 1052L68 1020L64 983L64 894L72 834L87 789L99 765L132 721L180 670L232 669L264 674L304 685ZM523 610L565 679L599 725L522 814L501 786L446 724L467 699ZM517 420L534 423L545 438L542 455L527 466L510 463L499 448L502 431ZM201 479L212 446L228 418L243 403L289 376L380 295L384 285L390 228L403 180L423 137L454 94L472 78L486 72L520 66L568 75L581 84L603 109L625 142L642 180L652 213L660 276L669 299L759 378L808 408L827 434L842 470L848 506L851 549L849 603L791 606L718 624L680 642L641 673L619 643L549 528L622 443L522 323L422 443L496 529L426 643L404 673L365 642L327 624L254 606L197 604L194 549Z";
}

export default sargasMozaik;
