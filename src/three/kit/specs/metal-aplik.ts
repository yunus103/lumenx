import type { KitSpec } from ".";

// Metal Aplik: a round black steel disc standing off the wall on a bent L-bracket, the drop-in charging module on the
// bracket's shelf behind it. The disc is two layers: a white acrylic diffuser at the back and, over it, a laser-cut
// front plate (a 1.05 cm ring round a Paris skyline: Moulin, Sacre-Coeur, Eiffel Tower, Arc de Triomphe, Notre-Dame,
// all solid steel, the sky open onto the lit acrylic). The gallery also shows a saxophonist-and-dog plate (studio photo
// 9897577a, the room photo 4db959c2) on the same hardware; the cover and the catalogue show Paris, modelled here.
// Catalogue (k.pdf p.36): Ø200 × H200. The plate traced on the cover photo (1b04613d) rectified face-on (its outline
// fitted as an ellipse); the buildings squared, the tower made symmetric (the AI-made room photos lean it).
// Bracket from the studio photo (the only real one; the room photos look AI-made and draw it shallower): wall plate
// 10 × 10 with rounded top corners and two screw holes, shelf 8 deep with rounded front corners, level with the
// disc's bottom, 2.5 mm sheet. Acrylic 5 mm, plate 2 mm. The module is Hebe's (white puck, opal dome) at Ø7.6 and
// 7.65 tall, as the studio photo shows it. Sanity lists no finish: siyah (every photo).
// At night the module lights the acrylic from behind; the exit lights stand just behind the acrylic's rim, so the wall
// round the disc takes a halo, as in the room photos. Those lights' power is fixed and they stand 8 cm from the wall,
// which blew the wall out: the LED `color` is the 2700 K white at a third of its strength (it dims the wall wash and
// the glow alike) and the acrylic's transmission is raised to keep its glow.
const metalAplik: KitSpec = {
  mount: "wall",
  finish: "siyah",
  parts: [
    // the L-bracket: the wall plate and the shelf
    { kind: "plate", at: [0, 5, 0.125], w: 10, h: 10, t: 0.25, bevel: 0.03, d: wallPlate(), box: [1000, 1000] },
    { kind: "plate", at: [0, 0.125, 4], rot: [-90, 0, 0], w: 10, h: 8, t: 0.25, bevel: 0.03, d: shelf(), box: [1000, 800] },
    // the charging module on the shelf
    {
      kind: "turned", at: [0, 0, 4.1], finish: "beyaz", rough: 0.35,
      profile: [
        [0, 0.25], [3.8, 0.25, 1], [3.8, 0.69, 1], [3.15, 0.69, 1], [3.15, 2.4], [3.15, 4.71, 1], [2.55, 4.71, 1],
        [2.5, 5.31], [2.3, 6.19], [1.85, 6.96], [1.25, 7.51], [0.6, 7.81], [0, 7.9],
      ],
    },
    // the laser-cut front plate over the acrylic
    { kind: "plate", at: [0, 10, 8.6], w: 20, h: 20, t: 0.2, bevel: 0.03, d: skyline(), box: [2000, 2000] },
  ],
  // the acrylic diffuser, its axis out of the wall
  head: { at: [0, 10, 8], rot: [90, 0, 0] },
  opal: { profile: [[0, 0], [9.9, 0, 1], [10, 0.1], [10, 0.4], [9.9, 0.5, 1], [0, 0.5]], transmission: 0.2, rough: 0.45 },
  light: { kelvin: 2700, lumen: 400, y: -3.9, dimmer: [0.4, 0.7, 1], body: 0.012, bounce: 200, color: "#9f7643" },
};

// The wall plate's outline (rounded top corners, two screw holes) and the shelf's (rounded front corners, the wall
// edge at the top), 0.1 mm units
function wallPlate() {
  return "M93 11L75 20L59 31L44 44L31 59L20 75L11 93L5 111L1 130L0 150L0 1000L1000 1000L1000 150L999 130L995 111L989 93L980 75L969 59L956 44L941 31L925 20L907 11L889 5L870 1L850 0L150 0L130 1L111 5ZM344 454L340 460L334 464L327 467L320 468L313 467L306 464L300 460L296 454L293 447L292 440L293 433L296 426L300 420L306 416L313 413L320 412L327 413L334 416L340 420L344 426L347 433L348 440L347 447ZM707 447L704 454L700 460L694 464L687 467L680 468L673 467L666 464L660 460L656 454L653 447L652 440L653 433L656 426L660 420L666 416L673 413L680 412L687 413L694 416L700 420L704 426L707 433L708 440Z";
}
function shelf() {
  return "M1000 0L0 0L0 700L1 713L3 726L8 738L13 750L21 761L29 771L39 779L50 787L62 792L74 797L87 799L100 800L900 800L913 799L926 797L938 792L950 787L961 779L971 771L979 761L987 750L992 738L997 726L999 713L1000 700Z";
}

