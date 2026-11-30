# Kit lamp modelling brief

Project: the repository root (Next.js 16 + Sanity v5, three.js 0.169 "kit" lamps built from turned profiles). Yunus approved this work in advance. Do not ask questions, do not commit or push. Report in English.

## Read first (only these)
- `src/three/kit/specs/index.ts`: the KitSpec types. Profiles are `[r, y, corner?]` in cm.
- Two finished specs as examples: `src/three/kit/specs/agena.ts` and `src/three/kit/specs/vita.ts`. If `docs/HANDOFF.md` "Modelled lamps" lists a lamp shaped like yours, read its spec too.

## Your job: one lamp, from photos to a fitted spec

### 1. Know the product
The model is only as good as what you know about it. Lamp quality is non-negotiable.
- **Photos.** Every one: the Sanity gallery and variant photos (query `*[_type=="product" && slug.current==$slug]`, client setup as in `tools/upload-night.mjs`, run with `node --env-file=.env.local`) and the Light Design photos `tools/model/review.py` finds (`find_product`). Look at every angle, the night photos and close-ups. Find every step, groove, seam, collar, the switch or button, the foot ring and the LED disc under the hat.
- **Dimensions, most to least reliable:**
  1. The datasheet height (`tools/data/datasheets.json` → `products[<ld-slug>]`).
  2. The photo proportions.
  3. Figures on the Light Design product page (the product's `source.url`, e.g. "Üst Kafa 100mm, Alt 80mm").
  4. The drawing on the datasheet PDF. Use it when the text is missing or doubtful; its text often carries template values (Ø120/Ø100, a "100mm Alt" on every sheet, height and width swapped). Never download it: Cloudflare blocks scripted downloads. Read it in the browser pane: open the PDF URL (`products[<ld-slug>][].url`) in your own tab on arstar.com.tr. In that tab, `import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/build/pdf.min.mjs")`, set `GlobalWorkerOptions.workerSrc` to the matching `pdf.worker.min.mjs`. `fetch` the PDF (same origin) and `getDocument({data})`. Render page 2 to a canvas the size of the page, put it in the document, then take a screenshot and read the drawing's dimension lines.
  5. Similar products and their specs, for parts no source shows.
- **Never invent detail that contradicts a photo.** When a part is hidden (usually the hat's underside), copy the closest finished lamp and say so.
- **The extracted profile:** `tools/model/out/<ld-slug>.json` and `-overlay.png`. Re-run `python tools/model/extract.py <ld-slug> --height <cm> [--image id] [--split y] [--y0 px]` if the overlay looks wrong.

### 2. Write `src/three/kit/specs/<key>.ts`
- The coordinator has already registered it in `src/three/models.ts`.
- Do not edit `models.ts`, `tools/link-models.mjs`, shared kit code (`src/three/kit/*.ts`) or `src/three/finishes.ts`.
- If the lamp needs something the kit can't do, approximate it sensibly and report it as a kit gap.

### 3. Fit it
- Run `python tools/model/review.py <key> shots --slug <sanity-slug> --finish <f> [--under] [--cam-height cm] [--photo id]`. It prints `window.shot(...)` calls.
- Open your OWN tab: `mcp__Claude_Browser__tabs_create`, then navigate to `http://localhost:3000/dev-render`.
- Before every run, reload fresh and wait until `window.shot` exists. Then run the calls with `mcp__Claude_Browser__javascript_tool`, awaiting each.
- Run `python tools/model/review.py <key> sheet` with the same arguments. It writes `tools/model/out/<key>-sheet.webp` with the profile difference in mm.
- Other agents work in other tabs at the same time. Never touch, reload or close their tabs.
- If the tab sits in the background, `requestAnimationFrame` stops. `window.shot` still works, but a product page won't mount its 3D until the tab is fronted.

### 4. Iterate
Keep going until the sheet and magnified crops of render vs photo match on all of these:
- **Shape:** proportions; every step, groove and collar; hat, LED, button, foot.
- **Surfaces:** no faint rings or folded splines, no stair-stepping.
- **Material:** it reads like the photo.
- **Night glow:** plausible against the night photo.

Lessons so far:
- **Even point spacing.** Long straight runs need evenly spaced profile points, or the spline folds into faint rings. The same goes for curved flares: uneven points give scalloped reflections.
- **Seams.** Look for seam grooves on drums and a black rubber foot ring.
- **Proportions.** Most specs use the photo proportions with the datasheet height.
- **Camera flags.**
  - `--under`: the photo sees the underside of the hat. Without it the fit can choose a mirror camera above the lamp.
  - `--cam-height`: the fitted camera is clearly wrong, for example the photo shows top faces and was shot from above.
  - `--photo`: fit against a specific photo.
- **Base and hat at once.** A level camera can't match both on a photo pitched down. Judge the hat by eye and say so.

### 5. Finish
- Run `npx tsc --noEmit`.
- Delete any temporary scripts.
- Close your tab.

## Rules
- **Finish.** Render in a finish the Sanity product lists AND the photo shows. Labels on photo files can be wrong; trust the colour. Calibrated values:
  - `bronz`: polished copper-bronze metal.
  - `gold`: pale lemon brass.
  - `eskitme`: satin olive taupe paint; also the "taupe" painted photos.
  - Also: `satine-nikel`, `krom`, `rose`, `siyah`, `beyaz`.
  - If no listed finish matches the photo, use the closest and say so; it becomes a question for the client.
  - **Wood (`ceviz`, `kayin`)** are calibrated on Defne. When the photo's stain clearly differs, add top-level `woodTone: { ceviz?|kayin?: { early, late, rough, clearcoat, coatRough?, contrast? } }` (`contrast` scales the grain's). Calibrate on magnified crops of the studio photo, day render vs photo, then check the night render. Reuse a shared tone where the stain matches: glossy red-brown oak `ceviz` (Poyraz, Açelya), glossy dark mottled red-brown oak `ceviz` (Dora), dark mottled golden-brown oak `ceviz` (Deren), dark red-brown `ceviz` (Alya, Lupin), deep brown with strong rings `ceviz` (Akasya), glossy bright orange teak `ceviz` (Maya), satin amber `ceviz` with dark streaks (Mina), pale honey beech `kayin` (Yosun, Püren, Alba, Feza, Aran).
  - **Wood figure** (on `body.grain` / `hat.grain`, whatever the finish): `figure: { wood: "oak" }` draws straight streaks along the grain, dark pore dashes and thin pale ray flecks crossing the grain (Deren, Dora, Poyraz, Beliz, Açelya, Lotus); `figure: { wood: "beech" }` hides the pores and draws 1–2 mm dark flecks along the grain (Pera, Alba). With oak, lower the grain's ring `contrast` (~0.15–0.2) where the photo shows straight streaks rather than arches; keep it where rings show (Poyraz, Beliz). `streaks` (0.6 when a far pith or tilted `dir` makes them blotchy) and `flecks` scale the figure; `pores` still sets pore and fleck darkness. `rays: "along"` (no figure): the default rays as dashes along the grain, for side-grain hats that otherwise show vertical ticks (Aran, Alya).
    - Oak `figure.rays: { length, angle?, crisp?, width? }` swaps the short soft flecks for long crisp pale lines: `length` cm per piece, `angle` degrees turned from square across the grain (so the rays cross the streaks at any angle), `crisp` 1 (default) keeps them full strength once finer than a pixel, `width` cm (0.024). Deren's hat: level-ish streaks `dir [1, -0.12, 0.05]` with `rays: { length: 3, angle: 22 }`, `flecks: 2`. Short wide pieces read as golden flakes (Açelya: `{ length: 0.25, width: 0.25 }`, `flecks: 0.9`); long wide ones read as scratches.
    - Oak `figure.ringPores` (0–1): the pores follow the rings' spring wood instead of the streaks, for dark dashed ring lines; raise `contrast` and `pores` with it (Beliz: 1, `contrast: 0.9`, `pores: 3`).
    - `grain.mottle: { strength, size }` (any wood): blotchy stain, patches `size` cm across and 3× that along the grain, the paler ones more golden; `strength` 0.3 ≈ ±15 %. Stained oak bodies: Deren `{ strength: 0.9, size: 0.8 }` with `streaks` lowered to 0.5 (else it reads as bamboo), Dora `{ strength: 0.7, size: 1.2 }`. Above ~1 it turns into smooth blobs.
- **`hat.led.wash`.** It lights the stem/body under the hat at night and is opt-in. Turn it on only if the night photos show it. On a wood body it needs `wash.wood` (3 matched Aran and Alba); leave that out when a long metal stem separates the body from the hat (Pera, Poyraz).
- **`hat.grain`** (same `Grain` as `body.grain`): a wood hat with its own grain field, for hats turned from their own blank (level streaks round the side, parallel lines on top). Sloped cone hats: pith far behind, level `dir` (Aran: `pith [0,18,-40], dir [1,0.04,0.12]`). Wall or pillow hats: pith far diagonally below and behind, `dir` along x (Püren: `pith [0,-10.2,-28], dir [1,0.03,0.08]`). Keep `ring` ~0.15 and `pores` ~0.5 (the rays run across the grain and show as ticks). A pith near the hat draws swirls or a dot.
- **Opt-in parts (see `specs/index.ts`).** `body.knurl` knurled grip (Casares); `body.facets` / `hat.facets` N-sided parts (Melma, Ezop): count sides from face-width ratios and check edges are straight, polished round drums show reflection bands too; `shade.opal` / `hat.opal` smooth white opal diffuser (Karo, Baro), not the fabric shade.
  - `shade.weave: { pitch, open, color }`: a coarse open basket/cane weave instead of the default fine linen (Kamelya pitch 0.28 cm, open 0.5, `#efe5d0`; Lila 0.36, 0.4, `#d8cca6`). `pitch` is ribbon centre to centre (count holes across a magnified photo crop), `open` the hole's share of the pitch, `color` the ribbons by day. Holes glow near white at night and the ribbons a fixed warm orange, so when the night photo's shade looks dim or blown, tune `transmission`, not the colour. Tape and cap stay linen; `shade.capColor` recolours the cap (Kamelya's white disc `#f6f3ec`).
  - `body.fixed` / `hat.fixed: [{ from, to, finish }]`: profile runs between two corner heights (cm, like `knurl`) keep one finish whatever the buyer picks: a chrome finial (Zamora, Evora), a white dome on a metal body. Use only when the photos of several finishes show that part unchanged.
  - Button `ring` / `centre`: `{ type: "button", …, ring: "krom", centre: { finish: "beyaz", r: 0.6 } }` (Verona); brass when left out.
  - `body.foot.rBottom` / `round`: a tapered and/or rounded rubber foot (Suma, Melma).
  - `shade.profile` (with `opal: true`): an opal shade turned from any profile, e.g. a bell; `y`/`h`/`rBottom`/`rTop` still set the light and the opening. `hat.opal: { profile, transmission }`: an opal part with its own profile under the hat, e.g. a bowl (Nade); put `light.y` inside it and keep `led.rOut` inside its top radius. Top-level `opal: { profile, transmission }`: an opal part with no hat or shade (Furud's candle).
  - `glass: { profile, thickness }` (top level): clear glass turned from its outer profile, wall `thickness` cm; open ends get a round rim (Furud's tube). A cone shade is a sloped profile.
  - `glass.frost` (0-1): frosted milky glass/plastic, each face that opaque, lit by the room only, no glow (Wolf's call button, 0.3). Top-level / `hat.opal` profile shells take `rough` (satin, no clearcoat) and `tint` (colour): Minkar's light grey satin dome `rough: 0.5, tint: "#b5b5b3"`; it still glows, a little dimmer.
  - `fixed[].rough`: roughness override for a zone, e.g. a glossy white dome `rough: 0.06` (Bene). `fixed[].brush` (0–1): brushing on a zone in a brushed metal finish, as `body.brush` (Sümbül's satin nickel hat, 0.45). A part may lie wholly in `fixed` zones: no hidden sliver needed.
  - `hat.inside: { from, to, finish, rough? }`: the hat's painted inside (a `fixed`-style zone, e.g. the flat underside ring) lit at night by an LED hidden in a housing under it: pale cream near the housing, warmer at the rim, no opal glow; the LED disc is not drawn then (Bella `beyaz`). Use when a night photo shows a lit inside but no glowing disc.
  - `topButton.finish`: `"body"` follows the selected finish, a slug fixes it, brass when left out. `topButton.shape`: the finial outline in units of r and h (Carina).
  - `body.brush` / `hat.brush` (0–1): fine brushing round the axis on brushed metal finishes (0.5 = Torino's satin brass). Top-level `antique: { finish, hex, rough, metal, patina }`: that finish renders as brushed antique brass with patina (Vela, Gemini on `eskitme`).
  - Top-level `marble: { finish, vein, scale, width, rough? }`: body and hat drawn as a hydro-dipped marble print (thin crossing strands, `vein` colour) only while `finish` is selected (Konra `beyaz` black veins, Oxford `siyah` white veins; scale 6, width ~0.55-0.6 mm). `shade.alabaster: { scale, strength }` (with `opal`): alabaster clouding, grey-beige by day and mottling the glow at night (Carina, scale 2).
  - `opal.alabaster` / `hat.opal.alabaster` (profile shells): the same clouding on an opal shell. Frosted glass wants it fine and faint (Beliz: scale 0.25, strength 0.15, invisible by day); veined stone or alabaster domes stronger (as Carina).
  - Stone zones: a `body.fixed` / `hat.fixed` entry `{ from, to, stone: { color, rough?, speckle?, pores?, veins?, glow? } }` instead of `finish`: that zone is stone in its own colour whatever the finish (matte 0.9 by default). Travertine (Alis): `color: "#dcc59a", speckle: 1, pores: 0.5`; use it for Azalya's base, and for Lalin, Nergis, Melia's white stone change `color` (and lower `pores`). Set `color` on the day render against the studio photo (the room light is warm: pick it a little paler and greyer than the photo's pixels). At night an opaque base (stone or wood) under a lit dome takes only the table's orange bounce (the dome's light can't reach its outward wall); add `light.spill` (opt-in) for the dome edge's and the room's pale fill, strongest just under the dome, and lower `bounce` with it when the base still reads orange (Alis 240 / bounce 120, Azalya 800 / 80, Sera 60, Flora 260 / 90, Lera 200 / 80; match the base's colour ratios on the night photo).
  - `veins: { color, scale, width, style?, glow?, specks? }` on a stone zone or an opal shell (`opal` / `hat.opal` profile): `style: "crackle"` draws a crazed print, polygonal cells ~`scale` cm with dark cracks `width` mm (Amore: `#33200f`, 2.2, 0.8); the default `"strands"` is the marble print's. On opal, a pale `color` with a warm `glow` gives veins faint by day and orange at night, `specks` (0-1) scattered dots (Flora: `#e6e1d8`, scale 14, width 0.9, glow `#ffc48a`, specks 0.6); use it for Sera's veined dome. Top-level `marble` also takes `style` and `specks` (Oxford's drips, 0.3).
  - `stone.glow: { strength, fade }`: a translucent body lit from inside (resin, onyx), glowing in its own colour with the veins dark over it, brightest at the light's height and fading down over `fade` cm (Amore: 5, 5); `up` (opt-in) also fades it upwards over that many cm (salt lamps lit low: Nergis 16, Melia 8, Lalin 8). A source shut inside such a closed body takes `light.closed: true`: the pool lights stand outside the body at half its height with a soft table highlight, a warm glow round the base instead of light spots leaking out from under it. Drop `hat.led.wash` only if the glow alone matches the night photo.
  - `variants: { <finish>: KitSpec }` (top level): a finish that is another casting (other shape, other parts) is built from its own whole spec; picking it rebuilds the lamp, camera kept (Amore's all-beech `ahsap`, declared as `const ahsap: KitSpec` in the same file). Use only when the photos show a different shape, not just a different colour. Fit it with its own photo and that finish: `review.py <key> shots|sheet --slug <ld-slug> --photo <id> --finish <finish>` fits the variant's spec. Its `woodTone` may key `ahsap` too. The sheet file is shared (`<key>-sheet.webp`): end with the default finish's run so the night card image is the default lamp's.
- **Scope.** Do not upload night images and do not link the product; the coordinator does that for the whole batch.
- **Files.** Do not create files outside your spec and `tools/model/out/`. Scratch scripts go in a temp subfolder named after your key: the scratchpad is shared, and generic names (`gen.py`, `cmp.py`) have been overwritten by other agents.
- **White on white.** The extractor can't see white parts on a white shop photo (Bene, Nade). Look for a grey-background copy, e.g. the datasheet cover rendered with pdf.js, and score against it.

## Report (short, English)
- Finish used and why. Key dimensions and their sources.
- **The exact `review.py` arguments you used** (the night image agent must repeat them).
- Fit: mean / 95% / max in mm, and what the max is.
- Anything guessed or unmatched, kit gaps, doubts about photos or data, questions for the client.
- Wall-clock minutes.
