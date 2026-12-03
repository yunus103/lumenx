// 3D specs for kit-built lamps (centimetres), one file per lamp in this folder, loaded when its product opens.
// Proportions are measured on the product photos' silhouettes, absolute size comes from the datasheet's height; see
// build.ts for how each part is turned.
// Modelling a new turned lamp = add its file here, register it in ../../models.ts, fill the product's modelKey.
import type { Grain, ShadeSpec, StoneExtras } from "../materials";
import { finish3D, type Finish3D } from "../../finishes";

// r, y; a third value marks a hard edge, where the smooth curve stops and a new one starts
export type ProfilePoint = [r: number, y: number, corner?: 1];

// Opt-in: N flat sides instead of round, over the profile's runs between `from` and `to` (heights in cm; the whole
// part when left out). Each side is flat across and follows the profile up, rolls included, with a sharp edge between
// sides. The profile's r is the half-width across the corners or across the flats. A flat step next to the range (a
// top face, the bottom) morphs from the polygon to a circle across its width, so round parts meet it without a gap:
// end the range on such a step, or on the axis. `angle` turns the polygon (degrees; 0 puts a flat facing the front).
// The foot and the LED disc stay round: keep them inside the flats. Details on the faceted part sit on the circle.
// `blend` (cm): instead, the polygon fades into the circle over that much height beyond `from` and `to` (smoothly,
// on any run, flat steps included), so a round shoulder grows out of a faceted drum's top edge with no ledge (Avior,
// Alderamin): start the round run on the drum's top corner. `round` (opt-in): the vertical edges rounded, the radius
// this share of the profile's r at each height (so it shrinks up a taper with the faces; the flats keep their width).
export interface Facets {
  n: number;
  across: "corners" | "flats";
  from?: number;
  to?: number;
  angle?: number;
  blend?: number;
  round?: number;
}

// Opt-in: a smooth white opal band (milky acrylic) under the hat, from `y` up `h` at radius `r`, closed underneath
// up to the LED disc. Glossy white by day; at night it glows from the LED like a shade (`transmission` as there).
export interface OpalBand {
  y: number;
  h: number;
  r: number;
  transmission: number;
}

// Opt-in: an opal part turned from its own profile (r, y in cm, corners as anywhere) instead of the band: a stepped
// bowl hanging under the hat (Nade). It glows from the light (`light.y`) like a shade, outside and, through any
// opening, inside; it casts no shadow, so the light still reaches the table through it. The same at the spec's top
// level (`opal`) is a lamp's only light-giving part, with no hat or shade: a candle in a glass tube (Furud).
export interface OpalShell {
  profile: ProfilePoint[];
  transmission: number;
  // Opt-in: satin instead of glossy (this roughness, no clearcoat) and a colour instead of white (Minkar's grey dome)
  rough?: number;
  tint?: string;
  // Opt-in: alabaster clouding as ShadeSpec alabaster (Carina), here on the shell: top-level `opal` or `hat.opal`
  alabaster?: { scale: number; strength: number; tint?: string };
  // Opt-in: veins in the shell (a veined marble or alabaster dome: Flora), see Veins; `glow` tints them at night
  veins?: Veins;
  // Opt-in: moulded bumps or flutes on the shell (Hazer), see Relief
  relief?: Relief;
  // Opt-in: glazed porcelain without the relief: glossy (roughness 0.15 unless `rough`), reflecting the lit scene
  glaze?: boolean;
  // Opt-in: hand-set glass mosaic on the shell's outside (Segen, Iris, Sargas), see Mosaic
  mosaic?: Mosaic;
}

// Opt-in, on a profile opal shell (OpalShell, ShadeSpec `profile` with `opal`): coloured glass tiles, beads and mirror
// pieces set in grout on the shell's outside, drawn from a texture built at load. Between heights `from` and `to`
// (cm; the whole profile when left out) the shell is covered by `bands`, bottom to top along the surface, each up to
// its `to` height (the last to the mosaic's `to`); `motifs` (rosettes, stars) are laid over them, the band tiles cut
// round them. `grout`: its colour, the joint `width` (mm) and its night glow (0-1 of a white tile's, 0 when left out).
// Each tile is tilted at random by up to `tilt` degrees (6), so by day each catches the room's light at its own angle
// and sparkles; `jitter` (0-1, 0.15) varies each tile's colour and thickness. At night each glass tile glows in its
// own colour (its `glow` if given, else its day colour) times `glow` (1); grout and mirror tiles stay dark. The colour
// "mirror" is a mirror tile (tinted `mirror`, #d6d6d6). The inside stays plain opal; far copies skip the sparkle.
export type MosaicColor = string | { color: string; glow?: string };