export default metalAplik;

// The front plate: the ring and the skyline as solid steel, the sky the one big opening, the tower's arch and window
// and the arc's opening small ones. Built from the shapes measured on the rectified cover photo (0.1 mm units)
function skyline() {
  return "M2000 988L1998 939L1994 890L1987 841L1978 793L1967 745L1953 698L1937 652L1919 606L1899 561L1876 518L1851 475L1825 434L1796 394L1765 356L1733 319L1698 284L1662 251L1625 219L1586 190L1545 162L1504 136L1461 112L1416 91L1371 71L1325 54L1279 40L1231 27L1183 17L1135 9L1086 4L1037 1L988 0L939 2L890 6L841 13L793 22L745 33L698 47L652 63L606 81L561 101L518 124L475 149L434 175L394 204L356 235L319 267L284 302L251 338L219 375L190 414L162 455L136 496L112 539L91 584L71 629L54 675L40 721L27 769L17 817L9 865L4 914L1 963L0 1012L2 1061L6 1110L13 1159L22 1207L33 1255L47 1302L63 1348L81 1394L101 1439L124 1482L149 1525L175 1566L204 1606L235 1644L267 1681L302 1716L338 1749L375 1781L414 1810L455 1838L496 1864L539 1888L584 1909L629 1929L675 1946L721 1960L769 1973L817 1983L865 1991L914 1996L963 1999L1012 2000L1061 1998L1110 1994L1159 1987L1207 1978L1255 1967L1302 1953L1348 1937L1394 1919L1439 1899L1482 1876L1525 1851L1566 1825L1606 1796L1644 1765L1681 1733L1716 1698L1749 1662L1781 1625L1810 1586L1838 1545L1864 1504L1888 1461L1909 1416L1929 1371L1946 1325L1960 1279L1973 1231L1983 1183L1991 1135L1996 1086L1999 1037ZM1895 1000L1893 1066L1890 1099L1884 1142L1792 1142L1792 1197L1747 1197L1747 958L1630 958L1630 1092L1567 1092L1567 972L1413 972L1413 1387L1375 1387L1375 1113L1385 1113L1385 1092L1082 1092L1082 1113L1092 1113L1092 1387L1067 1387L1040 1328L1007 1260L1007 1240L977 1240L963 1167L952 1083L942 1000L928 833L920 683L932 678L932 660L915 655L913 620L907 617L905 587L900 580L895 587L893 617L887 620L885 655L868 660L868 678L880 683L872 833L858 1000L848 1083L837 1167L823 1240L793 1240L793 1260L760 1328L735 1383L720 1350L700 1320L675 1297L642 1277L600 1265L550 1262L500 1270L458 1283L437 1297L437 1387L413 1387L413 1293L398 1293L412 1267L341 1239L401 1143L368 1126L323 1229L233 1172L215 1205L294 1240L270 1267L276 1267L263 1387L230 1387L230 1320L167 1320L167 1208L130 1208L120 1164L112 1110L107 1055L105 1000L106 956L109 912L115 869L122 825L132 783L144 740L157 698L173 657L191 617L211 578L232 540L256 503L281 467L308 432L337 399L367 367L399 337L432 308L467 281L503 256L540 232L578 211L617 191L657 173L698 157L740 144L783 132L825 122L869 115L912 109L956 106L1000 105L1044 106L1088 109L1131 115L1175 122L1217 132L1260 144L1302 157L1343 173L1383 191L1422 211L1460 232L1497 256L1533 281L1568 308L1601 337L1633 367L1663 399L1692 432L1719 467L1744 503L1768 540L1789 578L1809 617L1827 657L1843 698L1856 740L1868 783L1878 825L1885 869L1891 912L1894 956ZM330 1260L331 1258L383 1293L332 1293L330 1267L337 1267ZM830 1333L863 1322L900 1318L937 1322L970 1333L992 1353L996 1387L804 1387L808 1353ZM873 1230L900 1162L927 1230ZM1203 1252L1210 1241L1217 1235L1228 1228L1241 1224L1255 1225L1267 1230L1275 1235L1284 1245L1290 1257L1291 1266L1292 1387L1200 1387L1200 1270L1201 1261Z";
}
