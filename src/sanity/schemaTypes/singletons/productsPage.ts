import { defineArrayMember, defineField, defineType } from "sanity";

// One battery tier (Premium or Ekonomik) of the charging lamps, shared by every product with chargeOptions.
const tierField = (name: string, title: string, initialValue: { label: string; tagline: string; summary: string; imageNote: string }) =>
  defineField({
    name,
    title,
    type: "object",
    group: "tiers",
    initialValue,
    fields: [
      defineField({ name: "label", title: "Ad", type: "string", validation: (Rule) => Rule.required() }),
      defineField({ name: "tagline", title: "Slogan", type: "string" }),
      defineField({ name: "summary", title: "Tek Satır Özet", type: "string", description: "Ürün sayfasında batarya seçiminin altında görünür." }),
      defineField({
        name: "image",
        title: "Alt Görünüm Fotoğrafı",
        type: "image",
        options: { hotspot: true },
        description: "Galerinin son fotoğrafı olarak gösterilir, seçilen bataryaya göre değişir.",
        fields: [defineField({ name: "alt", title: "Alt Metni", type: "string" })],
      }),
      defineField({ name: "imageNote", title: "Fotoğraf Notu", type: "string", description: "Fotoğrafın üzerinde kısa bir not olarak görünür." }),
    ],
  });

export const productsPageType = defineType({
  name: "productsPage",
  title: "Ürünler Sayfası",
  type: "document",
  groups: [{ name: "tiers", title: "Premium / Ekonomik" }],
  fields: [
    defineField({ name: "pageTitle", title: "Başlık", type: "string", validation: (Rule) => Rule.required(), initialValue: "Ürünler" }),
    defineField({
      name: "pageSubtitle",
      title: "Giriş Metni",
      type: "text",
      rows: 3,
      initialValue: "Şarjlı masa lambaları, garson çağırma lambaları, aplikler ve şarj istasyonları. Renk noktalarıyla kasa renklerini görün; ürüne dokunarak seçenekleri açın.",
    }),
    defineField({ name: "allLabel", title: "Tümü Filtresi Metni", type: "string", initialValue: "Tümü" }),
    defineField({ name: "searchPlaceholder", title: "Arama Kutusu Metni", type: "string", initialValue: "Bu listede ara" }),
    defineField({ name: "countLabel", title: "Ürün Sayısı Etiketi", type: "string", description: "Sayının yanında görünür: \"24 ürün\".", initialValue: "ürün" }),
    defineField({ name: "loadMoreLabel", title: "Daha Fazla Butonu", type: "string", initialValue: "Daha fazla göster" }),
    defineField({ name: "emptyText", title: "Sonuç Yok Metni", type: "string", initialValue: "Aramanızla eşleşen ürün bulunamadı." }),
    defineField({ name: "clearLabel", title: "Aramayı Temizle Butonu", type: "string", initialValue: "Aramayı temizle" }),
    defineField({
      name: "tiersTitle",
      title: "Karşılaştırma Başlığı",
      type: "string",
      group: "tiers",
      description: "Premium / Ekonomik seçenekli ürünlerde teknik özelliklerin altında görünür.",
      initialValue: "Premium mi, Ekonomik mi?",
    }),
    tierField("premiumTier", "Premium", {
      label: "Premium",
      tagline: "Her Yönüyle Güçlü",
      summary: "48 saate kadar ışık, dokunmatik dimmer, şarj kaseti ile şarj.",
      imageNote: "Alttan görünüm: şarj kaseti ile şarj",
    }),
    tierField("ekonomikTier", "Ekonomik", {
      label: "Ekonomik",
      tagline: "Her Açıdan Kusursuz",
      summary: "27 saate kadar ışık, butonla 3 kademe, Type-C kablo ile şarj.",
      imageNote: "Alttan görünüm: Type-C şarj girişi",
    }),
    defineField({
      name: "tierRows",
      title: "Karşılaştırma Satırları",
      type: "array",
      group: "tiers",
      of: [
        defineArrayMember({
          type: "object",
          name: "tierRow",
          fields: [
            defineField({ name: "label", title: "Özellik", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "premium", title: "Premium", type: "string" }),
            defineField({ name: "ekonomik", title: "Ekonomik", type: "string" }),
          ],
          preview: { select: { title: "label", premium: "premium", ekonomik: "ekonomik" }, prepare: ({ title, premium, ekonomik }) => ({ title, subtitle: `${premium ?? ""} · ${ekonomik ?? ""}` }) },
        }),
      ],
      // from the client's sheet "PREMİUM VS EKONOMİK" (2026-11)
      initialValue: [
        ["sure", "Kullanım süresi", "48 / 24 / 11 saat (düşük / orta / yüksek)", "27 / 16 / 10 saat (düşük / orta / yüksek)"],
        ["ayar", "Işık ayarı", "Dokunmatik dimmer, 3 kademe", "Buton kontrol, 3 kademe"],
        ["guc", "Güç", "1-3-5 W", "1-2-3 W"],
        ["batarya", "Batarya", "Li-ion 3,7 V, 2 × 2200 mAh", "Li-ion 3,7 V, 1 × 2200 mAh"],
        ["sarj-suresi", "Tam şarj süresi", "8 saat (Süper Şarj Modu)", "10 saat (Hızlı Şarj Modu)"],
        ["sarj", "Şarj", "Şarj kaseti, 5 V adaptör ve kablo", "Type-C kablo"],
        ["pil-govdesi", "Pil gövdesi", "N66 yanmaz plastik", "ABS plastik"],
        ["govde", "Gövde", "Sac, RAL boya veya kaplama", "Sac, RAL boya"],
        ["agirlik", "Ortalama ağırlık", "0,95 kg", "0,75 kg"],
        ["dongu", "Şarj ömrü", "500+ tam döngü", "500+ tam döngü"],
        ["garanti", "Garanti", "2 yıl", "2 yıl"],
      ].map(([_key, label, premium, ekonomik]) => ({ _key, _type: "tierRow", label, premium, ekonomik })),
    }),
    defineField({ name: "seo", title: "SEO", type: "seo" }),
  ],
});