// A field of tiles: `tile` shape, `size` (cm, joint included) round and along the surface (one number: both),
// `colors` picked per tile at random (repeat one to weight it), round the row (`order: "cycle"`) or one per row
// (`"rows"`); `mirror` (0-1) of the tiles turned to mirror at random. Rows of squares, triangles (alternating up and
// down) or beads (round domed cabochons, staggered rows) take as many tiles round as fit each row, so they keep their
// size up a dome; with `count` every row has that many and the tiles taper with the radius (a sunburst). "diamond":
// a harlequin lattice of rhombi `size` wide and tall, rows overlapping by half, `count` round (from the size at the
// band's middle when left out); its band edges cut the outer rows in half (triangles) unless `zigzag`, which leaves
// the gaps to the neighbouring band. "shard": irregular polygons about `size` across (crackle glass, Sargas).
export interface MosaicTiles {
  tile: "square" | "triangle" | "diamond" | "bead" | "shard";
  size: number | [across: number, along: number];
  colors: MosaicColor[];
  order?: "random" | "cycle" | "rows";
  mirror?: number;
  count?: number;
  zigzag?: boolean;
}

// A rosette: `count` medallions round the axis, centred at height `at` (cm), the first `angle` degrees from the front
// towards +x; concentric `rings` out from the centre, each up to radius `r` (cm, along the surface), tiles laid in
// circles (`order: "rows"` = one colour per circle). A star: `points` rhombic petals radiating from the centre,
// `r` long and `width` wide, coloured in turn from `colors` ("none" leaves that petal out), turned by `turn` degrees
// (0: the first points up), starting `from` cm out from the centre (0); stack stars for fans and chevrons.
export type MosaicMotif =
  | { type: "rosette"; at: number; count: number; angle?: number; rings: (MosaicTiles & { r: number })[] }
  | { type: "star"; at: number; count: number; angle?: number; points: number; r: number; width: number; colors: MosaicColor[]; turn?: number; from?: number };

export interface Mosaic {
  from?: number;
  to?: number;
  grout: { color: string; width: number; glow?: number };
  bands: (MosaicTiles & { to?: number })[];
  motifs?: MosaicMotif[];
  mirror?: string;
  tilt?: number;
  jitter?: number;
  glow?: number;
}

// Opt-in: a moulded relief on a profile opal shell (OpalShell, ShadeSpec `profile` with `opal`), built into the mesh:
// the profile is the crests' outline, the hollows `depth` cm further in along the normal, so the silhouette scallops.
// It runs along the surface between heights `from` and `to` (cm), easing in and out over `fade` cm along the surface
// inside them (0, a hard edge, when left out; `[bottom, top]` for each end). `count` repeats round the axis, the first crest `angle` degrees from
// the front towards +x.
// "bumps": a lattice of round domes, `rows` of them between `from` and `to`, alternate rows offset half a repeat
// (`stagger: false` stacks them), each `size` of a repeat round and of a row along (0.9; `[across, along]` for
// each; 1 touches, more overlaps into creases), so they widen with the radius. "flutes": vertical flutes, broad
// round crests between narrower soft hollows.
// At night the hollows glow brighter, the wall thinner there: by up to `night` (0.4 when left out) more.
export interface Relief {
  pattern: "bumps" | "flutes";
  from: number;
  to: number;
  count: number;
  depth: number;
  rows?: number;
  stagger?: boolean;
  size?: number | [across: number, along: number];
  fade?: number | [bottom: number, top: number];
  angle?: number;
  night?: number;
}

