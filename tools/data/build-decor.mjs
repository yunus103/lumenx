// Writes tools/data/ext/d.json from decor-products.mjs and the photos in tools/data/ext-images/d.
// Usage: node --no-warnings tools/data/build-decor.mjs
import { writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { turkishSlugify } from "../../src/sanity/lib/slugify.ts";
import { PRODUCTS } from "./decor-products.mjs";

const ROOT = new URL("../../", import.meta.url);

// "s" is <key>-s.jpg, "o:c08" is c08.jpg, "z:c26" is c26-z.jpg
const fileName = (key, shot) => {
  const [kind, ref] = shot.split(":");
  return kind === "o" ? ref : kind === "z" ? `${ref}-z` : `${key}-${kind}`;
};

const products = PRODUCTS.map((p) => {
  const images = p.shots
    .map((shot) => ({ file: `tools/data/ext-images/d/${fileName(p.key, shot)}.jpg` }))
    // a generated shot that was never made is simply left out of the gallery
    .filter((img) => existsSync(new URL(img.file, ROOT)));
  return {
    key: `d-${p.key}`,
    name: p.name,
    slug: turkishSlugify(p.name),
    category: p.category,
    description: p.description,
    images,
    finishes: p.finishes,
    shades: p.shades,
    kelvin: [2700, 3000, 4000],
    options: p.options ?? [],
    specs: [
      // the spot category has no default rows of its own
      ...(p.category === "spot-armaturler" ? [["Montaj", "Tavan"], ["Özelleştirme", "Kasa rengi, ışık rengi ve ölçü talebe göre"]] : []),
      ...(p.key === "p24" ? [["Bağlantı", "Kablosuz, şarjlı"]] : []),
    ],
  };
});

await writeFile(new URL("./ext/d.json", import.meta.url), JSON.stringify({ source: "d", products }, null, 2) + "\n");
const images = products.reduce((n, p) => n + p.images.length, 0);
console.log(`${products.length} products, ${images} images; one photo only: ${products.filter((p) => p.images.length < 2).map((p) => p.name).join(", ") || "none"}`);
