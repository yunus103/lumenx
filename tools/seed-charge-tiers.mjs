// Fills the Premium / Ekonomik comparison of the productsPage singleton: texts and rows from the schema's
// initialValue (only where missing, so Studio edits survive), and the tiers' underside photos from
// tools/data/ai/charge-{premium,ekonomik}.webp when those files exist (replaced on every run; a missing file is
// skipped with a message, rerun once it is there).
// Usage: node --env-file=.env.local tools/seed-charge-tiers.mjs [--dry]
import fs from "node:fs";
import { createClient } from "@sanity/client";
import { productsPageType } from "../src/sanity/schemaTypes/singletons/productsPage.ts";

const DRY = process.argv.includes("--dry");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

const FIELDS = ["tiersTitle", "premiumTier", "ekonomikTier", "tierRows"];
const defaults = Object.fromEntries(
  productsPageType.fields.filter((f) => FIELDS.includes(f.name)).map((f) => [f.name, f.initialValue])
);

const PHOTOS = [
  { field: "premiumTier", file: "charge-premium.webp", alt: "Premium bataryalı lambanın alttan görünümü, şarj kaseti kontakları ile" },
  { field: "ekonomikTier", file: "charge-ekonomik.webp", alt: "Ekonomik bataryalı lambanın alttan görünümü, Type-C şarj girişi ile" },
];

const exists = await client.fetch(`count(*[_id == "productsPage"])`);
if (!exists) throw new Error("productsPage not in Sanity: run tools/seed-content.mjs first");

const images = {};
for (const { field, file, alt } of PHOTOS) {
  const path = new URL(`./data/ai/${file}`, import.meta.url);
  if (!fs.existsSync(path)) {
    console.log(`skipped ${field}.image: tools/data/ai/${file} not found`);
    continue;
  }
  if (DRY) {
    console.log(`would upload tools/data/ai/${file} to ${field}.image`);
    continue;
  }
  // identical files map to the same asset, so reruns don't pile up assets
  const asset = await client.assets.upload("image", fs.createReadStream(path), { filename: file });
  images[`${field}.image`] = { _type: "image", alt, asset: { _type: "reference", _ref: asset._id } };
  console.log(`uploaded ${file} → ${field}.image`);
}

if (DRY) {
  console.log(`dry run: would set if missing ${FIELDS.join(", ")}`);
} else {
  // two patches: within one patch Sanity applies set before setIfMissing, which would block the tier defaults
  const tx = client.transaction().patch("productsPage", (p) => p.setIfMissing(defaults));
  if (Object.keys(images).length) tx.patch("productsPage", (p) => p.set(images));
  await tx.commit();
  console.log(`written: ${FIELDS.join(", ")} (if missing)${Object.keys(images).length ? `, ${Object.keys(images).join(", ")}` : ""}`);
}