// Opt-in: the profile's runs between two of its corners (`from`, `to`: heights in cm, like `knurl`) keep one finish
// whatever the buyer picks (`finish`: a slug from finishes.ts, lit as metal or paint by its own metalness), e.g. a
// chrome ball finial on a painted or brass lamp. `rough` overrides the finish's roughness on that zone (a glossy
// white dome: `beyaz` is satin, 0.5). `brush` (0-1) brushes it as `body.brush` does, on a brushed metal finish only
// (Sümbül's satin nickel hat). Far copies draw it too, without the brushing.
// `finish: "body"` with `byFinish` (opt-in): the zone follows the selected finish except for the finishes listed,
// which give it their own slug (Caph's call button: nickel on the black lamp, `{ siyah: "satine-nikel" }`).
export interface FixedFinish {
  from: number;
  to: number;
  finish: string;
  rough?: number;
  brush?: number;
  byFinish?: Record<string, string>;
}

// Opt-in: clear glass turned from its own profile: the outer surface (r, y in cm, corners as anywhere, bottom-up),
// the wall `thickness` cm thick inward from it. An open end (r above 0) is a rounded rim; an end on the axis closes
// it. Thin glass, no refraction: what is inside or behind it shows through, its faces reflect the room and darken
// towards the silhouette, and at night it catches the lamp's light along its walls and rims. Casts no shadow.
export interface GlassPart {
  profile: ProfilePoint[];
  thickness: number;
  // Opt-in: frosted milky glass or plastic, each face this opaque (0-1) (Wolf's call button)
  frost?: number;
  // Opt-in, one of the two: ribbed glass drawn as lenses, each rib refracting what is behind it (the room, inverted
  // and squeezed; the gaps and the parts behind straight through), at night lit along its edges and core.
  // `rods`: `count` separate solid round rods of radius `r` cm, their outer edges on the profile's straight line from
  // its first to its last point (`thickness` unused), the ends flat (Regulus Cam). `glow` scales the night light they
  // carry from the LED above, `ends` the bright points where it leaves the rods' ends (both 1 when left out).
  rods?: { count: number; r: number; glow?: number; ends?: number };
  // `flutes`: the tube's outer face cut into `count` vertical ribs, ridges on the profile and valleys `depth` cm
  // inside (less than `thickness`, the wall at the ridges); `shape` "round" convex reeds (default), "pleat" sharp
  // V folds. Its ends are cut flat.
  flutes?: { count: number; depth: number; shape?: "round" | "pleat"; glow?: number };
}

// Opt-in, per spec: the body and hat drawn as antique brass whenever the buyer picks `finish` (a slug from finishes.ts,
// e.g. "eskitme", calibrated as paint for the lamps whose photos show paint). Then `hex` is the brass under the
// patina, `rough` its roughness, `metal` its metalness for the reflections, and `patina` (0-1) how much of it the dark
// streaks cover; the parts' `brush` lines apply too. At night it stays lit as the finish is (as paint when the
// finish's metalness is 0.5 or below), so the LED doesn't make it shine gold.
export interface Antique {
  finish: string;
  hex: string;
  rough: number;
  metal: number;
  patina: number;
}

// Opt-in, per spec: the body and hat (and a body-finish top button) drawn as a marble print, thin wandering strands
// crossing every way (hydro-dipped: Konra, Oxford), whenever the buyer picks `finish` (a slug from finishes.ts; the
// print's ground is that finish, so other finishes stay plain). `vein` is the strands' colour, `scale` the pattern's
// size in cm (6: neighbouring strands a few mm apart, bending every few cm), `width` the strands' width (mm; from about
// half to twice that), `rough` the print's roughness (the finish's when left out). Solid in object space, so it wraps
// round the turning without a seam or stretching; strands finer than a pixel fade to their mean tone.
export interface Marble {
  finish: string;
  vein: string;
  scale: number;
  width: number;
  rough?: number;
  // Opt-in: the crackle network instead of the strands, and drips of the vein colour (see Veins)
  style?: "strands" | "crackle";
  specks?: number;
}

// Veins drawn on a stone zone (StoneFinish) or an opal shell (OpalShell): `color`, `scale` (cm) and `width` (mm) as
// Marble's. `style` "strands" (default): Marble's thin wandering strands. "crackle": a crazed print, polygonal cells
// about `scale` cm across outlined by dark cracks `width` mm wide (half to 1.5 times that along each), finer cracks
// branching off in places (Amore: scale 2, width 1). `glow` (opal shells): the colour the shell's glow takes through a
// vein (relative, 1 = unchanged): pale veins by day turn warm at night (Flora's orange veins). `specks` (0-1): dots
// 0.6-1.6 mm across in the veins' colour scattered over the surface (Flora 0.6).
export interface Veins {
  color: string;
  scale: number;
  width: number;
  style?: "strands" | "crackle";
  glow?: string;
  specks?: number;
}

