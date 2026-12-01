# HANDOFF: LUMENX site (updated 2026-11-25, eleventh session)

Read `docs/PROJECT.md` first (client, scope, decisions, plan). This file is the state of the work and what comes next.

## Next up

0. **Later, no rush: Premium vs Ekonomik section.** Yunus will make the underside/charging photos (cassette vs Type-C) from the client's "PREMİUM VS EKONOMİK" sheet; Claude then designs the section. Agreed direction (2026-11-25): one shared Sanity source for both tiers (photo, one-line summary, difference rows), used by every table lamp with `chargeOptions`; in the configurator a small underside thumbnail and the one line under the Ekonomik/Premium switch, changing with it (don't swap the main gallery photo); on the product page a two-column comparison under the spec table, and the battery rows move there so they aren't stated twice. The facts are already in `BATTERY` in `tools/data/product-copy.mjs`.
1. **Hero and Kelvin scenes: done for now, closed.** Defne frames from the real viewer (`/dev-render`, development only: `window.shot({...})` in the console; 32 samples, WebP quality .93). Revisit the product, angle or design once all products are modelled. Hero: `pos [-1.3,.22,-.45]`, `target [.05,.16,-.14]`, fov 24, `aksam`; phone: `pos [-1.42,.26,-.5]`, `target [0,.2,0]`, fov 30. Kelvin: `pos [.34,.3,1.08]`, `target [0,.13,0]`, fov 30, `gece`. Frames the code expects: hero `hero-{d,m}-{off,2700,3000,4000}.webp` (d 2400×1350, m 1080×1350), Kelvin `kelvin-{2700,3000,3500,4000,5000,6500}.webp` (1800×1180). The hero caption in Sanity names the pictured product. `og.jpg` still shows the old Avior render. Kelvin options on products stay as they are (Yunus's call).
2. **USD rate and price switch: done** (see "Prices" below).
3. **Now: modelling.** Strategy in `docs/PROJECT.md` ("Modelling strategy"): code-built kit, not Blender GLBs.
   - **How:** run `/model-lamps` (project skill, `.claude/skills/model-lamps/`): it takes the next batch (default 6) from its `queue.md`, models each lamp with its own agent, links them with night images, pushes, and tells Yunus what to check. The procedure, tools, brief and lessons live there; this file keeps the state.
   - **Numbers (2026-11-25):** about 315 products in Sanity: 154 Light Design, 15 from the price list only, ~145 armatures and outdoor fittings from other manufacturers (photo only, see `docs/PROJECT.md` "Product sources"). Only table lamps are modelled (~150 in the end); 113 are in the kit (table below). The queue (`queue.md`) was rebuilt the same day: new metal first, then wood, stone, fabric (a pleated-shade kit part unlocks most), porcelain, glass, lanterns; five lamps missing from the 2027 list wait for the client. Mosaic cubes (Lina, Gaye, Neva) and stations are not modelled.
   - **Permissions Yunus gave:** browser and visual tests, opening the datasheets, tool dependencies, subagents at Claude's discretion. For modelling batches: no questions, push at the end, kit changes allowed as long as the Defne guard proves approved lamps unchanged. Work on `main`.
   - **To fix along the way:** Agena's underside LED is an assumption. Moving edges keep slight steps on purpose.
4. **Right before launch, not now (Yunus's call):** blog posts, KVKK and cookie review, webhook, contact form test, SEO, real-phone tests, admin panel guide, removal of the sample content (the sample prices are already gone). Yunus does the finish photos later, with no rush.
5. **Vercel:** Yunus was going to create the project on 2026-11-05; the result isn't known here. When a deployment exists, check that `/api/usd-rate` returns a rate and `/dev-render` returns 404.

## Modelled lamps

Kit lamps are reviewed, linked in Sanity (`tools/link-models.mjs`) and have a night card image unless noted. "Finish" is the one the photo shows, used for the review and the night image. Update this table with every batch.

| Key | Sanity slug | Finish | Notes |
| --- | --- | --- | --- |
| defne | defne-sarjli-masa-lambasi | ceviz | wood, keten shade; the guard lamp |
| agena | agena-sarjli-masa-lambasi | bronz | approved by Yunus |
| mimosa | mimosa-sarjli-masa-lambasi | bronz | stem glow (`hat.led.wash`) |
| olena | olena-sarjli-masa-lambasi | beyaz | |
| sirius | sirius-sarjli-masa-lambasi | bronz | stem glow; Sirius garson needs its own spec |
| vita | vita-sarjli-masa-lambasi | gold | |
| nigora | nigora-sarjli-masa-lambasi | eskitme | |
| baro | baro-sarjli-masa-lambasi | eskitme | white opal band under the hat via `hat.opal` (2026-11-08) |
| capella | capella-sarjli-masa-lambasi | bronz | rebuilt from zero |
| diya | diya-sarjli-masa-lambasi | gold | brushed hat missing (kit) |
| fuga | fuga-sarjli-masa-lambasi | siyah | |
| gemini | gemini-sarjli-masa-lambasi | eskitme | patina streaks missing (kit) |
| meissa | meissa-sarjli-masa-lambasi | eskitme | photo tilted, fit judged by eye |
| mensa | mensa-sarjli-masa-lambasi | eskitme | photo is two-tone (brass stem, glossy taupe body), kit gap |
| mila | mila-sarjli-masa-lambasi | bronz | fitted on the `mila-rozze-bronze` photo (`--photo a9fa5739`) |
| pandora | pandora-sarjli-masa-lambasi | eskitme | photo is warm brown satin paint, no matching finish listed |
| rena | rena-sarjli-masa-lambasi | siyah | photo pitched down; `--cam-height 44`, score 1.4 mm is perspective |
| sani | sani-sarjli-masa-lambasi | satine-nikel | `--under` |
| tole | tole-sarjli-masa-lambasi | gold | height 24.75 cm from photo proportions (datasheet 126 mm is wrong) |
| aldebaran | aldebaran-sarjli-masa-lambasi | gold | hat Ø222 from photo vs datasheet 215 (client) |
| aro | aro-sarjli-masa-lambasi | gold | hat Ø120 from photo vs datasheet 115 (client) |
| casares | casares-sarjli-masa-lambasi | krom | Premium body, fitted on `--photo f2c581d5`; knurled grip via `body.knurl` (kit, measured pitch 1.67 mm, 30°) |
| esna | esna-sarjli-masa-lambasi | siyah | one photo only; the other six finishes unchecked |
| evora | evora-sarjli-masa-lambasi | beyaz | `--under`; hat Ø127 photo vs 130 datasheet (client); chrome finial renders in body finish (kit); `evora-krom` photo looks like satin nickel |
| geminga | geminga-sarjli-masa-lambasi | bronz | `--slug geminga-sarjli-masa-lambasi-1 --under` (upload by Sanity slug); base top rebuilt as one dome flowing into the neck (Yunus's feedback, 2026-11-13) |
| heli | heli-sarjli-masa-lambasi | rose | `--under`; hat Ø131 and drawing ratio vs datasheet 120×280 (client) |
| hint | hint-sarjli-masa-lambasi | siyah | photo is the Uzun variant, height 230 mm derived (datasheet 175 is Kısa; client); photo dark olive, between siyah and eskitme |
| konra | konra-sarjli-masa-lambasi | beyaz | hat Ø111 from photo vs 130 datasheet (client); marble print on `beyaz` (`marble`, 2026-11-13) |
| ezop | ezop-sarjli-masa-lambasi | rose | `--cam-height 40`; octagonal drum (`body.facets`), real corners probably softer; hat reviewed and fixed |
| karo | karo-sarjli-masa-lambasi | gold | `--cam-height 39.5`; opal drum (`shade.opal`); hat Ø186 photo vs 170 datasheet (client); upper hat cone up to ~7 mm narrower than the photo, judged by eye |
| melma | melma-sarjli-masa-lambasi | rose | octagonal hat (`hat.facets`); rubber foot is a cylinder, the photo's tapers (kit) |
| merle | merle-sarjli-masa-lambasi | siyah | `--cam-height 31.5`; white slot as `hat.opal` band, light exit guessed (no night photo); hat Ø183 photo vs 175 datasheet (client) |
| mira | mira-sarjli-masa-lambasi | bronz | photo is glossy red-brown paint, no listed finish matches (client); hat Ø113.5 photo vs 120 datasheet (client) |
| mirach | mirach-sarjli-masa-lambasi | gold | `--under`; photo brass darker/more mirror-like than gold; hat reads slightly bell-shaped vs the photo's hemisphere; datasheet "50mm" unexplained (client) |
| mona | mona-sarjli-masa-lambasi | eskitme | photo is dark warm brown-grey satin paint, nearest listed is eskitme (client, like Pandora) |
| mula | mula-sarjli-masa-lambasi | bronz | re-extracted `--y0 24 --split 8.6` to include the foot; hat Ø111 photo vs 120 datasheet |
| neptun | neptun-sarjli-masa-lambasi | gold | base Ø91 photo vs 100 datasheet (client) |
| orben | orben-sarjli-masa-lambasi | beyaz | one photo only; white hat reads pinkish in the evening (known white-paint issue) |
| oxford | oxford-sarjli-masa-lambasi | beyaz | `--photo a4adac08 --cam-height 15`; white photo looks retouched (straight hat edge vs elliptic foot), mean 0.74 mm judged by eye; Mermer variant looks like another body (client), not renderable (marble kit gap); marble print on `siyah` (`marble`, 2026-11-13; the night card stays `beyaz`, plain) |
| polaris | polaris-sarjli-masa-lambasi | siyah | `--under`; photo is dark bottle-green satin, no listed finish matches (client); hat is a cone, not a dome |
| rigel | rigel-sarjli-masa-lambasi | gold | `--photo 9f2b781a` (gold photo; default is `gumus`); hat is a cone, not a dome |
| suma | suma-sarjli-masa-lambasi | beyaz | `--cam-height 18.5`; re-extracted `--y0 18`; the studio photo's base sits 2.5 mm off the hat's axis, so the score (0.58 mm) overstates the error; rounded foot (`foot.round`) |
| toledo | toledo-sarjli-masa-lambasi | siyah | `--photo 4a6d08a1 --cam-height 21.5`; a tall bell, not a dome on a cylinder; five finish photos are ~3.5% squatter (resized?); the `toledo-siyah` photo is the grey (`gri`, calibrated on it) |
| torino | torino-sarjli-masa-lambasi | gold | one photo; dome on a cone over a drum; brushed (`brush 0.5`); hat Ø125.5 vs datasheet 135 (client) |
| vela | vela-sarjli-masa-lambasi | eskitme | one photo; brushed antique brass via `antique` (eskitme stays paint elsewhere); hat Ø132 vs 120 (client) |
| verona | verona-sarjli-masa-lambasi | beyaz | `--cam-height 13.7`; fit photo is a sage-green render (no such finish); chrome and white touch key (button `ring`/`centre`); its lifestyle photos are Flos Bellhop; hat Ø141 vs 120 (client) |
| zamora | zamora-sarjli-masa-lambasi | satine-nikel | `--slug zamora-sarjli-masa-lambasi-1 --photo c3233e52 --cam-height 23.5` (upload by Sanity slug); chrome ball finial (`hat.fixed krom`); LED under the hat guessed, no night photo; kirmizi, fistik-yesil, gokyuzu-mavisi, krem fall back to swatch paint |
| bene | bene-sarjli-masa-lambasi | gold | `--cam-height 10`; glossy white dome as `hat.fixed beyaz rough 0.06`; the sheet's 3.1 mm is white-on-white (0.11 mm against the datasheet cover); only a gold photo, so the white dome on other finishes is unconfirmed (client) |
| nade | nade-sarjli-masa-lambasi | siyah | `--cam-height 32`; smooth opal bowl (`hat.opal` profile), the queue's "steps" were JPEG blocks; the sheet's 1.0 mm is white-on-white (0.16 mm on the datasheet's grey copy) |
| bella | bella-sarjli-masa-lambasi | siyah | `--cam-height 47.5`; re-extracted `--height 39 --y0 36`; max 4.5 mm is an extractor notch; cream lit hat interior (`hat.inside`, 2026-11-13) |
| carina | carina-sarjli-masa-lambasi | gold | opal bell (`shade.profile`), finial follows the finish (`topButton.finish body`, `shape`); alabaster (`shade.alabaster`, 2026-11-13); bell Ø~107 (gold photos) vs ~100 (others, datasheet) (client) |
| furud | furud-sarjli-masa-lambasi | rose | `--cam-height 48`; re-extracted `--height 34`; clear glass tube (`glass`) with an opal candle (`opal`); night look guessed (no night photo); the score band at 7.5–12.5 cm is the tool missing the faint glass edge |
| kuma | kuma-sarjli-masa-lambasi | rose | `--cam-height 28.5 --finish rose` (without `--finish` the review picks the krom photo); re-extracted `--height 30 --image c1766ff2 --y0 46`; brushed; radial highlight on the spun lid via `body.spin` (2026-12-01); hat Ø115 vs 130 (client) |
| lofen | lofen-sarjli-masa-lambasi | bronz | `--under`; two-tone: black drum, stem and bowl (`body.fixed siyah`), white hat underside (`hat.inside beyaz`), hat and base disc in the finish; LED in the bowl guessed (no night photo); hat Ø156 vs datasheet 200 (client) |
| minkar | minkar-sarjli-masa-lambasi | bronz | `--photo 62fdc447`; re-extracted `--image 62fdc447`; grey matte dome as `opal` with `rough 0.5, tint #b5b5b3` (glows at night, unconfirmed); the "gold" photo is deeper brass than `gold` |
| navi | navi-sarjli-masa-lambasi | siyah | `--under`; drum Ø106 vs 100; the "navi-gold" photo is rose, "navi-bronz" dark brown |
| nerio | nerio-sarjli-masa-lambasi | bronz | `--photo 811a`; a smaller Casares (knurled stem); base Ø95 photo vs 90 datasheet (client) |
| plastica | plastica-sarjli-masa-lambasi | siyah | `--slug plastica-sarjli-masa-lambasi-ekonomik --photo 10f255df` (upload by Sanity slug); re-extracted `--image 10f255df --split 19` (banner photos broke it); `mavi`, `pembe` fall back to swatch paint; stem glow (`wash`) weaker than the night photo; hat Ø133 / base Ø111 |
| sirius-garson | sirius-garson-cagirma-masa-lambasi | bronz | `--slug sirius-garson-cagirma-masalambasi-1 --photo 1fe72cfe --cam-height 40`; hexagonal stem (`body.facets 6`); satin-nickel call button (`hat.fixed`), chrome on the krom photo; hat Ø127 vs 120 (client) |
| capella-garson | capella-garson-cagirma-masa-lambasi | satine-nikel | `--slug capella-garon-cagirma --photo 7cab`; re-extracted `--image 7cab`; clear acrylic call button as top-level `glass`; hat Ø111 vs 115 |
| alpheca | alpheca-garson-cagirma-masa-lambasi | gold | `--slug alphecca-garson-cagirma`; brushed (`brush 0.5`); call button in the finish (hat profile); stem glow from the white photo |
| caph | caph-garson-cagirma-masa-lambasi | bronz | `--slug caph-garson-cagirma --photo d3d11d56 --cam-height 37`; re-extracted `--image d3d11d56 --y0 23 --split 18.3`; button follows the finish except siyah, which gets the photo's nickel (`hat.fixed` `byFinish`, 2026-12-01); the gold photo's clear button is drawn gold; hat Ø126 / base Ø121 vs 100 (client); gold photo has an extra neck bead |
| menkent | menkent-garson-cagirma-masa-lambasi | siyah | `--slug menkent-garson-cagirma --cam-height 24`; clear `glass` button on a chrome pin; hat top face `hat.fixed satine-nikel` (reads silver on every photo; could be a studio reflection, client) |
| pollux | pollux-garson-cagirma-masa-lambasi | rose | `--slug pollux-garson-cagirma --photo 098f7dc5 --cam-height 24`; a cone hat, not a bell; clear `glass` button over a chrome pin (`hat.fixed krom`); composite photo, hat top judged by eye |
| wolf | wolf-garson-cagirma-masa-lambasi | gold | `--slug wolf-garson-cagirma-masalambasi`; one photo, between gold and bronz (client); frosted call button as `glass` with `frost 0.3` over a brass post, a bit milkier than the photo; max 4 mm is the hat rim on a pitched photo |
| bahar | bahar-sarjli-masa-lambasi | gold | 260 mm (gallery dimension photo + 2027 catalogue); `brush 0.3`; base Ø100 per labels where the white studio photo draws ~Ø117 (client); hat underside copied from Agena/Mila; stem glow |
| aster | aster-sarjli-masa-lambasi | siyah | 265 mm (catalogue + dimension photo); base Ø105 / hat Ø134 from the photo vs 100/120 stated (client); hat underside copied from Polaris |
| astra | astra-sarjli-masa-lambasi | satine-nikel | `--slug astra-sarjli-masa-lambasi-metal --cam-height 24` (upload by Sanity slug); 340 mm; `hat.brush 0.5`, `body.brush 0.4`; stem glow; hat Ø218 / base Ø149 vs 210/140 labelled (client); LED plate copied from Heli |
| susen | susen-sarjli-masa-lambasi | rose | re-extracted `--height 24 --y0 25`; 240 mm = sum of the labelled parts, while catalogue and label say H 200 (client); white opal band under the hat (`hat.opal`), copper in the unlit photo (client); stem glow |
| albostan | albostan-sarjli-masa-lambasi | gold | **price list**; 280 mm and hat Ø70 from the 2027 catalogue (p.18); base Ø92 from the photo vs 100 (client); hat underside copied from Mimosa; no night photo, no wash |
| palermo | palermo-sarjli-masa-lambasi | rose | **price list**; `brush 0.4`; 220 mm (catalogue p.19); hat Ø174 from the photo vs 180 (client); hat underside like Torino; no night photo, no wash; composite photo (hat level, base from above) |
| akasya | akasya-ahsap-sarjli-masa-lambasi | ceviz | `--photo 78efd94d --cam-height 50`; 250 mm; metal fixed `rose` brushed 0.45 (photos split copper/brass, client); body Ø85 / hat Ø124 vs 70/120 (client); LED plate copied from Sirius |
| sumbul | sumbul-ahsap-sarjli-masa-lambasi | ceviz | `--cam-height 350` (photo shot from ~20° above); 190 mm; metal fixed `satine-nikel`, hat brushed 0.45; groove painted as a fixed `siyah` zone (no occlusion); diameters ~10% over the stated ones (client) |
| maya | maya-ahsap-sarjli-masa-lambasi | ceviz | 185 mm; stem/collar fixed `gold`, hat fixed `siyah`; hat Ø100 studio vs 94 night vs 90 labelled (client); stem glow |
| mina | mina-ahsap-sarjli-masa-lambasi | ceviz | 225 mm; metal fixed `siyah`; no button or port in any photo; hat Ø85 vs 80 labelled vs 60 catalogue (client) |
| orkide | orkide-ahsap-sarjli-masa-lambasi | ahsap | **price list**; 225 mm (catalogue p.32); new `ahsap` wood finish calibrated on this photo (Lara, Sena, Verda, Amore share it); metal fixed `bronz` brushed 0.45; base Ø85 vs 80 (client); no night photo, no wash |
| pera | pera-ahsap-sarjli-masa-lambasi | kayin | `--slug pera-ahsap-sarjli-masa-lambasi-1-1-1-1 --cam-height 75` (upload by Sanity slug); 230 mm; wood hat shares the body's grain field (one vertical pith works here); brass fixed `gold` brushed 0.4; beech flecks missing (kit gap); night photo shows a walnut hat on a beech body (client) |
| poyraz | poyraz-ahsap-sarjli-masa-lambasi | ceviz | `--slug poyraz-ahsap-sarjlimasalambasi`; re-extracted `--height 22 --y0 5`; 220 mm (dimension photo); metal fixed `rose` brushed 0.35, copper touch disc; `hat.grain`; photo shot from above, max 9.3 mm at the hat's lower edge is perspective (hat 33 mm judged by eye); photo stain sits between kayin and ceviz (client); walnut hat in photo 2 |
| puren | puren-ahsap-sarjli-masa-lambasi | kayin | re-extracted `--height 19.5 --y0 0`; 195 mm (catalogue p.31 + dimension photo); metal fixed `rose`, top key fixed `gold`; `hat.grain`; egg Ø75.5, hat Ø85 vs 80/90 (client); wide LED disc under the hat is guessed |
| yosun | yosun-ahsap-sarjli-masa-lambasi | kayin | `--slug yosun-ahsapsarjli-masa-lambasi`; 235 mm (catalogue p.31 + dimension photo); metal fixed `rose`; LED in the copper ring under the hat; `hat.grain`; body Ø77, hat Ø111 vs 65/95 (client); kayin renders more orange than the pale photo |
| alba | alba-ahsap-sarjli-masa-lambasi | kayin | 275 mm (dimension photo); brass key as `hat.fixed` `gold`; `wash: { metal: 0.15, wood: 3 }`; base Ø95 vs Ø85 label (client); no port or button in any photo; shared grain kept (reads like the photo) |
| alya | alya-ahsap-sarjli-masa-lambasi | ceviz | `--slug alya-sarjli-masa-lambasi-cevizahsap-1 --cam-height 40` (photo shot from above; max 7.6 mm at the hat edge is perspective); 185 mm (dimension photo + catalogue p.30); hat Ø93, base Ø66 vs 85/60 (client); brass disc fixed `gold`; `hat.grain`, `wash.wood 3`; ceviz renders darker than the photo; both variants share the same photos |
| aran | aran-ahsap-sarjli-masa-lambasi | kayin | `--slug aran-ahsap-sarjli-masa-lambasi-5`; re-extracted `--height 20.5 --split 15.3`; 205 mm (catalogue p.31 + dimension photo); base Ø70, hat Ø134/72 vs 60/115/65 (client); brass disc fixed `gold`; `hat.grain`, `wash: { metal: 0.15, wood: 3 }`; hat underside copied from Mina |
| acelya | acelya-ahsap-sarjli-masa-lambasi | ceviz | `--slug acelya-sarjli-masa-lambasi-cevizahsap-1`; 177 mm (dimension photo); hat 26 mm tall in every photo vs 22 labelled (client); brass fixed `gold`; `hat.grain`; `woodTone` red-brown (photo 1 is a brighter lighting outlier, so its sheet looks darker than the photo); LED disc size guessed |
| deren | deren-ahsap-sarjli-masa-lambasi | ceviz | `--cam-height 30`; re-extracted `--height 19.5 --y0 20`, heights stretched 2.6% (photo from above); 195 mm (dimension photo); hat Ø105 vs 95, top Ø84 vs 38 (template label); `hat.grain`; `woodTone` golden-brown oak; body's straight oak streaks not reproduced (grain gap); night photo shows a narrower dark hat (client); hat underside copied from Aran |
| dora | dora-ahsap-sarjli-masa-lambasi | ceviz | `--slug dora-ahsap-sarjli-masa-lambasi-7`; re-extracted `--height 20.5 --y0 29`; 205 mm (dimension photo); hat Ø107/88, bead Ø85 vs 95/80, 80 (client); `hat.grain` with pith far below (strong level bands); `woodTone` red-brown; max 9.2 mm is floor shadow; hat underside copied from Poyraz |
| feza | feza-ahsap-sarjli-masa-lambasi | kayin | re-extracted `--height 26`; 260 mm (catalogue p.32 + dimension photo); body Ø72, hat Ø111.5 × 27 vs 65, 95 × 20 (client); brass fixed `gold` brushed 0.35; `hat.grain`; `woodTone` honey; max 13.5 mm is floor shadow; no walnut photo |
| lupin | lupin-ahsap-sarjli-masa-lambasi | ceviz | `--slug lupinahsap-sarjli-masa-lambasi --cam-height 20`; 265 mm (dimension photo); hat Ø195 × 73.5, base Ø90 vs 180 × 65, 65 (client); brass key fixed `gold`; `wash: { metal: 0.15, wood: 3 }`; shared grain (a separate hat grain drew a bullseye), so `kayin` shows arcs where its photo has straight lines; `woodTone` dark red-brown; max 9.4 mm is floor shadow |
| beliz | beliz-ahsap-sarjli-masa-lambasi | ceviz | `--slug beliz-ahsap-sarjli-masa-lambasi-6 --photo 8bc99ca8 --finish ceviz` (without `--finish` the file name picks `ahsap`); 220 mm (dimension photo); frosted opal bell (top-level `opal`, rough 0.45, `alabaster` 0.25/0.15) traced by hand (white on white); brass finial is the body profile's top; `woodTone` satin mid-brown; body Ø68, bell Ø103, finial Ø36 vs 65/100/30 (client); night photo shows a wooden finial (client) |
| kamelya | kamelya-sarjli-masa-lambasi | kayin | 250 mm (catalogue p.30 + dimension photo); `shade.weave` basket (pitch 0.28, open 0.5) and white `capColor`; beech `figure`; body 13.3 + shade 11.7 cm from the photos vs 15 + 10 labelled (client); top disc assumed closed; touch key and port in no photo |
| lila | lila-sarjli-masa-lambasi | ceviz | `--cam-height 14` (photo from above); 190 mm (catalogue p.30); `shade.weave` basket (pitch 0.3, open 0.36, `irregular`), transmission 0.026 (night photo's shade near white); `woodTone` satin orange-brown; bulb Ø73, shade Ø102 vs Ø50/85 catalogue (client); one grain field, so the bowl lacks its own bullseye |
| lotus | lotus-sarjli-masa-lambasi | kayin | `--slug lotus-sarjli-masa-lambasi-2 --cam-height 33` (photo from above; the auto camera is 13 cm and wrong); re-extracted `--height 23.5`; 230 mm (catalogue p.30); hat Ø136, base Ø69 vs swapped Ø100/65 labels (client); oak `figure` body and hat, `woodTone` golden; LED ring under the hat from one close-up; night photo shows a darker hat (separate wood per part) |
| amore | amore-sarjli-masa-lambasi | bronz | `--slug amore-sarjli-masa-lambasi-1 --photo 542631e9`; re-extracted `--height 30 --image 542631e9 --y0 18`; 300 mm, hat Ø206 vs 210 (datasheet); body is a `stone` fixed zone (ivory, `veins` crackle, `glow`), hat follows the metal finish; `variants.ahsap` is the all-beech casting (`--photo 392ece91 --finish ahsap`, height assumed 300 mm, hat underside and night guessed from Alba); the Metal (black) casting has no finish (client) |
| alis | alis-mermer-sarjli-masa-lambasi | beyaz | 145 mm (catalogue p.25 + dimension photo); photos give Ø107 base at 145 mm vs Ø115 labelled (client); opal dome `alabaster` 2/0.6; base a `stone` fixed zone (travertine, speckle 1, pores 0.5); base reads orange at night (lighting gap below) |
| flora | flora-mermer-ahsap-sarjli-masa-lambasi | kayin | `--slug mermer-ahsap-sarjli-masa-lambasi-flora` (Light Design slug; the fitted camera moves 13.5–19.5 cm between runs); re-extracted `--height 15 --y0 49`; 150 mm (dimension photo); drum Ø113, dome Ø104 vs Ø110/100 labels; opal dome with `alabaster` and `veins` (orange at night); `woodTone` deeper orange beech; no ceviz photo (client) |
| lera | lera-mermer-ahsap-sarjli-masa-lambasi | kayin | re-extracted `--height 15 --y0 34`; 150 mm (catalogue p.25 + dimension photo); studio photo gives drum Ø101, dome Ø93.5 vs labelled 110/100 (client); marble dome as top-level `opal` with `alabaster` (night photo: honey clouds, no veins), day dome cloudier than the plain white photo; own `woodTone` (paler orange beech), beech `figure`; `light.spill 200`; no ceviz photo |
| sera | sera-sarjli-masa-lambasi | beyaz | **price list**, no finishes in Sanity (body all stone, `beyaz` changes nothing); 135 mm from the photo's proportions at base Ø112 vs catalogue p.25 H 150, Ø110/100 (its photo is equally squat; client); travertine base `stone` (greyer than Alis), alabaster dome with soft clouds, rust specks, faint veins; brass key `ring: "gold"`; no night photo; `light.spill 60` |
| azalya | azalya-sarjli-tuz-lambasi | beyaz | 150 mm, head Ø97, base Ø107 (catalogue p.34 + dimension photo, Ø100/110 labelled); a near-copy of Alis; sheet 95% 8.8 mm is the photo shot ~30° from above (proportions checked by hand on two photos); paler travertine `#e3d6bc`; brass key `ring: "gold"`; the seven metal finishes change nothing (client); `light.spill 800`; travertine pits larger than the kit's pores |
| lalin | lalin-sarjli-tuz-lambasi | siyah | `--cam-height 18`; re-extracted `--height 10`; Ø100 × 100 (catalogue p.34 + dimension photos); a white salt cup (bore Ø80) with a drop-in light puck (dark lid Ø64 in the finish, satin-nickel ring, opal dome) from the hand photos; the studio photos show a closed top (client); `stone.glow` with `up 8`, `light.closed`; studio white vs lifestyle pink salt (modelled white) |
| nergis | nergis-sarjli-tuz-lambasi | beyaz | re-extracted `--height 16.5`; 165 mm, lip Ø70, base Ø100 (catalogue p.34 + dimension photo agree); flower mouth Ø46, depth guessed; light module from below (hidden top-level `opal`); all stone, finishes change nothing (client); `stone.glow` `up 16`, `light.closed` |
| melia | melia-sarjli-tuz-lambasi | beyaz | `--slug sarjli-tuz-lambasi-melia` (upload by Sanity slug); re-extracted `--height 14`; 140 mm, Ø100, opening Ø70 per catalogue p.34 and the labelled photo, while the studio photos draw it squatter (Ø119 at 140; sheet 95% 7.3 mm, max 33.8 mm is a rim extraction artefact; client); top pocket floor and the module pocket below guessed; catalogue says "oluklu" (fluted) but every photo is smooth (modelled smooth); `stone.glow` `up 8`, `light.closed` |
| avior | avior-sarjli-masa-lambasi | gold | `--photo 785ff30b --shade krem`; rebuilt from zero (old `lamp` family); re-extracted `--height 19 --image 785ff30b`; 190 mm, shade Ø180 per the datasheet (photo Ø171 at the pleat edges); pleated paper cone (30 pleats, `tape: 0` zigzag hem, `fabric: "smooth"`, `pleats.shadow`), `optionColor` (krem/kirmizi); octagonal drum (`body.facets 8`), small corner ledges where it meets the round shoulder (kit gap); the 2027 catalogue shows a different, plain-shade Avior (H 180, head Ø80; client); no night photo |
| alderamin | alderamin-sarjli-masa-lambasi | gold | `--photo 1bc71dba --shade krem`; rebuilt from zero; 260 mm (datasheet); shade Ø167/72 and base Ø90 from 8 agreeing photos vs Ø190/100 stated (the datasheet's own drawing has the photos' proportions; client); 28 paper pleats `depth 1.8, depthTop 1.0`, `tape: 0`, `optionColor`; octagonal drum; the photo named "alderamin-gold" is bronze, and Sanity's `rose`/`kirmizi` variant photos point at it (client); V notches at the rims not drawn; no night photo |
| siena | siena-sarjli-masa-lambasi | eskitme | 250 mm (datasheet + catalogue p.29); shade Ø146, base Ø94 from the photo vs Ø130/100 stated (client); bowed pleated `shade.profile` with `profileTapes` (rolled tan tape), 72 pleats, `fabric: "smooth"`; brushed antique brass (`antique`, `brush 0.4`); base photographed from steeply above, judged by eye; open top rim sits ~4 mm lower in the photo; no night photo |
| avena | avena-kumas-sarjli-masa-lambasi | eskitme | `--photo f41fcca7`; 270 mm (catalogue + dimension photo, whose labels sit on a 10% stretched copy: either H ~245 or diameters ~8% over the stated; client); 28 paper pleats `depth 2.0, depthTop 1.1`, `tape: 0`, smooth, `pleats.shadow`; brushed antique brass `antique` (retuned brighter, client: is eskitme this look?); stem is one tube; white ring inside the top opening not modelled |
| ulger | ulger-sarjli-masa-lambasi | gold | `--cam-height 33`; 245 mm (datasheet); shade Ø124, base flange Ø108 vs 120/100 (client); 26 knife pleats, smooth satin, `ring` in the body finish with `lip`/`recess` (white disc sunk below an inward lip); touch key and port in no photo |
| levan | levan-kumas-sarjli-masa-lambasi | gold | `--photo 95cd5242` (the labelled dimension photo; its arrows make the sheet's fit numbers meaningless, the outline was checked by eye); 390 mm, shade Ø21/10 × 16, base Ø14 from that photo (catalogue's 125 mm is Dulcet's copied line); the main photos draw the shade 10–15% bigger (likely AI images; client); 48 pleats, `hem` 5 scallops `round 0.3`, gimp braid `cord.style "gimp"`, three brass ball feet (`foot.balls`), drop-in white module |
| arven | arven-ahsap-sarjli-masa-lambasi | kayin | `--photo c5d9a029 --cam-height 35`; re-extracted `--height 21.5 --image c5d9a029`; 215 mm, base Ø105, head Ø80 (catalogue p.31, dimension photo: hem Ø180; its 10 / 13.5 cm part labels don't fit its drawing); satin black base band (`siyah` fixed), beech drum + cone (Alba's pale beech tone and figure), 36-pleat paper accordion (`tape: 0`, smooth); shade top kept Ø80 although the studio photo reads ~3–4 mm narrower (shot from above); fit max 9.9 mm is the zigzag hem; glue seam in the beech not drawn (kit gap); night glow evenly on the cone (photo fades by mid-cone); no ceviz photo |
| ladin | ladin-ahsap-kumas-sarjli-masa-lambasi | kayin | no flags; 280 mm, base Ø105 (catalogue p.30, label); shade Ø18/8.4 × 10 from the label, lit studio and night photos: the main studio photo draws it ~Ø20 × 11, so the sheet's mean 2.6 / max 19 mm is that shade (client); own oak `woodTone`; black base and tube (`siyah` fixed to 8.9 cm); 28 paper pleats with V notches drawn by a negative `hem` (`scallops 28, drop -0.55`, commented); top rim spikes and the white holder ring not drawn |
| alpha | alpha-sarjli-masa-lambasi | gold | `--photo d00e4478 --shade kirmizi`; 250 mm, shade Ø121/84 × 130 (datasheet 250/120); base Ø95 vs 100 (template); body pinned to gold (`body.fixed`), shade follows the shade option (`optionColor` map: own kirmizi `#b4042c` and krem `#eddcc2`, SHADES pembe/mor); Sanity's kirmizi/pembe/krem/mor finishes turned into shade options (`link-models.mjs` `dropFinishes`), so it has no finish list; the "mor" photo is burgundy, not purple (client); fit 0.93, max 7.8 mm is the close camera's deep ellipses |
| dalia | dalia-porselen-sarjli-masa-lambasi | gold | `--slug dalia-sarjli-masa-lambasi-1-1 --photo c85c8fc5`; re-extracted `--height 29 --image c85c8fc5`; 290 mm (catalogue p.35, label; the label's body figures don't fit its drawing, client); porcelain `stone` zone with `print` stripes (8 crimson, share 0.467) on pink, brass cone collar in the finish; plain cone with 5-scallop `hem` and a crimson velvet `binding`; sheet max 27 mm is the review silhouette filling the scallop gaps; the night photo shows a straight brass collar (client) |
| lilia | lilia-kumas-porselen-sarjli-masa-lambasi | beyaz | price list, one photo (catalogue p.35, 308×395); 300 mm; body Ø110→99 (catalogue "base Ø120 / head Ø100", which match the shade top and body top instead, client); cream porcelain with a navy harlequin `print` (3 rows of 10), gold collar fixed (photo brass warmer, client), 48 knife pleats approximated by accordion pleats, navy velvet gimp top and bottom (photo is a looped scroll gimp); finish changes nothing; fit 0.52 |
| bagonvil | bagonvil-kumas-sarjli-masa-lambasi | gold | `--slug bagonvil-sarjli-masa-lambasi-1-1 --photo e6412c0a`; re-extracted `--height 45`; 450 mm, Ø250 (labelled photo; catalogue p.29 says H 600 for Zelal and Bagonvil, no photo fits it, client); 15-rib fabric lantern as a pleated profile shade with `pleats.ribs` (wire lines), gimp on the top rim only (`cord.bottom: false`), drop-in module as a hat in the finish with an opal dome; base disc in the finish; photos look AI-made and disagree (barrel vs capsule); the upward-scalloped bottom edge is not modelled; Zelal = this spec in red |

Kit features added on demand: `body.knurl` (knurled grip, Casares), `body.facets`/`hat.facets` (N-sided parts, Melma, Ezop), `shade.opal` and `hat.opal` (opal diffuser, Karo, Baro). `extract.py` trims compression halo from silhouettes (scores of lamps fitted before shift up to ~2%). Added 2026-11-13, all opt-in, the Defne guard passed each time: `body.fixed`/`hat.fixed` (zones in a fixed finish, optional `rough`; Zamora and Evora finials, Bene's dome), button `ring`/`centre` (Verona), `foot.rBottom`/`round` (Suma, Melma, Bella), `shade.profile` and `hat.opal.profile` (opal parts of any shape; Carina, Nade), top-level `opal` and `glass` (Furud), `topButton.finish`/`shape` (Carina), `body.brush`/`hat.brush` (Torino, Diya, Kuma, Bene) and `antique` (brushed antique brass for one finish; Vela, Gemini). How to use them is in the model-lamps brief. Later on 2026-11-13: `marble` (a veined stone print on one finish; Konra `beyaz`, Oxford `siyah`), `shade.alabaster` (cloudy alabaster in an opal shade, also at night; Carina) and `hat.inside` (a lit painted hat interior that replaces the LED disc; Bella). Added 2026-11-14: `glass.frost` (frosted translucent plastic; Wolf's button) and `opal.rough`/`tint` (a matte grey opal; Minkar). Waiter-call buttons need no `topButton`: hat profile, `hat.fixed` or a top-level `glass` cap (Sirius, Pollux, Menkent garson). Open kit gaps: the table below. Tiny grooves need every point marked as a corner, since `profileRuns` spaces points by run length. Added 2026-11-25 (Defne guard passed): a hat or body may lie wholly inside `fixed` zones (no hidden sliver needed), far copies draw fixed zones (one extra draw call per zone per copy), and `fixed[].brush` brushes a zone (Sümbül, Akasya, Orkide, Pera). Wood lamps with metal parts (Akasya, Sümbül, Maya, Mina, Orkide, Pera) keep the metal in fixed zones, since only the woods are listed finishes. `ahsap` is a wood entry in `finishes.ts` for the price-list wood lamps. `extract.py` and `review.py` find price-list products (`tools/data/ext/pricelist.json`) and pad their cropped photos; `--photo` takes the file name. New lamps have no datasheet: the 2027 catalogue (`arstar.com.tr/wp-content/uploads/2026/11/Lightdesign-sarjli-masa-lambasi-2027-katalog.pdf`, read with pdf.js) gives H, head Ø and base Ø, and many galleries have a labelled dimension photo. Added 2026-11-27 (Defne guard passed): `hat.grain` (a wood hat with its own grain field; Aran, Poyraz, Püren, Yosun, Alya) and `hat.led.wash.wood` (the glow under the hat on a wood body; Aran, Alba, Alya). Later the same day: top-level `woodTone` (a lamp's own `ceviz`/`kayin` colours and gloss, matched to its photos; five shared tones in the brief; Poyraz, Püren, Yosun, Alba, Alya, Aran, Açelya, Deren, Dora, Feza, Lupin, Beliz), `alabaster` on `opal`/`hat.opal` shells (Beliz) and the lamp height from the tallest part on shadeless lamps (Beliz's finial). Added 2026-11-30 (Defne guard passed each time): wood `figure` (oak streaks, pores and rays; beech flecks), `rays: "along"`, `mottle`, long `figure.rays` with their own angle and `ringPores` (Deren, Dora, Poyraz, Beliz, Açelya, Lotus, Pera, Alba, Aran, Alya); `shade.weave` (coarse basket shade) and `shade.capColor` (Kamelya, Lila); `stone` fixed zones with speckle, pores, `glow` (a body lit from inside) and `veins` incl. `style: "crackle"`, veins on opal shells, finer marble strands and `marble.specks` (Amore, Alis, Flora, Konra, Oxford); `variants` (a different spec per finish, the viewer rebuilds the lamp on a switch; Amore `ahsap`). Maya, Mina, Akasya got their own `woodTone`. Added 2026-11-30 later (Defne guard passed): `light.spill` (a desaturated fill on the parts under a lit dome, night only; Alis, Flora, Lera, Azalya, Sera, with lower `bounce`), `light.closed` (pool lights moved outside a closed glowing body, softened table highlight; Lalin, Nergis, Melia) and `stone.glow.up` (the inside glow also fades upward). Added 2026-11-30 night (Defne guard passed each time): the pleated shade (`shade.pleats` with `depthTop`, `jitter`, `shadow`; `tape: 0` bare zigzag rims; `tapeColor`, `tapeRoll`; `ring` with `lip`/`recess`; `hem` scallops with `round`; `cord` incl. `style: "gimp"`; `profileTapes` on bowed profiles; `fabric: "smooth"`; `optionColor` with kit-side shade colours `Shade3D.kit`, krem `#CEC89B`, kirmizi `#7A0412`), `body.foot.balls` (ball feet), and `window.shot` / `review.py --shade` (Avior, Alderamin, Siena, Avena, Ülger, Levan). Added 2026-12-01 (Defne guard passed): `stone.print` (a painted porcelain pattern, `harlequin` or `stripes`, drawn in the shader; Lilia, Dalia), `cord.fabric: "velvet"` (cords keep their colour by day) and `cord.style: "binding"` (a plump velvet band folded over the rim; Dalia), `cord.bottom: false`, `hem` on a plain cone (Dalia), `pleats.ribs` (dark wire lines on the ridges or valleys; Bagonvil), gimp bands on profile shades clamp to the rim, shade colours pembe and mor, and `optionColor` as a `{ slug: hex }` map for a lamp's own colours (Alpha). Also 2026-12-01 (Defne guard passed): softer, warmer metal reflection panels (see Pitfalls), `FixedFinish` `finish: "body"` with `byFinish` (a zone following the finish with per-finish exceptions; Caph's button), `body.spin` (radial highlight on spun flat tops; Kuma) and oak `figure.fleckColor` (Açelya).

**Product-specific details not yet in the kit** (kept as a list so they can become kit features if more lamps need them; rule: add to the kit when a lamp looks clearly wrong without it or it shows up on two lamps):

| Missing | Lamp | What it shows now |
| --- | --- | --- |
| Two-tone stem | Mensa | one colour; `body.fixed` can do it once the client confirms the brass stem |
| Radial highlight on spun flat discs | Kuma | the lid top reads plain (needs anisotropy, which was ruled out) |
| Ribbed clear glass | Dulcet, Mariner, Regulus Cam (upcoming) | `glass` is smooth |
| Button finish per finish (one finish overrides) | Caph | the button follows the finish, so siyah gets a black button where the photo shows nickel |
| Separate wood per part | Pera, Poyraz, Püren, Yosun, Aran, Lotus | night or second photos show a walnut hat on a beech body; the hat always takes the body's finish (its own grain exists now: `hat.grain`) |
| Occlusion in thin grooves | Sümbül | the groove renders light; painted with a fixed `siyah` zone instead |
| Irregular weave | Lila | `shade.weave` draws a perfectly regular grid; the photo's ribbons are frayed and uneven |
| Wood figure limits | Deren, Açelya, Beliz | Deren's hat is lighter than the photo's dark banded streaks; Açelya's flakes a little weak; `mottle` edges softer than the photos' patches |
| Travertine pits and blotches | Azalya, Sera | the kit's pores are 0.3–1 mm pinholes; the photos show 1–3 mm elongated pits and large darker blotches |
| Crystal-cell mottling in salt glow | Lalin, Nergis, Melia | the night glow is smooth; the (likely retouched) night photos show cells; faint crackle veins showed by day, so left out |
| Polygon-to-circle blend along a run | Avior, Alderamin | the octagonal drum meets the round shoulder over a tiny flat step, leaving small corner ledges in the 3/4 view |
| Rim notches on paper pleats | Alderamin, Avena | the valleys stop short of the rims in the photos (V notches at the edges); the kit folds right to the rim |
| Veins on Flora's dome | Flora | a little too many and too crisp by day against the photo's sparse soft veins |
| Glue seam in turned wood | Arven | every photo shows a dark vertical glue line in the beech; the kit can't draw it |
| Spiked top rim on paper pleats | Ladin | the photos show the pleat ridges standing up past the top rim; the kit cuts the rim flat (the bottom V notches use a negative `hem`) |
| Upward-scalloped bottom edge | Bagonvil (Zelal) | the night photo shows the fabric rising between the ribs at the bottom; `hem` only hangs arcs down |
| Looped scroll gimp | Lilia | the braid is drawn with the herringbone gimp tile |

Avior and Alderamin were rebuilt as kit lamps (2026-11-30); the first-generation `lamp` family (`proceduralLamp`, `pleatedShade`, `pleatTex`, the non-kit table scene branches, the `"lamp"` type) was deleted on 2026-12-01. Every table lamp is a kit lamp; luminaires (`kare`, `altigen`) are separate and currently linked to no product.

## Modelling decisions

- **Finishes are calibrated against the product photos** (`src/three/finishes.ts`): `bronz` `#966B55` polished copper-bronze metal; `gold` `#DFD898` pale lemon brass (Agena, Sirius, Evora, Pollux photos are warmer); `eskitme` `#8C8973`, metal 0.45, a satin olive taupe, which must stay at metal 0.5 or below or `build.ts` lights it as metal and it shines gold at night. `rose` `#EDC2C0` (2026-11-13: lighter and pinker so the render matches the hue and saturation of 17 rose photos; the room adds warmth and saturation); `gri` `#726E66`, metal 0.25, a satin flecked powder coat (Toledo grey photo). The kit's evening window light is neutral grey (it was blue-violet and turned white paint pink), and background copies reflect the room capture (they reflected a white studio and looked milky). Sanity swatch hexes are unchanged.
- **The datasheets' colour block is a template** (the same 8 colours in all 155 sheets, even Alderamin), so it says nothing about a product's real finishes; Sanity's lists come from the shop.
- **Kit:** `hat.led.wash` (opt-in) lights the body under the hat at night (Mimosa, Sirius). A powder-coat texture was tried and reverted: invisible at a scale that doesn't shimmer, hammered-looking above it.
- **Revalidate locally** with a signed body: see `.claude/skills/model-lamps/night.md`.
- **Open, next:**
  1. **Kit gaps, add when a lamp needs them:** the table under "Modelled lamps".
  2. **Finish questions for the client:** Pandora's warm brown paint and Mensa's glossy taupe aren't any listed finish; the datasheet's Bronz swatch is dark brown while the bronz photos show copper-bronze metal.

## Where things stand

Commits on `main`, pushed to GitHub; Yunus is connecting Vercel. Yunus works on one branch. On 2026-11-05 `.env.local` was removed from the whole history, which changed every commit hash and needed a force push; any other clone must be cloned again. Latest:
- Kit lamp batch of 2026-11-25: 12 lamps (6 metal, 6 wood, 3 of them price-list only), fixed-zone kit fixes, `ahsap` finish
- `af077b7` catalogue tabs grouped (top-level groups + subcategory chips), Armatürler home card, queue rebuilt
- `51c4553` 210 products added (new Light Design lamps, price-list items, armatures, outdoor), 2027 prices, 48/27 h battery facts
- `f6eadc2` and earlier: kit lamp batches (see `git log`)
- `44f9023` price switch and daily TCMB rate
- `47229d5` hero and Kelvin frames from the viewer, hero text stays still
- `0c6894e` restaurant scene polish
- `frekans-demo` on `master`: `be4997f` table for two and `rebake.py`, `8305156` lamp layers

**`.env.local` is git-ignored now.** Production values go in Vercel. In the local file only the Sanity values are real: `SANITY_WEBHOOK_SECRET`, the `SMTP_*` values and `CONTACT_FORM_TO` are still the template's, so the contact form can't send and the webhook secret is the public template value until they are replaced.

Yunus reviewed the inner pages, the home page section structure, the restaurant scene, the hero and Kelvin frames and the prices, and is happy with them. `tsc` and `eslint` on the changed files are clean at the last commit; `next build` was run before the first push. A contact form test is still to come.

## Direction Yunus set (keep to these)

- **The site speaks for the brand to its customers** (hotels, restaurants, cafés): general, concrete, plain. Not about one product, not like a demo, and headings never read like a user manual ("bir renk seçin…"). If an instruction is needed, it is a small note at most.
- **Premium, but it must sell products.** Luxury through restraint, yet visibly a product brand, not a generic corporate site.
- **Burgundy is for brand moments only:** header, footer, menus, the closing band. Content sits on paper (`--paper`, `--paper-2`); dark sections use warm near-black (`--paper-ink`).
- No eyebrow labels above headings. No `·` in UI strings. No icon-card grids. No numbers or statistics strip.
- **Defne is only the current showcase** because it was the demo's model. After everything is modelled, pick a better-looking product wherever it appears.
- No 3D section or "try in 3D" button on the home page.
- The hero fills the screen at any size, with no fixed pixel height.
- When he asks whether the work so far is done, judge only what has been built. Later phases in the plan are not defects.
- Do not change things he did not ask for. **The map stays as Google delivers it**, at its current frame size; he does not care about its cookies, so do not raise it.
- Hakkımızda is plain and does not mention Frekans.
- **The lamp sells the product: its quality is non-negotiable, on every product.** No effect may touch its pixels and no optimisation may lower its detail. Optimise the room instead, and say so if the product's rendering changes.
- **The camera's maximum distance stays at 2 m** (he likes seeing the room). Zoom-to-cursor was offered and declined for now.

## What was built

**Catalogue:**
- `Catalog.tsx` filters in the browser with History API URLs. Two rows (2026-11-25): text tabs with a sliding underline for the top-level groups (Şarjlı Ürünler, Armatürler, Dış Mekân), and the active group's subcategories as chips under them (wrap on desktop, scroll on phones, the current tab and chip scroll into view); sticky bar, expanding search, 24 cards at a time with auto-load, Turkish-aware matching in `src/lib/search.ts`.
- Header search reads a static index from `/api/search-index`.
- Cards: 5:6 frame, shimmer, optional `nightImage` with hover and light toggle (Defne, Avior, Alderamin, Capella only for now; render one per product while modelling).

**Product page:** configurator in photo mode, 3D where a model exists. The quantity field can be cleared while typing.

**Prices:**
- **Switch:** `siteSettings.priceMode`: `tl`, `usd` or `hidden`. With `hidden`, a product without a price, or no rate at all, the card shows no price and the product page shows its quote line.
- **Rate:** `/api/usd-rate` reads TCMB's USD forex selling rate from the public `today.xml`, no key needed. `Cache-Control` gives 6 hours on the CDN, background refresh, and the last good rate if TCMB fails. The route also keeps the rate in memory for 6 hours, for development, which has no CDN. It is only called in `tl` mode.
- **Why in the browser:** `PriceProvider` (inside `<main>`, `(site)/layout.tsx`) fetches once per visit and `usePrice` converts, so a new rate never regenerates pages. The line keeps its place while waiting (`.wait`). TL prices are therefore not in the HTML.
- **Display:** TL is rounded to the nearest 10; the total multiplies the rounded unit price. Label "Başlangıç fiyatı"; no VAT note for now. Card: the lowest price entered, on its own line. Product page: the head line, plus unit price and live total in the `Seçiminiz` card above the button, and the total on the phone bar's button. The chosen tier's price is used; if only the other tier has one, that one.

**Inner pages:**
- **Header and menus:** `HeaderNav.tsx` (mega menu, active only for links with `subLinks` in Studio, none entered yet), `MobileMenu.tsx` under 900 px. `--hdr` is 76 px (64 mobile). `/referanslar` links are stripped in `(site)/layout.tsx` while the switch is off.
- **PageHero:** takes its colours from the surface it sits on.
- **Hakkımızda:** plain text (`aboutPage.body`) beside the first photo of `aboutPage.featuredProduct`.
- **İletişim:** phone, e-mail and address in one plain list, WhatsApp button, underline form with KVKK consent, map iframe from `siteSettings.contactInfo.mapIframe` (an address search, so it opens at city level; replace it with the client's own embed if there is one).
- **Referanslar:** `reference` documents, `referencesPage` singleton, `MediaLightbox`. No detail pages. A file video without a poster shows its first frame; Studio requires a poster for Vimeo. Switch `siteSettings.referencesEnabled` is **off**: the route 404s and is out of nav and sitemap.
- **Blog:** paper, rows and reading layout. With no posts the page says "Henüz yazı yok". Yunus and Claude will add 5–6 posts together before launch.
- **Legal:** `legalPage` documents at `/kvkk` and `/cerez-politikasi`, linked in the footer.
- **404:** `src/components/notfound/NotFoundScene.tsx`, outside the `(site)` layout.

**Home page, in order** (`src/app/(site)/page.tsx`, inside `.home-flow`, which scopes the tighter spacing):
1. **Hero** (`Hero.tsx`): full screen, pre-rendered frames, Kelvin and level controls stay.
2. **Category cards** (`CategoryCards.tsx`): one large and two small, height follows the screen, automatic model count and names (a group category such as Armatürler lists its subcategories instead). Editable in `homePage.categoryCards` (title, category, image).
3. **Lamp spotlight** (`LampSpotlight.tsx`, `.spot-*`): names, lit lamp, details side by side within one screen. `homePage.spotlightProducts`; only products with a `nightImage`. The line under the lamp falls back to the Malzeme spec or the description while `summary` is empty.
4. **Products** (`Collection.tsx`): 4 columns, sticky tab bar only within the section. `homePage.productTabs`: Mantar, Abajurlu, Cam ve Şeffaf, Metal, 8 products each.
5. **Materials** (`MaterialStrip.tsx`, `.ms-*`): swatches from `finish` documents, a click shows up to 4 products in that finish. Self-contained: to remove, delete the component, `homeMaterialsQuery`, its fetch and JSX in `page.tsx`, the CSS block, the `MaterialFinish` type and the `materialTitle` / `materialText` fields.
6. **Kelvin guide** (`KelvinGuide.tsx`): dark, slider over six frames.
7. **References band** (`ReferencesBand.tsx`): first reference's cover, only when the switch is on. It needs a landscape cover; the two older samples are portrait.
8. **Latest posts** (`HomeBlog.tsx`): last 3, hidden when there are none.
9. **Üç adımda teklif** (`CtaBand.tsx`): the only burgundy band, steps from `homePage.ctaSteps`.

Revalidation: the home query and materials use the `home:products` tag, sent on any product, finish, shade or category save.

**Restaurant scene** (kit lamps; `src/three/scene/room.ts`, `table.ts`, `materials.ts`, `passes.ts`, `Viewer.ts`):
- **Lamp layers:** the background tables' light isn't in the mode maps. `lm-lamp-down` (pools) and `lm-lamp-up` (shade glow, half-size map on every device) are baked in white, added in the shader and follow the switch, level and Kelvin. Stored as square roots.
- **Drawing order (`FocusedRoomPass`, desktop only):** the room and the background lamps and glasses are drawn alone and blurred, then the table and product over them with normal antialiasing. Measured against no blur along one row across the shade's edge: the lamp's pixels identical, no halo. A depth of field as a post-process over the whole frame left a double contour around everything; don't go back to it. New things on the hero table are drawn sharp automatically; new things in the room's blurred part go in `roomParts`.
- **Glass:** blended, not `transmission` (that pass has no transparent objects in it, so the curtains vanished behind a glass). Reflects the probe, not the bulb. Curtains draw first (`renderOrder`).
- **Table:** 1.1 × 0.9 m centred on the lamp, two diners facing each other at the ends, where the chairs are. Other table lamps use the same place settings on their own table. The water tumbler is gone.
- **Background lamps:** `buildLamp(spec, far)` builds sparse copies. The hero lamp is full detail. The scene went from 1.42 M to about 353 k triangles.
- **Extras:** the first view settles onto the product over 1.8 s (not with reduced motion, stops on interaction); vignette and a sub-step dither on kit lamps only, no grain; other modes' maps load 3 s after the room; device pixel ratio capped at 2 on desktop, 1.5 on phones; a wine glass at every background place (`room.json` `glasses`).

**Room pipeline** (in `frekans-demo`): `blender -b room-src/room.blend --python tools/room/rebake.py`, about 10 minutes and no window needed, then `python tools/room/encode.py`, which writes the maps into `lumenx/public/3d/room`. `room.blend` is deliberately never saved: the script moves the table and chairs and thins the plants each run. It is the scripts used this session gathered into one and hasn't itself been run. The demo keeps its own older maps and `room.glb` in `assets/room`.

## Sanity state

- **Placeholders Yunus will go over:**
  - The second category card is Armatürler since 2026-11-25 (it was Aplik ve Lambaderler); its image is a jeweller-shop photo from the armature sources.
  - Card photos are temporary. The large card uses the uploaded hero render.
  - Night photos are 800×1000.
- **Prices (2026-11-25):** the sample 65/75 prices are gone. 143 Light Design products carry the 2027 price list (`tools/apply-prices.mjs`), the 15 price-list-only products theirs from `ext/pricelist.json`; armatures and outdoor fittings have no price (quote line). Products not in the list (Mira, Polaris, Suma, Arya, Bilham, Denep, Vega, Dubhe, Cam aplik, Avena, Ülger) have none. `siteSettings.priceMode` is `tl`. Rerunning `apply-prices.mjs` overwrites Studio price edits.
- **Check on the first Vercel deploy:** that `/api/usd-rate` reaches TCMB from Vercel's region (only tested from Turkey; TCMB took up to 9 s here).
- **Sample content to delete before launch:** `sample-reference-restoran`, `sample-reference-otel`, `sample-reference-kafe` (plus its uploaded `sample-*` images and `sample-reference.mp4`; keep the hero render while the category card uses it), `sample-post-sarjli-masa-lambasi-restoran`, `sample-category-rehber`.
- `info@lumenx.com` is a temporary address. It is also written into the KVKK and cookie texts, so a change must be made there too.
- The live cookie policy says there are no third-party cookies; leave it unless Yunus raises it.

## For Yunus or the client

- Add `reference`, `referencesPage` and `legalPage` to the webhook filter in the Sanity dashboard (README is already updated), and check that `aboutPage`, `contactPage` and the others are there.
- KVKK and cookie texts are templates and need a legal review.
- **Client questions** (the one list; Yunus asks them in one go. Every modelling batch adds its questions here; remove a line once answered):
  - Catalogue (2026-11-25):
    - Jeweller lighting (11 products): the client sent the link himself; confirm it belongs on a hotel and restaurant brand's site.
    - Left out on purpose: petrol-station poles, garden and car charging socket bollards, the custom-lettering and logo door-number lights. Confirm.
    - On the site but not in the 2027 list (prices cleared): Mira, Polaris, Suma, Arya, Bilham, Denep, Vega, Dubhe, Cam aplik. Discontinued? Remove or keep? (Aldebaran is in the list as "UMA" with its photo; priced –/105 as Aldebaran. Confirm the name.)
    - No price in the list: Avena, Ülger.
    - 15 products exist only in the price list, with its small photos and no specs (Albostan, Palermo, Svela, Sera, Neva, Hazer, Orkide, Lilia, Verda, Lara, Sena, Balsam, Hebe, Alpina, Aplik Şarj Modülü). Light Design's site links them to other products. Need real photos and dimensions.
    - Premium-only lamps (garson, wood, porcelain, salt, lanterns…): is Ekonomik really not offered? Their page still shows the Ekonomik/Premium switch when Light Design lists the charge option.
    - Konra and Oxford marble versions cost 95$ (Premium only) vs 58/75$ metal; the site shows the metal price.
    - Salt lamps (Lalin, Nergis, Melia, Azalya) look like white stone, not salt crystal; Light Design lists seven metal finishes on them, on Zambak and Manolya too. Real options?
    - Sera's dome: alabaster, onyx or stone? Vanda: floor lamp or small uplight? Alis "Mermer": the photo shows a sandy stone.
    - Outdoor fittings: the shop's page text and the datasheet drawings disagree on power on many products; conflicting values were left out (list in the import notes below). Real values per product?
    - Surface spots Dona, Dona-S, Scala: the source gives no power or lamp type.
  - General:
    - Garson Çağrı Butonu looks standalone but inherits the table-lamp spec table.
    - Plastica: the name suggests plastic, the source says aluminium/sheet steel.
    - Premium stations: the text says "aynı anda dokuz lamba" on all sizes; capacity was taken from the name.
    - "Türkiye'de üretiliyor" in `siteSettings.footerText`.
    - Finish hex and RAL values are the demo's estimates, and the home materials section shows RAL codes too.
    - Datasheets: most give "100mm Alt" for the base, which rarely matches the photo (Mona ~96, Mirach ~94, Mula 85, Neptun 91, Bene ~78, Vela 110, Furud ~121). Is it a template value? Real base diameters per product?
    - Photos: Verona's four lifestyle photos on Light Design are the Flos Bellhop (another brand's product). Several photo file names don't match their colour (Toledo, Carina; Kuma's eskitme variant is the rose photo).
    - Marble: Konra and Oxford show Mermer photos, but Sanity has no Mermer finish. The 3D puts the marble on Konra beyaz and Oxford siyah, so a plain white Konra or plain black Oxford never shows. Is Mermer a separate option (then it becomes its own finish), and do plain ones exist?
    - Waiter-call buttons (Sirius, Capella, Caph, Menkent, Pollux, Wolf garson): clear, frosted acrylic or metal? Do they light up when a waiter is called?
    - Lofen: the Krom photo shows another lamp (all chrome, big bowl, collars, no base disc). Do the black drum, stem, bowl and the white underside stay on every finish? The datasheet render differs (black finial, narrower hat); which is current?
    - Lanterns: Azha, Bilham, Enif and Pico are frame lanterns with a candle; they need their own parts and stay in photo mode for now.
    - New lamps (2026-11-25 batch): no per-product datasheet exists (the PDFs return 404); sizes came from the 2027 catalogue and the labelled dimension photos, whose own figures often don't add up. Datasheets and lumen values for Bahar, Aster, Astra, Süsen, Akasya, Sümbül, Maya, Mina, Pera?
    - Price-list lamps Albostan, Palermo, Orkide are modelled from one small photo: the hat undersides, ports and touch keys are guessed. Real photos, including the underside and a night photo.
    - Wood lamps Akasya, Sümbül, Maya, Mina, Pera: no photo shows the kayın version. Does the metal stay the same on kayın?
    - Batch 2026-11-30: Kamelya, Lila and Flora show only one wood each (what does the other finish look like?); Kamelya's shade top: open or closed by a white disc? Amore: which body ships with each finish (modelled marble on the six metals, the all-wood casting on Ahşap); is the black Metal casting sold, and under which finish; is the marble body translucent resin with a dipped print; is the wood casting also 300 mm? Alis: will the sand stone base exist in other colours, given beyaz is the only finish? The Configurator keeps the Ahşap finish and the Gövde "Ahşap" option in step (an option value equal to a finish name is one choice).
    - Wood lamps Açelya, Deren, Dora, Feza, Lupin, Beliz (2026-11-27, second batch): the photos are shared by both variants and show stained oak in several tones; the models give each lamp's photo tone to `ceviz` (red-brown, golden-brown, mid-brown) or `kayin` (pale honey). What do the real Ceviz and Kayın look like per lamp? Beliz's text says "alüminyum gövde" but the body is wood.
    - Wood lamps Poyraz, Püren, Yosun, Alba, Alya, Aran (2026-11-27): no datasheets; sizes from the 2027 catalogue and the labelled dimension photos. Poyraz and Alya use the same photos for both Ceviz and Kayın: which stain is which, and what does the other look like?
    - Batch 2026-11-30 (stone and salt): Sera's catalogue H 150 / Ø110 vs its photo's proportions (modelled 135 mm at base Ø112); Lera's studio photo gives drum Ø101 / dome Ø93.5 at the stated 150 mm vs 110/100 (or is it ~164 mm tall?); Melia's studio photos are squatter than the stated 140 × Ø100 (modelled to the labels); Lalin: closed salt top (studio photos) or an open cup with a drop-in puck (hand photos; modelled the cup), white or pink salt, lid colour = the finish?; Nergis: how deep is the flower mouth?; Melia: the catalogue says "oluklu yüzey" but every photo is smooth; Azalya vs Alis: two products or one (150/Ø110 vs 145/Ø115)?; Lera: no ceviz photo.
    - Batch 2026-12-01 (fabric, porcelain): Arven: is there a ceviz photo, and are the dimension photo's 10 / 13.5 cm the shade and body lengths? Ladin: shade Ø18/8 × 10 (label) or ~Ø20 × 11 (main studio photo)? Alpha: kirmizi/pembe/krem/mor are shades, not body colours (relinked as shade options); which metal finishes does the base come in (the datasheet lists eight, every photo is gold), and is "mor" the burgundy in the photo or the purple swatch? Dalia: the label's porcelain H 12 / Ø12 and holder 5 cm vs the drawing's ~10 / ~11 / 3; cone or straight brass collar (the night photo differs)? Lilia: one small photo only; real photos and a night photo, body Ø110 vs "Ø120", is the collar a warmer brass than our gold? Bagonvil and Zelal: H 450 (labelled photo) or 600 (catalogue)? Which part follows the finish, the base disc, the module top or both?
    - Batch 2026-11-30 (fabric): Avior: the 2027 catalogue shows a plain linen cone (H 180, head Ø80) while every gallery photo and the datasheet (190/180) show the pleated paper lamp (modelled the gallery one); which is current? Alderamin, Siena, Ülger, Avena: photo diameters vs stated (Alderamin Ø167 vs 190 at 260 mm; Siena shade Ø146 vs 130; Ülger Ø124/108 vs 120/100; Avena's labels need H ~245); Levan: real height and shade size (the labelled photo says 39 cm, the main photos draw a bigger shade; the catalogue repeats Dulcet's 125 mm); Alderamin's Sanity variant photos (`rose`, `kirmizi` point at a bronze photo with the krem shade); Avena, Siena: is the brushed antique brass "eskitme"?
  - Colours (photo shows a colour no listed finish matches, or a doubtful one; the model uses the nearest):
    - Mira: glossy red-brown paint (modelled bronz).
    - Mona: dark warm brown-grey satin paint (modelled eskitme).
    - Pandora: warm brown satin paint (modelled eskitme).
    - Hint: dark olive, between siyah and eskitme (modelled siyah).
    - Mirach: darker, more mirror-like brass than our gold; is it gold?
    - Melma: is the only photo rose or bronz? The datasheet's bronze render is much darker.
    - Evora: the `evora-krom` photo looks like satin nickel; which is it?
    - Polaris: dark bottle-green satin paint (modelled siyah).
    - Rigel: the `gumus` photo looks like satin nickel; is gümüş = satine-nikel?
    - Oxford: the Mermer photo has a thicker hat and a wider neck than the white one; is it the same body?
    - Rose: the rose photos vary by about ±3° in hue (Kuma, Mula more copper; Sirius, Minkar pinker). Is there one rose tone?
    - Gri: the Toledo grey looks like a flecked metallic powder coat; is "Gri" textured?
    - Minkar: is the dome an opal diffuser that glows, or painted; white or grey? The "gold" photo is deeper brass than gold. Datasheets say ABS / N66, the shop aluminium.
    - Navi: the "navi-gold" photo is rose; "navi-bronz" is dark brown, not the copper-bronze of other bronz photos.
    - Wolf: is the only photo gold or bronz?
    - Menkent: is the hat's top face a separate silver part?
    - Caph: does the gold version have an extra neck bead, and is the black lamp's button nickel?
    - Mensa: photo is two-tone (brass stem, glossy taupe body); is that a standard option?
    - Verona: the main photo is sage green; is there a green finish? (modelled beyaz, which the other photos show)
    - Vela: the photo is brushed antique brass; is that this lamp's "eskitme"? (modelled so)
    - Bene: does the dome stay white on every finish, and is it painted metal or opal (an opal dome would glow at night)?
    - Nade: do the other finishes keep the white bowl?
    - Evora: the chrome finial is modelled on every finish, but the gold photo shows a gold one.
    - Zamora: the krem photo has a thinner stem; is it the same model?
    - Toledo: the chrome photo shows a different stem fitting at the base (a nut and a cone) from the other six.
    - Akasya: the metal is copper in the catalogue, the night photo and one studio photo, brass in the other studio and the dimension photo. Which, and is the metal a separate option? (modelled copper `rose`)
    - Sümbül: satin nickel in the studio photo, brass-looking in the restaurant photo; is there a brass option?
    - Pera, Püren, Yosun, Aran, Poyraz: night or second photos show a walnut hat on a beech body; is that a variant?
    - Beliz: the night photo shows a wooden finial on a lighter wood; every other photo shows brass (modelled brass). Deren: the night photo's hat is narrower and dark; a different hat?
    - Poyraz: is the touch disc copper or brass (photos differ)? Püren: is the top key brass while the rest of the metal is copper? Alya, Aran, Alba: brass disc or key on top (modelled `gold`).
    - Süsen: the drum under the hat glows white in the lit photos but is copper in the unlit one; is it an opal diffuser? (modelled opal)
    - Bahar: the brass is warmer and deeper than our gold; same finish?
    - Orkide: is the metal copper only? (modelled bronz)
  - Dimensions (photo vs datasheet; the models follow the photos):
    - Hat diameters: Aldebaran Ø222 vs 215, Aro Ø120 vs 115, Evora Ø127 vs 130, Heli Ø131 vs 120, Karo Ø186 vs 170, Konra Ø111 vs 130, Merle Ø183 vs 175, Mira Ø113.5 vs 120, Mula Ø111 vs 120, Verona Ø141 vs 120, Zamora Ø138 vs 130, Torino Ø125.5 vs 135, Vela Ø132 vs 120, Kuma Ø115 vs 130, Bene Ø106 vs 115, Bella Ø215 vs 200 (top Ø130 vs 120), Lofen Ø156 vs 200, Sirius garson Ø127 vs 120, Caph Ø126 vs 100 (base Ø121), Plastica Ø133 vs 120, Wolf Ø134 vs 130.
    - Base diameters: Nerio Ø95 vs 90, Navi Ø106 vs 100, Plastica Ø111 vs 100, Bahar ~Ø117 (studio photo) vs 100 (labels, catalogue; modelled 100), Albostan Ø92 vs 100, Orkide Ø85 vs 80. Palermo hat Ø174 vs 180.
    - New lamps, photo vs stated (catalogue / labelled photo): Aster base Ø105, hat Ø134 vs 100/120, hat height 60 vs 50; Astra hat Ø218, base Ø149 vs 210/140, base 6 vs 5 mm; Akasya body Ø85, hat Ø124 vs 70/120; Sümbül body Ø77.6, hat Ø72 vs 70/65 (or the height is ~172, not 190); Maya hat Ø100 (studio) vs 94 (night) vs 90 (label); Mina hat Ø85 vs 80 (label) vs 60 (catalogue); Pera body Ø71, hat Ø118 vs 65/110. 2026-11-27: Poyraz hat Ø95, foot Ø58 vs Ø90/90; Püren egg Ø75.5, hat Ø85 vs 80/90 (or ~205 mm tall); Yosun body Ø77, hat Ø111 vs 65/95; Alba base Ø95 vs 85; Alya hat Ø93, base Ø66 vs 85/60 (or ~170 mm tall); Aran base Ø70, hat Ø134 (top Ø72) vs 60/115 (65). Açelya hat 26 mm tall vs 22; Deren hat Ø105 vs 95; Dora hat Ø107/88, bead Ø85 vs 95/80, 80; Feza body Ø72, hat Ø111.5 × 27 vs 65, 95 × 20; Lupin hat Ø195 × 73.5, base Ø90 vs 180 × 65, 65; Beliz body Ø68, bell Ø103, finial Ø36 vs 65/100/30. 2026-11-30: Kamelya body 13.3 + shade 11.7 cm, Ø68 vs 15 + 10, Ø65; Lila bulb Ø73, shade Ø102 vs base Ø50, head Ø85; Lotus hat Ø136, base Ø69 vs Ø100/65 (swapped?); Alis Ø107 base at 145 mm vs Ø115; Flora drum Ø113, dome Ø104 vs 110/100.
    - Süsen: catalogue and label say H 200 mm, but the labelled parts add up to 240 and every drawing shows ~240 (modelled 240).
    - Torino: is the 160 mm height with or without the knob? Is the black base a separate rubber foot?
    - Carina: bell Ø~107 (gold photos) or ~100 (chrome, rose, satin photos and datasheet)? The datasheet shows an older version.
    - Furud: datasheet Ø40 tube and Ø110 base vs ~35 and ~121 in the photos and drawing.
    - Bella: LED housing under the hat Ø116 in the night photo vs ~60 in the drawing.
    - Hint: the photo is the Uzun variant; its height (modelled 230 mm) is unknown, the datasheet is the Kısa (175 mm).
    - Tole: datasheet height 126 mm; photo proportions give 247.5 mm.
    - Mirach and Polaris: what is the datasheet's "50mm"? Matches nothing on either lamp.
    - Heli: drawing ratio disagrees with the datasheet's 120×280.

## Pitfalls

- **`next dev` can keep serving old CSS, even without a restart.** Turbopack's cache held a stale `components.css` while the HTML was new, so new class names had no rules and a `fill` image spread over the whole page. In the sixth session it stopped picking up edits while running, and the price block looked broken. Stop it and `rm -rf .next` before starting again. To check, fetch the stylesheet from the running server and look for the new class. The server may be Yunus's own: Claude's attempt to kill one it hadn't started was refused, so ask Yunus to restart it.
- **TCMB can take 3–9 seconds to answer,** and sometimes more: keep the route's timeout generous. Send plain requests; don't try to look like a browser.
- **CSS class names are global.** A new section's class can pick up rules left by an old component: check for the name in `components.css` first.
- **GROQ:** a filter after a projection returns `null` items. Use `products[defined(@->slug.current)]->{...}`, not `products[]->{...}[defined(slug.current)]`.
- **framer-motion 12:** `useTransform(scrollValue, [range], [values])` driving opacity or scale is handed to a native ScrollTimeline that ignores the `useScroll` target and offsets. Pass a function instead.
- **Glow elements that pass the viewport** widen the page on phones and the fixed header with it. Use `overflow-x: clip` on the section; `hidden` breaks sticky.
- **three.js `compileAsync`** throws if a material it waits for is disposed. `Viewer.compile()` does its own polling for that reason; keep it.
- **`preview_stop` can leave `next dev` running** on 3000. It then holds `.next/dev/lock`. Kill the process on the port.
- **An open tab can keep showing an old room map after a rebake**, combined with the new `room.json` scale: the view gets dark and old light seems to remain. Open a new tab before judging a bake.
- **The Browser pane must be on show for the viewer.** The page waits on `requestAnimationFrame`, which stops in a hidden pane, so the scene seems stuck on "3D sahne hazırlanıyor".
- **`WebGLRenderTarget` options:** pass no `depthTexture` rather than `undefined`: `undefined` crashes `clone()` in `EffectComposer`. Test the phone path (`coarse`) too; a mobile preset set before a reload does it.
- **Browser and visual checks are allowed in this project without asking** (2026-11-07). Screenshots Yunus sends of full pages can show lazy images as empty.
- **`/dev-render` frames hide aliasing.** They average many samples, so judge edges on the real product page, or take a `samples: 1` shot for what a moving view shows. MSAA resolves before exposure and the knee, so 2x resolution with 8x MSAA still showed the same steps on a metal edge. Metal and painted bodies are therefore limited to 1.2 × white before the resolve (`brightnessLimited`), which leaves slight steps while moving. Once the view is still, `Viewer.refine` averages 16 shifted frames (8 on phones) after tone mapping, then draws nothing more. The camera's glide is cut below 40 px/s (`GLIDE_END`), since it took most of the wait: a hard flick went from 1.7 s to 0.75 s until sharp.
- **Reflection panels on metal lamps** (`Viewer.reflectionCards`; since 2026-12-01 late every kit lamp except a wood body under a glowing shade, so wooden-hat lamps and metal/stone/paint lamps under a shade too; Defne and the other wood shade lamps keep none) exist only in the probe capture and stop just over the horizon. Higher, they turn flat tops white. Since 2026-12-01 they are soft gaussian strips added over the room (not covering it) in the lamp-lit room's warm tint (`CARD_*` constants: level 1.8 / 0.6 / 0.3 by day / evening / night, was a flat 2.4 / 0.8 / 0.4 slab): the hard near-white bands looked like a studio in the restaurant; without any panels the metal goes dull brown. A dated side effect: views of the same lamp in another order of `window.shot` calls can differ (the room bake depends on the mode the lamp was opened in), so compare before/after renders from the same fresh-page sequence. In the lamp-lit modes the strips' tint follows the finish's sRGB saturation (grey metals near the day's cream, gold/bronze/eskitme/rose the warm one), and grey finishes take out up to 70 % of the reflections' colour (`KitLamp.setNeutral`, `METAL_NEUTRAL`): chrome read copper on Casares' evening product page. A lamp's spec can scale the strips (`reflections`, Avior/Alderamin 3): flat facets reflect one direction each and miss most strips, and still read orange in the 3/4 evening view (the lit table), which an environment at infinity can't give the photos' soft gradients. Three's `anisotropy` was tried for spun plating and made the metal look like plastic, with radial streaks on the base; don't go back to it (spun flat tops use `body.spin` instead).

## Running it locally

```bash
rm -rf .next
npm run dev
```

Every Sanity fetch is cached until the webhook invalidates its tags, and the webhook is not set up yet. Without restarting, a signed local webhook clears a cache; change `_type` as needed (`productCategory` for products, `navigation` or `siteSettings` for the layout, `homePage`, `aboutPage`, `contactPage`):

```bash
node --no-warnings --env-file=.env.local -e "const{encodeSignatureHeader}=require('@sanity/webhook');(async()=>{const body=JSON.stringify({_type:'productCategory',operation:'update'});const sig=await encodeSignatureHeader(body,Date.now(),process.env.SANITY_WEBHOOK_SECRET);const r=await fetch('http://localhost:3000/api/revalidate',{method:'POST',headers:{'content-type':'application/json','sanity-webhook-signature':sig},body});console.log(r.status)})()"
```

Scripts (all `node --no-warnings --env-file=.env.local tools/<script>`): `scrape-lightdesign.mjs [--add]` (`--add` keeps existing entries and appends new products; without it the file is rewritten and the copy keys may break), `import-lightdesign.mjs [--dry] [--overwrite]`, `link-models.mjs`, `seed-content.mjs`, `apply-copy.mjs [--dry]` (copy from `product-copy.mjs` + `copy-new-a/b.mjs`), `apply-prices.mjs [--dry]`, `import-external.mjs [--dry] [--overwrite] [--prune] [--only <file>]` (the non-Light Design products in `tools/data/ext/*.json`; `--prune` deletes external products no longer in any file), `scrape-ext-*.mjs` (raw facts only; the curated `ext/*.json` are edited by hand, not regenerated). After `import-lightdesign.mjs --overwrite`, rerun `link-models.mjs`, `apply-copy.mjs` and `apply-prices.mjs`. After removing images from an external product, delete the unreferenced `source.name == "ext"` assets. `seed-about-contact.mjs` matches the schema but was not run; `aboutPage`, `contactPage` and `homePage` were patched directly.

## Smaller leftovers

- Missing finish photos (Yunus generates them with AI).
- Kelvin options on products follow the category default (single 2700 K).
- `.catalog .sec-head h1` in `components.css` is unused.
- Restaurant scene: the armature (luminaire) scene wasn't checked after the viewer changes, as no product page opens it. Tiny glints beside a glass's foot on the table at some angles, and a small bright fleck on a plant leaf by day seen from very close, were left alone.
- `frekans-demo/room-src/lm/pre-split/` (about 200 MB, gitignored) is an old bake backup; it can be deleted.

## 3D: notes for the architecture review

To go through when the modelling discussion starts, since the refactor target (metal kit lamps) depends on it.

1. **Viewer and scene builders are coupled.** Scene functions write into the viewer's public mutable fields. Cleaner: each family implements `build(ctx) → { lights, emitters, reflectors, probe, camera, applyState(s) }`, the viewer only orchestrates.
2. **Three lamp code paths.** Kit lamps are data-driven; Avior, Alderamin, Capella are hard-coded with older lighting. Keep as legacy until remodelled, or convert to kit specs.
3. **Done:** the kit takes optional parts and metal or painted bodies.
4. **One room, one family.** The restaurant room is tied to `family === "kit"`; it should be a property of the model or category.
5. **3D params keyed by finish slug in code** (`src/three/finishes.ts`). Renaming a slug in Studio silently falls back. Store params on the `finish` doc, or validate slugs at build time.
6. **State diffing** via `JSON.stringify(state)`; an explicit `visualKey` would be clearer if state grows.
7. **Unused:** luminaire family, `hero`/`card` scene variants.
8. **No render regression check.** A dev-only snapshot page like the demo's `tools/viewer-test.html` would make refactors checkable.

Decided 2026-11-07: no Viewer refactor unless it actually slows the work. (2) goes away as the old lamps are rebuilt from zero. Add a simple night render per product to the modelling routine (for the cards' light toggle and the home spotlight).

`three@0.169.0` stays pinned exactly (the kit patches shader chunks by string).
