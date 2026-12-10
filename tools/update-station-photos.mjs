// Refreshes the charging-station photos (category sarj-istasyonlari) from the products' current Light Design pages.
// Each product's live gallery is read from its source page (__NEXT_DATA__, like scrape-lightdesign.mjs) and compared
// with the Sanity gallery by ikas image id and, where the ids differ, by perceptual hash: re-uploaded copies of the same
// photo count as unchanged. Changed galleries are replaced (existing array keys reused by position) and old assets
// nothing references any more are deleted. Products without a Light Design source are left alone.
// Usage: node --no-warnings --env-file=.env.local tools/update-station-photos.mjs [--dry] [--out <dir>]
// --out writes the old and new images of changed products there for a visual check.
import { createClient } from "@sanity/client";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : null;
const CDN = "https://cdn.myikas.com/images/8f38c025-b866-495f-a2cf-a6d9e04c83a1";
// dHash distance (of 64 bits) under which two images are the same photo.
const SAME = 6;

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

async function liveImages(url) {
  const html = await (await fetch(url)).text();
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if (!json) throw new Error(`no product data at ${url}`);
  const d = JSON.parse(json).props.pageProps.pageSpecificData;
  const images = [];
  for (const v of d.variants)
    for (const img of v.images)
      if (!images.some((i) => i.id === img.imageId))
        images.push({ id: img.imageId, fileName: img.fileName, url: `${CDN}/${img.imageId}/1080/${img.fileName || "image"}.webp` });
  return images;
}

const download = async (url) => Buffer.from(await (await fetch(url)).arrayBuffer());

// Flattened on white so transparent and opaque copies of a photo hash alike.
async function dHash(buffer) {
  const px = await sharp(buffer).flatten({ background: "#ffffff" }).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits = (bits << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
  return bits;
}

const distance = (a, b) => [...(a ^ b).toString(2)].filter((c) => c === "1").length;

const products = await client.fetch(
  `*[_type == "product" && category->slug.current == "sarj-istasyonlari" && source.name == "lightdesign"] | order(name asc){
    _id, name, "slug": slug.current, source, gallery[]{ _key, alt, "assetId": asset._ref, "sid": asset->source.id, "url": asset->url }
  }`
);

const changedSlugs = [];
const oldAssets = new Set();

for (const p of products) {
  const live = await liveImages(p.source.url);
  const current = p.gallery ?? [];
  if (live.length === current.length && live.every((img, i) => img.id === current[i].sid)) {
    console.log(`same ids   ${p.name}`);
    continue;
  }

  for (const img of live) img.buffer = await download(img.url);
  for (const g of current) g.buffer = await download(`${g.url}?w=1080`);
  for (const x of [...live, ...current]) x.hash = await dHash(x.buffer);
  const matches = live.map((img) => Math.min(...current.map((g) => distance(img.hash, g.hash))));
  const unchanged = live.length === current.length && matches.every((d) => d <= SAME);
  console.log(`${unchanged ? "same photo" : "CHANGED   "} ${p.name}: ${current.length} → ${live.length} images, nearest dHash ${matches.join(" ")}`);

  if (OUT && !unchanged) {
    const dir = path.join(OUT, p.slug);
    await mkdir(dir, { recursive: true });
    for (const [i, g] of current.entries()) await writeFile(path.join(dir, `old-${i}.webp`), g.buffer);
    for (const [i, img] of live.entries()) await writeFile(path.join(dir, `new-${i}.webp`), img.buffer);
  }
  if (unchanged || DRY) continue;

  const existing = await client.fetch(
    `*[_type == "sanity.imageAsset" && source.name == "lightdesign" && source.id in $ids]{ _id, "sid": source.id }`,
    { ids: live.map((img) => img.id) }
  );
  const assetIds = new Map(existing.map((a) => [a.sid, a._id]));
  for (const img of live.filter((i) => !assetIds.has(i.id))) {
    const asset = await client.assets.upload("image", img.buffer, {
      filename: `${img.fileName || img.id}.webp`,
      source: { name: "lightdesign", id: img.id, url: img.url },
    });
    assetIds.set(img.id, asset._id);
  }

  const gallery = live.map((img, i) => ({
    _type: "image",
    _key: current[i]?._key ?? img.id.slice(0, 8),
    ...(current[i]?.alt && { alt: current[i].alt }),
    asset: { _type: "reference", _ref: assetIds.get(img.id) },
  }));
  await client.patch(p._id).set({ gallery }).commit();
  for (const g of current) if (![...assetIds.values()].includes(g.assetId)) oldAssets.add(g.assetId);
  changedSlugs.push(p.slug);
  console.log(`  updated ${p.slug}`);
}

for (const id of oldAssets) {
  const refs = await client.fetch(`count(*[references($id)])`, { id });
  if (refs) {
    console.log(`kept ${id}: still referenced ${refs}×`);
    continue;
  }
  await client.delete(id);
  console.log(`deleted ${id}`);
}

if (changedSlugs.length) console.log(`changed: ${changedSlugs.join(" ")}`);