// Opt-in: a stone zone, as a FixedFinish but drawn in its own colour whatever the finish, never metal: the profile's
// runs between `from` and `to` (heights in cm, corners). `color` is the ground (as lit by day), `rough` its roughness
// (0.9, matte, when left out), `speckle` (0-1) a granular speckle of lighter and darker grains well under 1 mm (1 a
// travertine), `pores` (0-1) how many dark pinholes 0.3-1 mm across are scattered over it (0.5 a travertine),
// `veins` a vein print over it (see Veins). `glow`: a translucent body lit from inside (resin, onyx): at night it
// glows in its own colour, veins dark over it, brightest at the light's height and fading downwards over `fade` cm;
// `strength` sets how bright (Amore 5, fade 5); `up` (opt-in) also fades it upwards over that many cm, for a body lit
// from a source low inside it (a salt lamp: brightest at the base). Far copies draw the stone plain, without the glow.
// Opt-in `pits`: travertine's larger pits, `size` mm long, `aspect` times as long as wide (1 when left out), stretched
// along `dir` (object space, [0, 1, 0] vertical when left out), `amount` (0-1, 0.5) how many, `dark` (0-1, 1) how
// dark inside; on top of the pinhole `pores`. `blotches`: broad soft darker clouds `scale` cm across, `strength` (0-1)
// how much darker at their core (0.15 is subtle), `stretch` times as tall as wide (1 when left out; travertine's
// vertical bedding streaks: Azalya 4).
export interface StoneFinish {
  from: number;
  to: number;
  stone: {
    color: string;
    rough?: number;
    speckle?: number;
    pores?: number;
    pits?: StoneExtras["pits"];
    blotches?: StoneExtras["blotches"];
    veins?: Veins;
    glow?: { strength: number; fade: number; up?: number };
    print?: Print;
    decal?: Decal;
  };
}

// Opt-in, on a stone zone or an opal shade (ShadeSpec decal): figurative painted decoration, flat-colour artwork
// (DecalArt) drawn on a canvas at build and laid on the glaze round the axis: `count` repeats, the first centred
// `angle` degrees round from the front (towards +x), each `width` cm wide along the surface (arc length at that
// height's radius; with `flat`, straight across a flat face, one centred on each of `count` faces: match the facets'
// n and angle), its bottom and top edges at heights `from` and `to` (cm). Opaque by day; at night each layer lets
// through its `glow` colour of the light. Far copies draw the part plain.
export interface Decal {
  art: DecalArt;
  count: number;
  angle?: number;
  width: number;
  from: number;
  to: number;
  flat?: boolean;
}

// Decal artwork in its own units, `w` × `h` (y down, as SVG), the layers drawn in order. Each is an SVG path `d`,
// filled (even-odd) in `fill` and/or stroked `line` units wide in `stroke` (round caps and joins); `edge` draws an
// outline `width` units wide inside the fill's edge. `glow` (hex, black when left out): the share of the light the
// paint lets through at night against the bare glaze, per channel (thin cobalt reads lavender-grey, outlines dark).
export interface DecalLayer {
  d: string;
  fill?: string;
  stroke?: string;
  line?: number;
  glow?: string;
  edge?: { color: string; width: number; glow?: string };
}
export interface DecalArt {
  w: number;
  h: number;
  layers: DecalLayer[];
}

// Opt-in, on a stone zone: a painted print on the glaze, sharp-edged, in `color` over the stone's own (the ground),
// between heights `from` and `to` (cm, cut square there), `count` repeats round the axis following the taper, the
// first centred `angle` degrees round from the front (towards +x). "harlequin": diamonds tip to tip, `rows` of them
// stacked tip to tip between `from` and `to` (the ground fills the diamonds between: Lilia). "stripes": vertical
// stripes `share` (0-1) of each repeat wide (Dalia). Far copies draw the stone plain.
export type Print = { color: string; count: number; from: number; to: number; angle?: number } & (
  | { pattern: "harlequin"; rows: number }
  | { pattern: "stripes"; share: number }
);

