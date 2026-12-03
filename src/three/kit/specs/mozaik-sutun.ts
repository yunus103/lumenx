import type { KitSpec } from ".";

// Height 330 mm from the datasheet, proportions from the studio photos (five finishes, one shot recoloured: the glass
// is the same in all). Head Ø90 as the datasheet and catalogue; the base draws Ø124, near the datasheet's "130mm"
// (the catalogue's base Ø100 is the template value). Turned metal in the selected finish: a base with a ribbed foot
// band and a domed shoulder, a collar holding a straight mosaic glass cylinder (Ø7.6), the cap over it (a plain ring,
// a band of short ribs, an onion dome), a turned spire and a pierced filigree finial plate. The mosaic (kit
// `mosaic`): a harlequin band of dark smoky and amber rhombi with pale yellow-green rows at its edges and middle,
// between bands of seed beads on a pale ground. No night photo: the glow colours are inferred. The touch key and
// charge port are not in any photo.
// colours set greener than the photo's pixels: the warm room shifts them towards yellow
const DARK = { color: "#22362a", glow: "#2c4216" };
const AMBER = { color: "#7a5418", glow: "#ff9a30" };
const PALE = { color: "#9ab87a", glow: "#c8ec8c" };
const BEADS = [
  { color: "#25392a", glow: "#2e4a18" }, { color: "#25392a", glow: "#2e4a18" }, { color: "#1a2a1e", glow: "#1e3010" },
  { color: "#1a2a1e", glow: "#1e3010" }, { color: "#4e6c3a", glow: "#88b83c" }, { color: "#4e6c3a", glow: "#88b83c" }, { color: "#34502e", glow: "#507a20" },
  { color: "#b4b434", glow: "#f0f040" }, PALE, { color: "#a8c49a", glow: "#dcf4b0" },
];

