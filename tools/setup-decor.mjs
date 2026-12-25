// What the decorative products need in Sanity before import-external.mjs --only d: the Bordo finish, the glass,
// ceramic and new fabric colours, the rechargeable wall lamps' category renamed (the decorative one takes "Aplik")
// and the menu link. Safe to rerun; run once more after the import to give the menu link its photo.
// Usage: node --env-file=.env.local tools/setup-decor.mjs
import { createClient } from "@sanity/client";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

// [slug, name, material, hex]
const SHADES = [
  ["kumas-beyaz", "Beyaz", "kumas", "#F4F1EA"],
  ["turuncu", "Turuncu", "kumas", "#E2701F"],
  ["cam-seffaf", "Şeffaf", "cam", "#E9F0F1"],
  ["cam-opal", "Opal Beyaz", "cam", "#F6F3EA"],
  ["cam-amber", "Amber", "cam", "#C9822B"],
  ["cam-fume", "Füme", "cam", "#6E665F"],
  ["cam-kirmizi", "Kırmızı", "cam", "#8E1B22"],
  ["seramik-beyaz", "Beyaz", "seramik", "#EFECE4"],
  ["seramik-krem", "Krem", "seramik", "#E3D6BC"],
  ["seramik-zeytin", "Zeytin Yeşili", "seramik", "#76794A"],
];

const tx = client.transaction();
tx.createIfNotExists({
  _id: "finish-bordo",
  _type: "finish",
  name: "Bordo",
  slug: { _type: "slug", current: "bordo" },
  hex: "#6E1423",
  finishType: "Toz boya",
  ral: "3005",
  ralName: "Şarap kırmızısı",
  order: 24,
});
SHADES.forEach(([slug, name, material, hex], i) =>
  tx.createIfNotExists({ _id: `shade-${slug}`, _type: "shade", name, slug: { _type: "slug", current: slug }, material, hex, order: 10 + i })
);
// the colours that existed before the field did are all fabric
for (const id of await client.fetch(`*[_type == "shade" && !defined(material)]._id`)) tx.patch(id, (p) => p.set({ material: "kumas" }));

tx.patch("productCategory-aplik", (p) => p.set({ title: "Şarjlı Aplik" }));

const links = await client.fetch(`*[_id == "navigation"][0].headerLinks`);
const products = links.find((l) => l.href === "/urunler");
const link = { _key: "cat-dekoratif-aydinlatma", href: "/urunler/dekoratif-aydinlatma", label: "Dekoratif Aydınlatma", openInNewTab: false };
const current = products.subLinks.find((s) => s._key === link._key);
// no home page card to borrow a menu photo from, so the link carries its own: an imported interior shot
const photo = await client.fetch(`*[_type == "sanity.imageAsset" && source.name == "ext" && originalFilename == "sedef-avize-2.jpg"][0]._id`);
const image = photo && { _type: "image", asset: { _type: "reference", _ref: photo }, hotspot: { _type: "sanity.imageHotspot", x: 0.5, y: 0.38, width: 1, height: 0.45 } };
if (!current || (image && !current.image)) {
  if (current) Object.assign(current, { image });
  else products.subLinks.splice(products.subLinks.findIndex((s) => s._key === "cat-sarjli-urunler") + 1, 0, { ...link, ...(image && { image }) });
  tx.patch("navigation", (p) => p.set({ headerLinks: links }));
}

await tx.commit();
console.log("decor setup done");
