# LUMENX: project brief

Read this first in every session. It holds the client, the agreed scope, the decisions taken so far and the plan. Update it when a decision changes.

## Client and brand

- **Client:** Frekans Elektrik Aydınlatma (Beyoğlu, İstanbul). The lead came from a Meta ad; the job was won with the 3D demo (see "Demo" below).
- **This site is the LUMENX brand**, a new, tidier brand of the same owner. It is a completely separate site from `frekanselektrikaydinlatma.com` (their WooCommerce store), which stays untouched. No redirects between them.
- **Products:** LUMENX products are manufactured by **Light Design** (`lightdesign.com.tr`), the owner's partner. Using Light Design's product photos and texts is approved; don't raise rights questions about it.
- **Buyers:** hotels, restaurants, cafés, luxury venues. They pick a body finish (with RAL code), a shade, a light colour (Kelvin), see it realistically in 3D, then send a quote request.
- **Tone from the client:** "Ağır olmasın, tık tık baksın, karar versin."
- **Contact (from the demo):** phone/WhatsApp 0552 700 02 34 (`905527000234`); address Bereketzade Mah. Okçumusa Cad. İpek Çıkmazı Sk. Alkan İş Hanı No:2 Kat:4 İç Kapı No:25, Beyoğlu / İstanbul. Email info@lumenx.com.tr (2026-12-10; the contact form sends from and to it via smtp.turkticaret.net). Legal: Frekans Elektrik Aydınlatma - İbrahim Karakaş, Beyoğlu Vergi Dairesi; the client's latest address omits "Okçumusa Cad." (used in the legal texts). Never publish the owner's TC number.

## Scope (from the signed offer, 27.10.2026)

- Pages: Ana Sayfa, Hakkımızda, Ürünler (catalogue filterable by category), Referanslar, Blog, İletişim.
- Product detail: photos, info, colour options; 3D model where modelled.
- Blog delivered ready for posts (no post content).
- Daily USD rate fetched automatically and used for prices.
- 3D: a realistic room (1–2 environments per product type), turn the product, change light and body colour on the model.
- **250 products, all modelled in 3D.** "Close to the photo, not identical" is in the offer.
  - **Revised with the client (2026-11-25):** about 300 products in the catalogue, of which only the table lamps are modelled (~150). Armatures, outdoor fittings, mosaic cubes and charging stations are photo-only unless the client asks for a specific one.
- Admin panel (Sanity) delivered so the client can update products and prices later; we upload all products initially.
- Hosting and maintenance free for year one. Deadline: roughly end of 2026.

## Decisions (2026-11-02)

- **Routes:** `/`, `/hakkimizda`, `/urunler`, `/urunler/[kategori]`, `/urun/[slug]`, `/referanslar`, `/blog`, `/blog/[slug]`, `/iletisim`, `/kvkk`, `/cerez-politikasi`, `/studio`. API: `/api/contact`, `/api/revalidate`, `/api/search-index`, `/api/usd-rate`. Development only (404 in production): `/dev-render`, which renders the home page's stills from the real viewer.
  - **Delete** the boilerplate's `/hizmetler` and `/projeler` (routes, schemas, queries, types, structure, revalidate config, webhook filter). This overrides the boilerplate's "never delete pages" rule for this project.
  - Product URLs are flat (`/urun/[slug]`) so a category change never breaks them; category pages exist for SEO ("şarjlı masa lambası").
- **Referanslar:** a page of images and videos of installations (`reference` documents, `referencesPage` singleton, no detail pages). A global switch in `siteSettings` (`referencesEnabled`, default off; on since 2026-12-18) hides it from navigation and the sitemap and makes the route return 404. A reference with a logo and no cover shows in a logo wall (2026-12-18: three logos, no photos yet). 2026-12-29: Hadra (Konya) and Kazbaşı İşin Ehli (Adana) added with covers and photos; no products linked yet.
- **Legal:** `legalPage` documents behind `/kvkk` and `/cerez-politikasi`, linked in the footer. The texts are templates until they get a legal review.
- **Prices:**
  - Loaded from the client's 2027 price list (2026-11-25); the client will revise them. Each product has an **Ekonomik and a Premium price in USD** (`priceUsd`, `premiumPriceUsd`); if only one is filled, only that one is shown. Products with a single price use `priceUsd`.
  - **The list decides the battery tiers (2026-12-10):** a lamp priced in one tier only is sold only in that tier (`chargeOnly`, no switch); both prices mean both tiers (`chargeOptions`).
  - Labelled "Başlangıç fiyatı"; the real price is negotiated in the quote. TL is converted with TCMB's USD forex selling rate and rounded to the nearest 10 TL. No VAT note for now.
  - **One global switch** in `siteSettings.priceMode` (not per product): TL, USD or no price.
  - **Rate:** `/api/usd-rate` reads TCMB's public XML; the CDN caches it for 6 hours and keeps the last good rate if TCMB fails. The browser converts, so a new rate never regenerates pages. With no rate at all, the TL mode shows no price.