const mozaikSutun: KitSpec = {
  body: {
    profile: [
      // a rolled bottom lip, the ribbed foot band, a small bead, then the domed shoulder
      [0, 0.06], [6.05, 0.06, 1], [6.13, 0.09], [6.17, 0.16, 1],
      [6.2, 0.22], [6.2, 0.58], [6.2, 0.95, 1], [6.17, 1.01], [6.12, 1.06, 1],
      [6.1, 1.3], [6.03, 1.55], [5.93, 1.8], [5.8, 2.05], [5.65, 2.3], [5.48, 2.55], [5.3, 2.8], [5.1, 3.05],
      [4.88, 3.3], [4.66, 3.5], [4.48, 3.62, 1],
      // a rounded step ring, then the collar round the glass with a fine groove
      [4.4, 3.65], [4.36, 3.72], [4.36, 3.84, 1], [4.22, 3.87, 1], [4.18, 3.9], [4.17, 3.98], [4.17, 4.08, 1],
      [4.13, 4.11, 1], [4.13, 4.17, 1], [4.17, 4.2, 1], [4.17, 4.28], [4.11, 4.37], [4.0, 4.44, 1], [3.86, 4.46, 1],
      // the stem through the glass (hidden)
      [0.5, 4.46, 1], [0.5, 10.5], [0.5, 16.4, 1],
      // the cap: a plain ring with a rounded top edge
      [4.14, 16.4, 1], [4.17, 16.47], [4.17, 16.95], [4.17, 17.38], [4.13, 17.5], [4.03, 17.57, 1], [3.56, 17.6, 1],
      // the ribbed band, a small recess, the onion dome
      [3.6, 17.7], [3.61, 17.8], [3.62, 17.92], [3.64, 18.05], [3.655, 18.2], [3.66, 18.35], [3.655, 18.5], [3.645, 18.65],
      [3.63, 18.78], [3.62, 18.9], [3.61, 18.98, 1], [3.54, 19.0, 1], [3.54, 19.06, 1],
      [3.7, 19.1], [3.9, 19.2], [4.1, 19.33], [4.27, 19.5], [4.4, 19.7], [4.49, 19.92], [4.54, 20.15], [4.55, 20.4],
      [4.53, 20.65], [4.48, 20.9], [4.38, 21.15], [4.2, 21.4], [3.95, 21.62], [3.65, 21.8], [3.33, 21.95], [3.06, 22.1],
      [2.86, 22.3], [2.74, 22.5], [2.68, 22.7], [2.62, 22.9], [2.55, 23.1], [2.45, 23.3], [2.3, 23.5], [2.1, 23.68],
      [1.86, 23.82, 1],
      // a disc ring, the neck, a bulb, a small bell, the spire and the finial's spigot
      [1.62, 23.86, 1], [1.62, 24.1], [1.58, 24.2, 1], [1.5, 24.32], [1.36, 24.46], [1.25, 24.62], [1.23, 24.8],
      [1.3, 25.0], [1.43, 25.17], [1.53, 25.35], [1.55, 25.55], [1.5, 25.76], [1.4, 25.92, 1], [1.34, 26.0], [1.32, 26.2],
      [1.24, 26.4], [1.1, 26.55], [0.98, 26.72], [0.9, 26.92, 1], [0.73, 26.96, 1], [0.71, 27.2], [0.68, 27.5],
      [0.64, 27.8, 1], [0.54, 27.95], [0.44, 28.08], [0.38, 28.22, 1], [0.38, 28.7], [0.4, 29.1], [0.36, 29.25, 1], [0, 29.25],
    ],
    foot: { r: 6.0, h: 0.06 },
    // short raised bars round the foot band and the cap's band
    ribs: [
      { from: 0.33, to: 0.84, count: 130, depth: 0.04, width: 0.5, tips: 0.12 },
      { from: 17.92, to: 18.74, count: 65, depth: 0.05, width: 0.5, tips: 0.15 },
    ],
  },
  // the filigree finial, traced along its strips on a magnified crop of the fume photo (left half mirrored)
  plate: { d: filigree(), w: 731, h: 896, width: 3.3, y: 29.02, thickness: 0.2, bevel: 0.05 },
  // the glass cylinder, open at both ends, its ends hidden in the collar and the cap ring
  opal: {
    profile: [
      [3.81, 4.4], [3.81, 5.0], [3.81, 5.6], [3.81, 6.2], [3.81, 6.8], [3.81, 7.4], [3.81, 8.0], [3.81, 8.6], [3.81, 9.2],
      [3.81, 9.8], [3.81, 10.4], [3.81, 11.0], [3.81, 11.6], [3.81, 12.2], [3.81, 12.8], [3.81, 13.4], [3.81, 14.0],
      [3.81, 14.6], [3.81, 15.2], [3.81, 15.8], [3.81, 16.45],
    ],
    transmission: 0.015,
    mosaic: {
      from: 4.47,
      to: 16.42,
      tilt: 7,
      mirror: "#6c7e6c",
      grout: { color: "#90ae88", width: 1, glow: 0.15 },
      bands: [
        { tile: "bead", size: 0.36, colors: BEADS, to: 6.2 },
        // 13 rows of rhombi, 13 round (the rows past each edge are the zigzag gaps the beads fill): pale at both edges and in
        // the middle, dark rows between amber ones
        {
          tile: "diamond",
          size: [1.84, 1.117],
          count: 13,
          zigzag: true,
          mirror: 0.04,
          order: "rows",
          to: 14.02,
          colors: [PALE, PALE, DARK, AMBER, DARK, AMBER, DARK, PALE, DARK, AMBER, DARK, AMBER, DARK, PALE],
        },
        { tile: "bead", size: 0.36, colors: BEADS },
      ],
    },
  },
  light: { kelvin: 2700, lumen: 350, y: 10.5, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

// The finial plate's outline: its strips' centrelines measured on the photo, drawn 3.5 px (1.6 mm) wide, the two
// rhombi solid, outer loop then the openings
function filigree() {
  return "M339 1L324 5L314 10L289 29L263 58L246 87L236 110L225 150L221 196L222 236L217 240L179 245L155 256L138 268L124 281L113 295L105 310L98 331L92 369L92 398L97 430L109 453L106 456L91 461L77 469L55 490L30 524L18 547L9 572L0 618L0 661L5 710L11 743L17 763L30 791L37 799L44 802L51 802L96 790L132 786L157 786L188 791L199 795L216 805L240 827L260 856L277 895L359 895L359 892L338 851L311 804L292 778L259 745L244 722L233 701L225 679L221 655L221 622L225 588L232 558L243 531L272 502L280 490L293 478L295 480L295 505L297 516L305 537L315 551L343 576L347 582L347 654L341 661L292 695L290 699L362 766L368 766L440 699L438 695L389 661L383 653L383 583L385 578L415 551L425 537L433 516L435 505L435 480L438 478L450 490L458 502L484 527L492 541L501 569L507 601L509 622L508 664L500 694L486 722L467 750L438 778L419 804L392 851L371 892L371 895L453 895L470 856L486 832L510 808L531 795L550 789L573 786L598 786L628 789L679 802L689 801L698 794L713 763L723 723L730 661L729 610L725 588L716 557L704 531L690 509L675 490L657 472L647 465L626 457L621 453L631 436L634 426L638 398L638 369L632 331L620 300L601 276L587 264L570 253L551 245L513 240L508 236L509 196L504 144L492 105L473 67L455 43L441 29L425 16L406 5L382 0ZM501 487L529 477L545 474L564 475L586 479L598 486L621 493L632 499L649 516L665 537L680 565L685 579L694 625L694 653L688 711L680 747L673 761L618 751L564 750L531 756L504 768L501 767L520 736L536 702L543 676L546 645L544 603L535 555L524 523L515 507L500 491ZM229 487L230 491L211 513L197 548L188 588L184 632L185 662L191 693L198 712L210 736L229 767L226 768L199 756L166 750L112 751L57 761L50 747L42 711L36 653L36 625L45 579L50 565L65 537L81 516L98 499L109 493L127 488L148 478L185 474L201 477ZM363 423L367 423L388 446L395 463L399 484L398 505L393 519L389 525L366 546L355 539L341 525L335 515L331 498L332 476L339 452L347 439ZM332 42L346 37L366 36L389 38L408 49L430 70L443 88L453 107L467 146L473 204L471 239L476 257L486 268L495 273L512 277L541 280L554 286L572 299L587 316L594 331L598 346L602 387L600 410L597 422L583 440L578 441L562 438L538 438L515 443L474 457L469 457L450 438L388 387L379 378L383 368L397 344L427 313L428 309L366 241L364 241L302 309L303 313L336 348L351 378L327 400L280 438L261 457L256 457L215 443L192 438L168 438L149 441L135 426L130 410L128 379L132 346L138 326L143 316L158 299L176 286L189 280L218 277L235 273L244 268L252 260L256 253L259 239L257 220L259 175L263 146L269 126L283 95L293 79L316 54Z";
}

export default mozaikSutun;
