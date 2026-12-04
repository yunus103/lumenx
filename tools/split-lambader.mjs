// Splits the old "Aplik ve Lambader" category into "Aplik" and "Lambader" (both under Şarjlı Ürünler), moves the
// large charging lanterns (40 cm and taller) from the table lamps to Lambader, and writes the category spec tables
// of the charging categories (CATEGORY_SPECS in tools/data/product-copy.mjs) without touching product texts, as
// tools/apply-copy.mjs would. The moved products' own spec rows are rewritten from their source (the copy files or
// tools/data/ext/pricelist.json). The old category is deleted once nothing references it.
// Rerunnable: categories are created if missing, the rest is set to the same values.
// Usage: node --env-file=.env.local tools/split-lambader.mjs [--dry]
import fs from "node:fs";
import { createClient } from "@sanity/client";
import { CATEGORY_SPECS, COPY as BASE } from "./data/product-copy.mjs";
import { COPY as NEW_A } from "./data/copy-new-a.mjs";
import { COPY as NEW_B } from "./data/copy-new-b.mjs";

const DRY = process.argv.includes("--dry");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
  perspective: "published",
});

const OLD = "productCategory-aplik-ve-lambader";
const ROOT = "productCategory-sarjli-urunler";
// same order as tools/import-lightdesign.mjs CATEGORIES
const NEW_CATEGORIES = [
  { slug: "lambader", title: "Lambader", order: 3 },
  { slug: "aplik", title: "Aplik", order: 4 },
];
const STATIONS = { id: "productCategory-sarj-istasyonlari", order: 5 };
// kit model heights: Azha 66 cm (large), Enif 50 with the bail, Bilham 50, Bagonvil 45, Zelal 45
const LARGE_LANTERNS = [
  "azha-sarjli-masa-lambasi",
  "enif-sarjli-masa-lambasi",
  "bilham-sarjli-masa-lambasi",
  "bagonvil-kumas-sarjli-masa-lambasi",
  "zelal-kumas-sarjli-masa-lambasi",
];
// category tables written here; sarj-istasyonlari's is empty and stays as it is
const SPEC_CATEGORIES = ["sarjli-masa-lambasi", "garson-cagirma", "aplik", "lambader"];

const rows = (specs) => specs.map(([label, value], i) => ({ _type: "specRow", _key: `s${i}`, label, value }));
const ref = (_ref) => ({ _type: "reference", _ref });

// product spec rows by Sanity id: the copy is keyed by the Light Design slug (ids product-ld-<ikas id>), the price
// list items by key (ids product-ext-<key>)
const COPY = { ...BASE, ...NEW_A, ...NEW_B };
const source = JSON.parse(fs.readFileSync(new URL("./data/lightdesign.json", import.meta.url), "utf8"));
const specsById = new Map();
for (const p of source.products ?? source) if (COPY[p.slug]) specsById.set(`product-ld-${p.id}`, COPY[p.slug].specs ?? []);
const pricelist = JSON.parse(fs.readFileSync(new URL("./data/ext/pricelist.json", import.meta.url), "utf8"));
for (const p of pricelist.products ?? pricelist) specsById.set(`product-ext-${p.key}`, p.specs ?? []);

const products = await client.fetch(
  `*[_type == "product" && (category._ref == $old || slug.current in $large || category->slug.current in ["aplik", "lambader"])]{
    _id, name, "slug": slug.current, "category": category._ref
  }`,
  { old: OLD, large: LARGE_LANTERNS }
);

const target = (p) => {
  if (LARGE_LANTERNS.includes(p.slug) || /lambader/i.test(p.name)) return "lambader";
  if (/aplik/i.test(p.name)) return "aplik";
  throw new Error(`no category for ${p.name}`);
};

const tx = client.transaction();
for (const c of NEW_CATEGORIES) {
  tx.createIfNotExists({
    _id: `productCategory-${c.slug}`,
    _type: "productCategory",
    title: c.title,
    slug: { _type: "slug", current: c.slug },
    parent: ref(ROOT),
    order: c.order,
    kelvinOptions: [2700],
  });
}
tx.patch(STATIONS.id, (p) => p.set({ order: STATIONS.order }));
for (const slug of SPEC_CATEGORIES) tx.patch(`productCategory-${slug}`, (p) => p.set({ defaultSpecs: rows(CATEGORY_SPECS[slug]) }));

const moves = [];
for (const p of products) {
  const cat = target(p);
  const set = { category: ref(`productCategory-${cat}`) };
  if (specsById.has(p._id)) set.specs = rows(specsById.get(p._id));
  else console.warn(`no source spec rows for ${p.name}; its specs are left as they are`);
  tx.patch(p._id, (q) => q.set(set));
  moves.push(`${cat.padEnd(8)} ${p.name}${p.category === `productCategory-${cat}` ? "" : "  (moved)"}`);
}

console.log(moves.sort().join("\n"));
if (DRY) {
  console.log(`dry run: ${products.length} products, ${SPEC_CATEGORIES.length} category tables`);
  process.exit(0);
}
await tx.commit({ visibility: "sync" });
console.log(`written: ${products.length} products, ${SPEC_CATEGORIES.length} category tables`);

// drafts count too: a draft still pointing at the old category would block its deletion
const left = await client.withConfig({ perspective: "raw" }).fetch(`*[references($old)]._id`, { old: OLD });
const exists = await client.fetch(`count(*[_id == $old])`, { old: OLD });
if (!exists) console.log("old category already gone");
else if (left.length) console.log(`old category kept, still referenced by: ${left.join(", ")}`);
else {
  await client.delete(OLD);
  console.log("old category deleted");
}
