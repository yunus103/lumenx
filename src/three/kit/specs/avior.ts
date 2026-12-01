import type { KitSpec } from ".";

// Height 190 mm and shade Ø180 from the datasheet ("190mm 180mm", "100mm Alt"); proportions from the gallery's gold
// studio photo, which give the same: a Ø94 base and a Ø170 shade at 190 mm. All nine gallery photos show this lamp
// with a pleated paper shade (krem or kırmızı, the Sanity shade option colours it).
// The 2027 catalogue's Avior (H 180, head Ø80, a tall plain cone) is another design.
// An octagonal drum (front face 0.43 of the width, each side 0.29: an octagon, a flat facing the camera) on a thin
// black rubber foot, a round shoulder flaring into a slim neck that runs up into the shade. Touch key and charge port
// are underneath, unseen.
const avior: KitSpec = {
  body: {
    profile: [
      [0, 0.55], [4.67, 0.55, 1],
      // the drum, its top edge a corner: the round shoulder grows out of the octagon (facets `blend`)
      [4.67, 0.98], [4.67, 1.47], [4.67, 1.96], [4.67, 2.45, 1],
      [4.63, 2.68], [4.53, 2.9], [4.36, 3.1], [4.12, 3.27], [3.83, 3.43], [3.52, 3.6], [3.22, 3.8], [2.94, 4.05],
      [2.68, 4.36], [2.44, 4.72], [2.22, 5.12], [2.02, 5.56], [1.84, 6.03], [1.68, 6.52], [1.54, 7.03], [1.42, 7.56],
      [1.32, 8.1], [1.25, 8.65], [1.2, 9.2], [1.17, 9.75], [1.15, 10.3], [1.14, 10.85], [1.13, 11.4, 1],
      // the lamp holder's cap inside the shade
      [0.95, 11.5], [0, 11.55],
    ],
    foot: { r: 4.6, h: 0.55 },
    // the shoulder starts octagonal on the drum's edge and turns round over 6 mm, as in the photos
    facets: { n: 8, across: "flats", from: 0.5, to: 2.46, angle: 8, blend: 0.6 },
  },
  // 30 crisp paper pleats (a fold every ~5.5 deg round the front of the photo, a ridge every ~11-12 deg at its sides),
  // ridges on the photo's outline, valleys 1.8 cm in at the hem (the hem's teeth as deep as the photo's); both rims
  // bare, the bottom a free zigzag edge: the valleys stop 4 mm short of it (V notches between the ridges' points) and
  // 4 mm under the top rim (the ridges stand up past it)
  shade: {
    y: 10.45, h: 8.55, rBottom: 8.55, rTop: 3.72, thickness: 0.1, tape: 0, transmission: 0.011, liner: 0.03,
    pleats: { count: 30, depth: 1.8, shadow: 0.6, rim: { bottom: 0.4, top: 0.4 } },
    fabric: "smooth",
    color: "#d8d3b3",
    optionColor: true,
  },
  light: { kelvin: 2700, lumen: 550, y: 13.5, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200 },
  reflections: 3,
};

export default avior;