- **Kelvin:** options per product, with a category default (all table lamps are 2700 K). With a single option, the existing Kelvin card shows that one value as info instead of three choices.
- **Product texts:** scraped texts get their obvious errors fixed (e.g. Light Design's Defne page says "aluminium body", it is wood) and are lightly rewritten so they don't duplicate Light Design word for word. Quick pass, not a copywriting project.
  - Where the original has product-specific prose, it is kept and edited: "Light Design", SEO keyword lists, slogans, FAQ blocks and spec lists removed, wrong materials fixed. About 2/3 of the originals are one shared template; those get a short text describing the product from its photo.
  - No facts beyond the source data and what the photo shows. Unclear points (e.g. the source's "1 kg" on every product) are confirmed with the client, not guessed.
  - Source of truth for the copy is `tools/data/product-copy.mjs`; `tools/apply-copy.mjs` writes it to Sanity (descriptions, product spec rows, option and name fixes, category spec tables). After this, Studio edits win: rerunning the script overwrites them. `import-lightdesign.mjs --overwrite` reverts the copy; rerun `apply-copy.mjs` after it.
- **Spec table:** a product shows its category's `defaultSpecs` merged with its own `specs` by label (`mergeSpecs` in `src/lib/catalog.ts`): a product row with the same label replaces the category row, new labels are appended. Products list only what differs (material, weight, dimensions); charging stations have an empty category table and list all their rows.
- **Products first, models later:** upload all products without 3D first, then model them one by one. A product without a model shows its photo gallery and configurator without the viewer.
- **3D data lives in code, catalogue data in Sanity:** a product has an optional `modelKey` string. Kit specs (profiles, grain, light tuning) are code in the repo, versioned in git, never edited by the client. Modelling a product = add its spec + fill `modelKey`.
- **Environment:** the existing restaurant room covers all table lamps. Floor lamps stand in a corner of the room and large lamps (lanterns ≥ 45 cm) on a console, never at a dining table (client, 2026-12-10). Armatures and outdoor fittings are photo-only (2026-11-25), so no outdoor kit or room is planned unless the client asks for a specific fitting.
- **Schemas:** singletons `homePage`, `aboutPage`, `contactPage`, `productsPage`, `referencesPage`, `blogPage`, `navigation`, `siteSettings`; documents `product`, `productCategory`, `finish`, `shade`, `reference`, `legalPage`, `blogPost`, `blogCategory`.
- **Catalogue schema (2026-11-02):** `product`, `productCategory` (a tree via `parent`, so a mega menu needs no schema change; URLs stay flat), shared `finish` (body colour with RAL; its slug is the 3D material key) and `shade`. Variant photos are keyed by finish (+ shade), the demo's `photoFor` logic; missing combinations fall back to the nearest photo, and Yunus fills gaps with AI-generated photos. Category holds the default Kelvin options and default spec table.
- **Light Design's separate "Ekonomik" listings** (charging stations, Ezop, Meissa, Pandora, Plastica) stay separate products.
- **Design:** the demo's design is ported as the starting point (header, hero, cards, Kelvin guide, quote drawer, configurator), not redesigned.
- **Quote list:** keep the demo's flow (localStorage list, sent as one prefilled WhatsApp message).
- **Webhook:** every new or removed `_type` must be reflected in `src/app/api/revalidate/route.ts`, the README's webhook filter, and the Sanity dashboard webhook (see CLAUDE.md "Adding Content Types").

## Product sources

- **Light Design (`lightdesign.com.tr`), all products.** Built on ikas (Next.js storefront).
  - `https://lightdesign.com.tr/products.xml` lists 106 product URLs → **104 unique products** (scraped 2026-11-02 into `tools/data/lightdesign.json`). Suffixes like `-3-3` are often the real URL, so dedupe is by ikas product id. Palermo redirects to Aldebaran; **Albostan** is in a redirect loop on their site and is missing. The descriptions are rewritten (see "Product texts" above).
  - Each product page embeds `<script id="__NEXT_DATA__">` with `props.pageProps.pageSpecificData`: name, description, `variantTypes` (e.g. "Renk": Ceviz / Kayın, with thumbnail image ids), categories (with path, e.g. Şarjlı Ürünler › Şarjlı Masa Lambası) and images on `cdn.myikas.com`. No HTML parsing needed.
  - **2026-11-25:** rescraped with `scrape-lightdesign.mjs --add` (keeps existing entries byte-identical, appends new ikas ids): 50 new products, 154 in total. Several sitemap URLs (palermo, balsam, hebe, alpina, neva, hazer, orkide, lilia) open *other* products (stale redirects) and Albostan still loops, so those come from the price list instead (below).
  - **2026-12-18:** rescraped with `--add`: İnci and Sim Kumaş imported; the other three new listings (Kamelya, Sera, Verda) duplicate products we have and are skipped (`DUPLICATE_LISTINGS` in `import-lightdesign.mjs`).
- **2027 price list (client, PDF):** every Light Design table lamp with its price. Prices are loaded from it (`tools/data/prices-2027.mjs`, `tools/apply-prices.mjs`; the client will update them later). The 15 items that exist only in the list are `tools/data/ext/pricelist.json`, with the list's small photos until the client sends real ones.
- **Other manufacturers (client's links, 2026-11-25):** spots, downlights, track, pendants, recessed, linear/profile, jeweller and outdoor fittings, sold as LUMENX products. **No source brand or shop code may appear anywhere** (names, texts, images, file names); component brands (Osram, Samsung) may. Variants (size, wattage, heads, height) are options on one product. One scraper per source (`tools/scrape-ext-*.mjs`) writes raw facts to `tools/data/ext-raw/`; the curated files `tools/data/ext/*.json` are the source of truth (hand-curated, not regenerated); `tools/import-external.mjs` imports them (contract in its header, brand check, `--dry`, `--overwrite`). Source keys are neutral letters (`a` spots/downlights/track, `m` pendants/recessed, `l` jeweller/profile, `b` outdoor, `p` price list). Their categories live under two new roots, Armatürler and Dış Mekân (`CATEGORIES` in the importer; two levels only, the catalogue counts a parent's direct children). Excluded by the client: petrol-station poles, socket bollards, custom-lettering and logo door-number lights.
- **Decorative chandeliers and wall lamps (client's photos, 2026-12-25):** 49 products under the root Dekoratif Aydınlatma (Avize, Aplik); the rechargeable wall lamps' category is now "Şarjlı Aplik". Photo only, no 3D; body, light and glass or shade colour are all made to order. The client's screenshots are never published: most photos were generated from them (Google Flow), a few are the client's own clean ones. `tools/data/decor-products.mjs` → `build-decor.mjs` → `tools/data/ext/d.json` (source `d`); `tools/setup-decor.mjs` creates the colours, category rename and menu link. The photos are in `tools/data/ext-images/d/` (not in git) and in Sanity.
- **Glass and outdoor additions (client, 2026-12-29):** 12 opal glass ceiling and wall lamps under Avize and Aplik (source `g`, `tools/data/build-glass.mjs`, sizes merged into options) and 95 outdoor fittings from the client's catalogue PDF and photo zip (source `n`, `tools/data/build-outdoor.mjs`), with four new outdoor categories (ceiling, ground and wall recessed, garden spots, floodlights). The outdoor build file is gitignored and stays on Yunus's machine; `n.json` is the source of truth. Where two sources disagree on the IP class, the lower one is used.
- **Frekans (`frekanselektrikaydinlatma.com`), some products.** WooCommerce; which ones is up to the client.
- **The rest** (to reach ~250) comes from the client's product list.
- **Import plan:** a Node script scrapes to JSON, downloads images, and imports into the single `production` dataset with `SANITY_API_WRITE_TOKEN` from `.env.local` (Editor rights; used only by scripts, never by the site). Idempotent: deterministic `_id`s from the source slug, so reruns update instead of duplicating.
- `.env.local` is not in git (removed from the history on 2026-11-05); production values live in Vercel's environment variables.

## Demo (the reference implementation)

- Local: `C:\PROJECTS\WebProject\frekans-demo` (own git history, `HANDOFF.md` there is the detailed 3D log: lighting recipe, room pipeline, dead ends). Hosted copy: `yaytech-demos` repo, `sites/lumenx/`.
- Static site, no framework: `index.html`, `css/style.css`, `js/*.js`, three.js 0.169 via importmap.
- **What carries over:**
  - Design language: `css/style.css` tokens and components (header, hero with lamp light switching, collection grid with hover-lit cards, Kelvin guide, quote drawer, footer).
  - 3D: `js/kit.js` (lamp builder and shaders), `js/kit-specs.js` (per-product specs), `js/viewer.js` (scenes, room, tone), `js/props.js` (cutlery).
  - Product configurator logic from `js/app.js`, catalogue tables from `js/data.js` (finishes `FIN`, shades `SHADE`, `RAL`, `KINFO`, specs, `kColor()`).
  - Room: `assets/room/` (`room.glb`, `room.json`, lightmaps, albedos as `-hi`/`-lo` WebP), `assets/tex/` (wood, linen, plaster), the Blender pipeline `tools/room/` (`room-src/` with the `.blend` is gitignored; backup in OneDrive `Yedek/frekans-demo/2026-10-30-room-pass2`).
  - Renders: `assets/renders/` (hero, Kelvin frames, cards, og) and the offline renderer `tools/render.html`.
- **Not to carry:** `pilot/` (stale), `assets/_snap`, `src/*.png` uploads, the hash router.
- **Design tokens (demo `:root`):** burgundy background `--ink #66142a` (`--ink-2 #561125`, `--ink-3 #4a0e1f`), text `--fg #f3eadf`, `--fg-2 #cdc2b6`, `--muted #b9aea5`, amber accent `--amber #e89d46` / `#f2b467`, wine `#63142a` / `#7a1b35`, paper band `#efe9e0` / `#e6ded2` with ink `#1e1517`, WhatsApp `#1a7f48`, radius 6px, wrap 1280px. Font: **Saira** (variable width, expanded and light for headings, echoing the wordmark). Dark site with one light paper band for the catalogue.
- **Brand assets:** `assets/brand/lumenx.svg`, `lumenx-light.svg`, `lumenx-mark.svg` (favicon).

## Porting notes

- **Done (2026-11-02):** tokens in `theme.css` (shadcn tokens mapped onto the palette), the demo's component CSS 1:1 in `components.css`, Saira via `next/font` (wdth axis), header (transparent over the home hero, solid elsewhere), footer, quote list (`QuoteProvider`: drawer, toast, localStorage `lumenx-quote`, WhatsApp text), home page (hero frames, collection, Kelvin guide, projects/stations, CTA band), `/urunler`, `/urunler/[kategori]`, `/urun/[slug]` with the configurator in photo mode (finish swatches + RAL card, shade, Kelvin, Ekonomik/Premium, other options, summary, mobile bar), specs, datasheets, related products.
- Hero and Kelvin renders, brand SVGs are static files in `public/` (not CMS content). Kelvin names/uses (`KINFO`) and the light-colour maths are code (`src/lib/light.ts`), like the RAL table.
- UI microcopy of the configurator and quote drawer stays in code; page texts and metadata come from Sanity (`homePage`, new `productsPage` singleton, `siteSettings.footerText`/`legalName`).
- `tools/seed-content.mjs` creates the singletons from the schemas' `initialValue` plus LUMENX's contact data and menus (create-if-missing).
- `product.chargeOptions` marks the 81 products with Light Design's Ekonomik/Premium option.
- **3D (ported 2026-11-02):** `three@0.169.0`, pinned exactly (the kit patches three's shader chunks by text). The engine is TypeScript under `src/three/`, imperative three.js with the demo's render pipeline unchanged (render on demand, `compileAsync`, shadows only after a build, probe capture, knee pass), not React Three Fiber:
  - `Viewer.ts` (renderer, composer, loop, camera, `open`/`apply`/`dispose`), `passes.ts`, `textures.ts`, `color.ts`, `geometry.ts`, `env.ts`.
  - `kit/` (`materials.ts` wood/fabric/liner/ring shaders, `build.ts` the turned lamp, `specs/` one file per lamp, loaded when its product opens), `scene/` (`table.ts`, `luminaire.ts`, `lamps.ts` kit + procedural lamps, `room.ts` baked restaurant, `tableware.ts`, `cutlery.ts`, `materials.ts`).
  - `models.ts` maps a `modelKey` to its family (kit, lamp, luminaire); `finishes.ts` maps finish/shade slugs to 3D materials (unknown finishes fall back by type). Both are pure data, usable during SSR.
  - React: `ProductViewer` (dynamic import, lifecycle, failure falls back to photos) and the configurator's controls (3D/Fotoğraf, Gündüz/Akşam/Gece, power, dimmer). `warmViewer` preloads engine and room when a product card is hovered with a mouse or focused by keyboard; never on touch or on page load.
  - Assets in `public/3d/` (room bake, textures, Draco decoder).
  - **Adding a model:** a turned lamp = a file in `kit/specs/` + `MODELS[key] = "kit"` + the product's `modelKey` (add it to `tools/link-models.mjs`).
- `tools/link-models.mjs` sets `modelKey` and shades on Defne (Keten), Avior and Alderamin (Krem, Kırmızı; Light Design lists these as Alderamin body colours, the demo has them as shades), Capella. Rerun it after an import with `--overwrite`.
- Kelvin options follow the category default (2700 K for table lamps); to offer 3000/4000 K like the demo, fill the product's Kelvin options in the Studio.
- Static 3D assets (room, textures) go in `public/` with the code; product photos go to Sanity.
- **3D asset cache (2026-12-05):** asset URLs go through `ASSETS = "/3d/v1"` (`src/three/env.ts`); `next.config.ts` rewrites the version away and serves it `immutable` for a year. Any change in `public/3d` must bump that version, or browsers keep the old file. The catalogue pages warm up the engine too, and a card hover/touch starts it; `linen-diff` loads only for lamps with a fabric shade; touch devices get `-lo` linen and plaster; shader error checks are off in production.
- The boilerplate's own section designs are placeholders; replacing them with the demo's design is expected.
- Keep the demo's performance work: one-step open with the room preloaded, `Viewer.compile()` with the composer target bound, shadows updated only after a build, touch devices get `-lo` maps and fewer samples.

## Modelling strategy

- Most products are rechargeable table lamps: turned shapes, so they fit the kit. One kit with optional parts (fabric shade or metal hat, wood or finish-coloured body) and shared materials, not one kit per material. The 5–10 minute target is unmeasured.
- Defne is the quality bar the client approved.
- All table lamps are 2700 K (Yunus, 2026-11-07), so their specs use 2700.
- Metal reads satin, as in the photos, not mirror-like: Yunus found the first roughness values (gold 0.17, chrome 0.05) too shiny.
- By eye from the first photos, of the 104: about 60 metal or painted turned lamps, 13 fabric or wood, 7 glass, 5 lanterns and Arya, 6 mosaic or marble, 13 charging stations and sconces. Order: metal, fabric, glass. The mosaic and marble ones, stations and sconces stay in photo mode until the rest is done.
- **Sources per product:** all its photos and its datasheet. Proportions come from the photos, absolute size from the datasheet's height (on Agena its diameters don't fit its own drawing). Photos look slightly down at the base, so the base's ground plane sits above the photo's lowest row: correct for that. Missing sizes come from similar products. The client is the last resort, only on a revision.
- **Datasheets:** 86 products have them. Since 2026-12-10 they are rebranded copies hosted on Sanity (Light Design logo replaced with LUMENX); the originals were on arstar.com.tr. The same goes for the 2027 price list (`siteSettings.catalogPdf`). No Light Design branding may appear in any file we publish.
- Capella, Avior and Alderamin are old demo models, rebuilt from zero with the kit; the `lamp` family goes when they are done.
- Next tools: a profile extractor (a plain threshold fits dark and metal lamps within about 1 mm on Defne, but white parts on the grey background and glass break it) and a review sheet of photo, day and night render per product. The sheet also gives the night image for the cards.
- Outdoor fittings and armatures: photo only (client, 2026-11-25). If one is ever modelled, a plain showroom scene is cheaper than baking new rooms.

## Plan

1. **Setup (Yunus):** repo from template (done: `yunus103/lumenx`), Sanity project + tokens in `.env.local`, Vercel project.
2. **Done:** scraper and import of the 104 Light Design products.
3. **Done:** design system port, header, footer, Sanity-driven home page; `/hizmetler` and `/projeler` removed.
4. **Done:** product schema, catalogue and detail pages, with the 3D viewer port.
5. **Done:** Hakkımızda, İletişim, Referanslar (switch), Blog styling, 404, KVKK / cookie pages.
6. **Done:** USD rate and prices with the global switch.
7. **Now: modelling in batches** with `/model-lamps` (queue in `.claude/skills/model-lamps/queue.md`). Done 2026-11-25: catalogue grown to ~315 products (Light Design rescrape, price-list items, armatures and outdoor fittings), 2027 prices, grouped catalogue tabs.
   - Done 2026-12-05: modelling finished (157 kit lamps), Premium vs Ekonomik section, Aplik / Lambader split, home category images, blog posts, legal texts (HANDOFF "Next up" 0).
8. **Right before launch:** full UI/UX audit, KVKK and cookie legal review, webhook, contact form test with real SMTP values, SEO, real-phone tests, admin panel guide for the client, removal of the sample content. Finish photos are Yunus's and have no rush.

## Open questions

- More product links may follow from the client.
- Domain for the LUMENX site.
- Which Frekans products to include.
