import type { Finish, SanityImage, SpecRow, VariantPhoto } from "@/types";

// The category's table with the product's own rows on top: a row with the same label replaces the
// category's, new labels are appended. A product only lists what differs (weight, material...).
export function mergeSpecs(categoryRows: SpecRow[], productRows: SpecRow[]) {
  const key = (r: SpecRow) => r.label.trim().toLocaleLowerCase("tr-TR");
  const own = new Map(productRows.map((r) => [key(r), r]));
  const base = new Set(categoryRows.map(key));
  return [...categoryRows.map((r) => own.get(key(r)) ?? r), ...productRows.filter((r) => !base.has(key(r)))];
}

// Product names repeat their category ("Defne Şarjlı Masa Lambası" in "Şarjlı Masa Lambası"); cards and the
// configurator heading show the model name the way the demo did, with the category as the meta line.
export function shortName(name: string, categoryTitle?: string) {
  if (!categoryTitle) return name;
  const n = name.toLocaleLowerCase("tr-TR");
  const c = categoryTitle.toLocaleLowerCase("tr-TR");
  return n.endsWith(" " + c) ? name.slice(0, name.length - c.length).trim() : name;
}

export type FinishKind = "wood" | "metal" | "paint";

export function finishKind(f: Pick<Finish, "finishType">): FinishKind {
  const t = (f.finishType ?? "").toLocaleLowerCase("tr-TR");
  if (t.includes("ahşap")) return "wood";
  if (t.includes("kaplama")) return "metal";
  return "paint";
}

// Wood bodies are a "gövde", painted/plated metal ones a "kasa".
export const finishWord = (finishes?: Pick<Finish, "finishType">[]) => (finishes?.[0] && finishKind(finishes[0]) === "wood" ? "gövde" : "kasa");

export interface FinishInfo {
  /** "RAL 9016", shown beside the finish name; only finishes with a RAL reference have one */
  code?: string;
  line: string;
  note: string;
  /** what "Kodu kopyala" copies; set only with a RAL code */
  copy?: string;
}

const SCREEN_NOTE = "Ekrandaki renk yaklaşık değerdir; üretim fiziksel kartelaya göre yapılır.";

export function finishInfo(f: Finish): FinishInfo {
  const kind = finishKind(f);
  if (kind === "wood")
    return {
      line: f.finishType ?? "Masif ahşap",
      note: "Ahşap doğal bir malzemedir; damar ve ton her üründe biraz farklıdır.",
    };
  const code = f.ral ? `RAL ${f.ral}` : undefined;
  // Plated metals are not RAL colours: show the nearest reference without pretending to a hex value.
  if (kind === "metal")
    return {
      code,
      line: f.ral ? `${f.finishType}, en yakın referans RAL ${f.ral} ${f.ralName ?? ""}`.trim() : `${f.finishType}, RAL karşılığı yok`,
      note: SCREEN_NOTE,
      copy: f.ral ? `${f.name} (en yakın RAL ${f.ral})` : undefined,
    };
  return {
    code,
    line: [f.ral ? f.ralName ?? f.name : null, f.finishType].filter(Boolean).join(", "),
    note: SCREEN_NOTE,
    copy: code,
  };
}

type WithCategory = { category?: { slug?: { current?: string } } };
// The Kelvin usage notes (KINFO) describe tables, rooms and dinners, so they only fit table lamps.
export const isTableLamp = (p: WithCategory) => p.category?.slug?.current === "sarjli-masa-lambasi";
// Table lamps and waiter-call buttons are ordered one per table.
export const isPerTable = (p: WithCategory) => isTableLamp(p) || p.category?.slug?.current === "garson-cagirma";

// The demo's photoFor: exact finish+shade photo, else one of the same finish, else the cover.
export function photoFor(
  variantPhotos: VariantPhoto[] | undefined,
  cover: SanityImage | undefined,
  finishId?: string,
  shadeId?: string
): { image?: SanityImage; exact: boolean } {
  const photos = variantPhotos ?? [];
  const exact = photos.find((p) => p.finish?._id === finishId && (p.shade?._id ?? undefined) === shadeId);
  if (exact) return { image: exact.image, exact: true };
  const sameFinish = photos.find((p) => p.finish?._id === finishId);
  if (sameFinish) return { image: sameFinish.image, exact: !shadeId };
  return { image: cover, exact: false };
}

export const waLink = (number: string | undefined, text: string) =>
  `https://wa.me/${(number ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

/** tel: link in international form; a local Turkish number ("0552 …") becomes +90552…. */
export const telHref = (phone: string) => {
  const n = phone.replace(/[^\d+]/g, "");
  if (n.startsWith("+")) return `tel:${n}`;
  if (n.startsWith("00")) return `tel:+${n.slice(2)}`;
  if (n.startsWith("0")) return `tel:+90${n.slice(1)}`;
  return `tel:+${n.length === 10 ? `90${n}` : n}`;
};
