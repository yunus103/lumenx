import type { KitSpec } from ".";

// Height 220 mm from the datasheet, proportions from the level gold photo (solio-2), which agree with the datasheet:
// a Ø118 hat (datasheet Ø120) over a Ø95 base band ("100mm Alt"). The sheet's 130 mm and 30 mm are the premium option's
// wireless charging cassette, not the lamp. Every photo shows a fully turned lamp (the black render from above shows a
// level round hat top): no slanted cut. A black foot, a short base band rolling over a long knee into the straight
// cone, whose rounded top sits just inside the hat rim; above it a seam and a short collar run up to the LED plate. The
// hat is a thin spun shell (photos from below show its gold inner wall and a pale disc recessed ~8 mm inside the rim).
// Brushed: the photos show fine horizontal streaks. Charge port and touch key are underneath, unseen.
const solio: KitSpec = {
  body: {
    profile: [
      // foot edge, then the short base band rolling over a long knee into the straight cone
      [0.0, 0.42, 1], [4.63, 0.42, 1], [4.7, 0.445], [4.73, 0.51], [4.699, 0.903], [4.668, 1.296], [4.637, 1.689],
      [4.606, 2.083], [4.588, 2.282], [4.568, 2.48], [4.545, 2.679], [4.519, 2.877], [4.49, 3.074], [4.458, 3.271],
      [4.423, 3.468], [4.385, 3.664], [4.344, 3.859], [4.24, 4.341], [4.136, 4.822], [4.031, 5.303], [3.927, 5.785],
      [3.823, 6.266], [3.719, 6.747], [3.615, 7.229], [3.51, 7.71], [3.406, 8.191], [3.302, 8.673], [3.198, 9.154],
      [3.094, 9.635], [2.989, 10.117], [2.885, 10.598], [2.781, 11.079], [2.677, 11.561], [2.573, 12.042],
      [2.468, 12.523], [2.364, 13.005], [2.26, 13.486], [2.156, 13.967], [2.052, 14.449], [1.947, 14.93],
      [1.843, 15.411], [1.739, 15.893], [1.635, 16.374], [1.53, 16.855], [1.508, 16.904], [1.466, 16.938],
      [1.413, 16.95, 1], [1.3, 16.95, 1], [1.3, 17.03, 1], [1.36, 17.05], [1.38, 17.11], [1.38, 17.355],
      [1.38, 17.6], [1.38, 17.7, 1], [0.0, 17.7],
    ],
    foot: { r: 4.61, h: 0.42 },
    brush: 0.4,
  },
  hat: {
    profile: [
      // LED plate recessed in the hollow shell, the inner wall down to the thin rim, the outer cone and its rounded top
      [1.38, 17.7], [5.536, 17.7, 1], [5.619, 17.433], [5.702, 17.167], [5.786, 16.9, 1], [5.84, 16.855],
      [5.885, 16.86], [5.889, 16.89], [5.766, 17.315], [5.644, 17.74], [5.522, 18.165], [5.4, 18.59],
      [5.278, 19.015], [5.156, 19.44], [5.033, 19.865], [4.911, 20.291], [4.789, 20.716], [4.667, 21.141],
      [4.545, 21.566], [4.519, 21.639], [4.483, 21.707], [4.44, 21.771], [4.388, 21.829], [4.329, 21.879],
      [4.264, 21.922], [4.195, 21.956], [4.121, 21.98], [4.045, 21.995], [3.968, 22.0], [3.401, 22.0], [2.834, 22.0],
      [2.268, 22.0], [1.701, 22.0], [1.134, 22.0], [0.567, 22.0], [0.0, 22.0],
    ],
    led: { y: 17.69, rIn: 1.41, rOut: 5.516 },
    brush: 0.5,
  },
  light: { kelvin: 2700, lumen: 550, y: 17.69, dimmer: [0.4, 0.7, 1], body: 0.03, bounce: 200 },
};

export default solio;
