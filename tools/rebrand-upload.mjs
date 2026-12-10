// Uploads the PDFs made by tools/rebrand-pdfs.py to Sanity and points the site at them.
//   node --no-warnings --env-file=.env.local tools/rebrand-upload.mjs datasheets <dir> [--dry]
//   node --no-warnings --env-file=.env.local tools/rebrand-upload.mjs catalog <file.pdf> [--dry]
// datasheets: <dir> holds the cleaned files under their source file names (the last segment of each product's
// datasheet url). Each is uploaded as <Product>-Teknik-Foy-<Premium|Ekonomik>.pdf and the entry's url becomes the
// asset url; titles and keys stay. A source url with no file in <dir> is dropped (the source returns 404 for them).
// Entries already on cdn.sanity.io are left alone, so the script can be re-run.
// catalog: uploads the price list and sets siteSettings.catalogPdf.
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";

const [mode, target, ...flags] = process.argv.slice(2);
const dry = flags.includes("--dry");
if (!["datasheets", "catalog"].includes(mode) || !target) throw new Error("usage: rebrand-upload.mjs datasheets <dir> | catalog <file.pdf> [--dry]");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

const TR = { ç: "c", ğ: "g", ı: "i", İ: "I", ö: "o", ş: "s", ü: "u", Ç: "C", Ğ: "G", Ö: "O", Ş: "S", Ü: "U" };
const ascii = (s) => s.replace(/[çğıİöşüÇĞÖŞÜ]/g, (c) => TR[c]);

function fileName(productName, title) {
  const base = ascii(productName.replace(/\s*(Şarjlı )?Masa Lambası$/, "")).trim().split(/\s+/).join("-");
  const variant = /ekonomik/i.test(title) ? "-Ekonomik" : /premium/i.test(title) ? "-Premium" : "";
  return `${base}-Teknik-Foy${variant}.pdf`;
}

async function upload(file, filename) {
  if (dry) return { _id: "dry", url: `(dry) ${filename}` };
  return client.assets.upload("file", createReadStream(file), { filename, contentType: "application/pdf" });
}

if (mode === "catalog") {
  const asset = await upload(target, path.basename(target));
  if (!dry) await client.patch("siteSettings").set({ catalogPdf: { _type: "file", asset: { _type: "reference", _ref: asset._id } } }).commit();
  console.log(`siteSettings.catalogPdf = ${asset.url}`);
} else {
  const products = await client.fetch(`*[_type == "product" && count(datasheets) > 0]{ _id, name, "slug": slug.current, datasheets }`);
  const changed = [];
  let uploaded = 0, dropped = 0;
  for (const p of products) {
    let dirty = false;
    const next = [];
    for (const d of p.datasheets) {
      if (d.url.startsWith("https://cdn.sanity.io/")) { next.push(d); continue; }
      const file = path.join(target, d.url.split("/").pop());
      if (!existsSync(file)) {
        console.log(`drop ${p.slug}: ${d.title} (${d.url.split("/").pop()} not in ${target})`);
        dropped++; dirty = true;
        continue;
      }
      const asset = await upload(file, fileName(p.name, d.title));
      next.push({ ...d, url: asset.url });
      uploaded++; dirty = true;
      console.log(`${p.slug}: ${d.title} -> ${asset.url}`);
    }
    if (!dirty) continue;
    if (!dry) await client.patch(p._id).set({ datasheets: next }).commit();
    changed.push(p.slug);
  }
  console.log(`${uploaded} uploaded, ${dropped} dropped, ${changed.length} products changed${dry ? " (dry)" : ""}`);
  console.log(`CHANGED ${JSON.stringify(changed)}`);
}