// Opt-in, per spec: a wood finish drawn in this lamp's photo stain instead of the calibrated one (Defne's), whenever
// the buyer picks it: `early`/`late` the spring and latewood colours, `rough`/`clearcoat`/`coatRough` the gloss (a
// lacquer: higher clearcoat, lower coatRough; 0.38 when left out), `contrast` scales the grain's ring contrast (1 when left out).
export interface WoodTone {
  early: string;
  late: string;
  rough: number;
  clearcoat: number;
  coatRough?: number;
  contrast?: number;
}

// Opt-in: embossed vertical ribs on a metal body (repoussé flutes, a dome's petal ridges) between heights `from` and
// `to` (cm, any heights; the runs they cross are built dense): `count` ribs round the axis, the first `angle` degrees
// from the front towards +x, each `width` (0-1, 0.6) of a repeat wide and standing `depth` cm proud of the profile
// (the profile is the ground between them), round across; a negative `depth` sinks them as flutes (the profile the
// ridges between). Each end narrows and lowers into a round tip over `tips` cm
// (`[bottom, top]`; 0.3), so a rib never ends open. In the body's finish.
export interface Ribs {
  from: number;
  to: number;
  count: number;
  depth: number;
  width?: number;
  tips?: number | [bottom: number, top: number];
  angle?: number;
}

// Opt-in: a row of small metal beads round the axis (a beaded band, a rope twist): `count` beads centred at height `y`
// on the profile's surface (or at radius `r` cm), each `size` cm (or `[across, tall]`), standing `depth` cm proud
// (half the smaller size when left out), tilted `tilt` degrees from vertical. In the body's finish.
export interface BeadRing {
  y: number;
  count: number;
  size: number | [across: number, tall: number];
  r?: number;
  depth?: number;
  tilt?: number;
}

// Opt-in: a flat plate standing on the axis (a pierced filigree finial: Sargas), cut from the outline `d`, an SVG
// path of absolute M/L/Z loops in a `w` × `h` box (y down); a loop inside an odd number of others is a hole. Scaled to
// `width` cm wide, its bottom edge at height `y` cm, `thickness` cm thick, its edges bevelled `bevel` cm (thickness /
// 6), facing the front turned `angle` degrees about the axis; in the body's finish unless `finish` (a slug).
export interface Plate {
  d: string;
  w: number;
  h: number;
  width: number;
  y: number;
  thickness: number;
  bevel?: number;
  angle?: number;
  finish?: string;
}

export interface Detail {
  type: "button" | "usbc" | "hole";
  y: number;
  x: number;
  side: "front" | "back";
  r: number;
  // Opt-in, buttons: the button's finish (a slug from finishes.ts; brass when left out), and a flat centre inset in
  // another finish, `r` in cm (a chrome ring round a white key: `ring: "krom", centre: { finish: "beyaz", r: 0.6 }`)
  ring?: string;
  centre?: { finish: string; r: number };
}

// A metal hat over a downward LED disc, instead of a fabric shade.
export interface HatSpec {
  profile: ProfilePoint[];
  led: {
    y: number;
    rIn: number;
    rOut: number;
    // Opt-in, where the photos show it: the body takes the disc's light as an area source, so a stem right under it
    // glows and fades down. `metal` is the share a metal finish scatters diffusely (0 polished, more for a sandy
    // metallic powder coat); paint scatters it by its own colour. A wood body ignores it unless `wood` is set: the
    // wash's strength on the wood (1 = as on paint at the body's light, more to brighten it).
    wash?: { metal: number; wood?: number };
  };
  // Opt-in, wood lamps: the hat turned from its own blank, with its own grain field instead of the body's (same
  // finish). A side-grain blank: `dir` horizontal and the pith far outside the hat, e.g. pith [0, 18, -40], dir [1, 0, 0.1].
  grain?: Grain;
  facets?: Facets;
  opal?: OpalBand | OpalShell;
  fixed?: (FixedFinish | StoneFinish)[];
  // Opt-in: the hat's painted inside, lit by an LED hidden in a housing under it (Bella): a FixedFinish zone (its
  // runs between `from` and `to`) that takes the LED's light at night as lit paint, never brighter than about white,
  // and replaces the LED disc, which is then not drawn. Far copies keep the disc.
  inside?: FixedFinish;
  brush?: number;
}

export interface BodySpec {
  // turned wood draws its own grain; without one the body takes the selected finish as metal or paint
  grain?: Grain;
  profile: ProfilePoint[];
  // Opt-in `rBottom`: the wall's radius at the floor (a taper; r * 0.97 when left out); `round`: the bottom edge
  // rounded over with this radius (cm), tangent to the floor and the wall. Opt-in `balls`: `n` metal balls `r` cm on
  // the floor instead of the rubber foot (the base's underside at `h`, so r >= h / 2), the first at the back, centres
  // `inset` cm in from the base's edge, in the body's finish or a fixed `finish` slug (Levan)
  foot: { r: number; h: number; rBottom?: number; round?: number; balls?: { n: number; r: number; inset: number; finish?: string } };
  // Opt-in: a diamond-knurled grip, drawn as a normal map on the profile's runs between two of its corners (`from`,
  // `to`: heights in cm, each a corner point). `pitch` is the distance between neighbouring grooves of one helix,
  // across them (cm); `angle` the helices' angle to the axis (degrees, ±). `cross`: how deep the second helix's
  // grooves are, relative to the first's (default 1, a full diamond). Same finish as the body.
  knurl?: { from: number; to: number; pitch: number; angle: number; cross?: number };
  ribs?: Ribs[];
  beads?: BeadRing[];
  facets?: Facets;
  fixed?: (FixedFinish | StoneFinish)[];
  // Opt-in: fine brushing lines round the axis (0-1, how strongly they break up the reflections; 0.5 is Torino's
  // satin brushed brass), on brushed metal finishes only (metalness above 0.5 and roughness 0.2 or more: not krom,
  // not paint) and with `antique`. A side view shows fine horizontal streaks, a flat top concentric ones. Not on
  // `fixed` zones or the knurl. The same on the hat (`hat.brush`).
  brush?: number;
  // Opt-in (0-1, with `brush`): spun flat tops facing up (lids, plates) show the radial highlight of spun metal,
  // their reflections smeared across the turning lines; on the whole lamp's selected-finish metal (Kuma).
  spin?: number;
}

// A frame lantern (Azha, Enif) instead of a turned body: a square frame round an opal candle standing on its floor,
// a handle on top, all metal in the selected finish. cm; the frame square to the axes, its sides facing front, back
// and the sides. Every edge is rounded by `bevel` (0.1 when left out).
// `w`: the frame's outer width; `h`: floor to the top of its sides (raised `top` plate and handle excluded).
// `sides`: `"posts"` (Enif): square-tube corner posts `post` wide between a rail loop `rail` tall round the bottom and
// one round the top. `"rings"` (Azha): one rounded-rectangle loop per side, `depth` deep (inward), side bars `bar`
// wide, the top and bottom bars `top` and `bottom` tall, outer corners rounded by `round`, the opening's by `inner`,
// the opening's outer edge chamfered `lip` cm (the light bevelled lip round each opening); the side loops meet the
// front and back ones at the corners in a fine seam.
// `plinth` (opt-in): a step under the frame, `inset` cm in from its sides, `h` tall (the sides start on it).
// `floor`: the plate the candle stands on, inside the sides, its top `y` cm up, `t` thick (0.4).
// `lid` (opt-in): a plate closing the frame's top inside the sides, `t` thick, its top `recess` cm under the sides'
// top (0: flush, Azha's cast top).
// `top` (opt-in): a raised plate over the frame, `w` square, `t` thick, `raise` cm above the sides' top on four round
// spacers `spacer.r` in radius, centred `spacer.inset` cm in from the plate's sides (Enif).
// `glass` (opt-in, posts): clear panes in the side openings; open sides when left out.
// `handle`: `"loop"` an upright rounded loop on the top, facing front, `w` wide, `h` tall, bars `bar` wide, `depth`
// thick, outer corners rounded `round` (bar); `"bail"` a round wire `wire` thick standing up from round pivots
// (`pivot`: radius, 0.4) on the raised plate's sides, `w` wide (outside), its top `h` above the plate. A leather
// strap (Pico, Svela) would be one more style.
// `candle`: an opal pillar `r` in radius and `h` tall on the floor, its top dished `dip` cm (0.3) and with `melt`
// (opt-in) cm an uneven melted rim; `transmission`, `rough`, `tint`, `alabaster` as an OpalShell's. It is the light
// source: the frame takes its light from the candle's wall (put `light.y` inside it, near the top).
export interface Lantern {
  w: number;
  h: number;
  bevel?: number;
  sides: { style: "posts"; post: number; rail: number } | { style: "rings"; bar: number; top: number; bottom: number; depth: number; round: number; inner: number; lip?: number };
  plinth?: { h: number; inset: number };
  floor: { y: number; t?: number };
  lid?: { t: number; recess?: number };
  top?: { w: number; t: number; raise: number; spacer?: { r: number; inset: number } };
  glass?: boolean;
  handle?: { style: "loop"; w: number; h: number; bar: number; depth: number; round?: number } | { style: "bail"; w: number; h: number; wire: number; pivot?: number };
  candle: { r: number; h: number; dip?: number; melt?: number; transmission: number; rough?: number; tint?: string; alabaster?: OpalShell["alabaster"] };
}

// A turned lamp has a `body`; a frame lantern a `lantern` instead.
export type KitSpec = KitParts & ({ body: BodySpec; lantern?: undefined } | { body?: undefined; lantern: Lantern });

interface KitParts {
  shade?: ShadeSpec;
  hat?: HatSpec;
  // one per finish it applies to, or a list (Sargas: eskitme and princ-eskitme)
  antique?: Antique | Antique[];
  marble?: Marble;
  // Opt-in: scales the soft strip lights the metal reflects (Viewer reflection cards; 1 when left out), for metal
  // whose flat or low-facing faces read dull in the lit room, e.g. an octagonal drum under a shade (Avior)
  reflections?: number;
  // Opt-in, see WoodTone: per wood finish slug
  woodTone?: Partial<Record<"ceviz" | "kayin" | "ahsap", WoodTone>>;
  // `shape` (opt-in): the button's outline in units of r and h, [0, 0] to [0, 1] (the default dome when left out:
  // [[0, 0], [1, 0], [1, 0.2], [0.9, 0.6], [0.55, 0.92], [0, 1]]). `finish` (opt-in): "body" for the selected finish,
  // or a slug from finishes.ts; brass when left out.
  topButton?: { r: number; h: number; shape?: ProfilePoint[]; finish?: string };
  plate?: Plate;
  // Opt-in, see OpalShell and GlassPart. A lamp without a shade or a hat needs `opal`.
  opal?: OpalShell;
  glass?: GlassPart;
  details?: Detail[];
  // `spill` (opt-in): an opaque base under a lit opal dome (stone or wood drum) also takes the dome's spill and the
  // room's light at night, pale rather than the table's orange bounce, strongest just under the dome; the number
  // scales it (Alis, Flora). `closed` (opt-in): the source is shut inside an opaque glowing body (a salt lamp's
  // `stone.glow`): the pool lights stand just outside the body at the light's height instead of inside it, so the
  // table takes a soft glow round the base and no light leaks out from under it (Nergis, Lalin). `color` (opt-in,
  // hex): the LED's own colour, which replaces the viewer's colour temperature for this lamp (its glow, LED and the
  // light it casts), relative to a white LED's strongest channel, so a darker colour also casts less light (raise the
  // glowing part's transmission to keep it bright): an indicator light such as the waiter call button's red cap.
  light: { kelvin: number; lumen: number; y: number; dimmer: number[]; body: number; bounce: number; spill?: number; closed?: boolean; color?: string };
  // Opt-in: finishes (slugs from finishes.ts) that are another casting, built from their own whole spec instead of
  // this one (Amore's all-beech `ahsap` body). Picking one rebuilds the lamp; its own `variants` are ignored.
  variants?: Record<string, KitSpec>;
}

const loaded: Record<string, KitSpec> = {};

// The spec the lamp is built from in `finish`: a variant's (KitSpec variants) or its own. Matched by value, as the
// finish may arrive as a copy.
export function kitSpec(key: string, finish: Finish3D): KitSpec {
  const spec = loaded[key];
  const same = (f: Finish3D) => f.hex === finish.hex && f.metal === finish.metal && f.wood?.early === finish.wood?.early;
  const hit = Object.entries(spec.variants ?? {}).find(([slug]) => same(finish3D({ slug: { current: slug } })));
  return hit ? hit[1] : spec;
}

export async function loadKitSpec(key: string) {
  loaded[key] ||= (await import(`./${key}`)).default as KitSpec;
}
