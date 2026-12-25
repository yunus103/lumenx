import { defineArrayMember, defineField, defineType } from "sanity";

const productRef = (id: string) => ({ _key: id.slice(-12), _type: "reference", _ref: id });

// The hero's rendered scenes: each has its four frames in public/renders (hero-<value>-*.webp)
const HERO_SCENES = [
  { title: "Avena, pencere önü", value: "avena" },
  { title: "Nehir, lambri ve tablo", value: "nehir" },
  { title: "Dalia, iki pencere arası", value: "dalia" },
  { title: "Carina, salon", value: "carina" },
  { title: "Dubhe, aplikli duvar", value: "dubhe" },
];
const heroSlide = (scene: string, caption: string, productId: string) => ({
  _key: scene,
  _type: "heroSlide",
  scene,
  caption,
  product: { _type: "reference", _ref: productId },
});

export const homePageType = defineType({
  name: "homePage",
  title: "Ana Sayfa",
  type: "document",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "categories", title: "Kategori Kartları" },
    { name: "spotlight", title: "Lamba Vitrini" },
    { name: "collection", title: "Ürünler" },
    { name: "materials", title: "Renkler" },
    { name: "kelvin", title: "Işık Rengi Rehberi" },
    { name: "references", title: "Referanslar" },
    { name: "blog", title: "Blog" },
    { name: "cta", title: "Teklif Bandı" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "heroTitle", title: "Başlık", type: "string", group: "hero", validation: (Rule) => Rule.required(), initialValue: "Mekânınız için doğru ışık." }),
    defineField({
      name: "heroText",
      title: "Giriş Metni",
      type: "text",
      rows: 3,
      group: "hero",
      initialValue: "Otel, restoran ve kafeler için şarjlı masa lambaları ve aydınlatma ürünleri. Modeli ve rengi seçin, teklifinizi alın.",
    }),
    defineField({ name: "heroPrimaryLabel", title: "Ana Buton Metni", type: "string", group: "hero", initialValue: "Ürünleri inceleyin" }),
    defineField({ name: "heroPrimaryLink", title: "Ana Buton Linki", type: "string", group: "hero", initialValue: "/urunler" }),
    defineField({ name: "heroSecondaryLabel", title: "İkinci Buton Metni", type: "string", group: "hero", initialValue: "Işık rengi rehberi" }),
    defineField({ name: "heroSecondaryLink", title: "İkinci Buton Linki", type: "string", group: "hero", initialValue: "#isik" }),
    defineField({
      name: "heroSlides",
      title: "Sahneler",
      type: "array",
      group: "hero",
      description: "Hero'da sırayla dönen görseller. Sırayı sürükleyerek değiştirin; ilk sahne açılışta gösterilir. Tek sahne kalırsa dönmez.",
      validation: (Rule) => Rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "heroSlide",
          title: "Sahne",
          fields: [
            defineField({
              name: "scene",
              title: "Görsel",
              type: "string",
              description: "Hazır sahnelerden biri. Yeni sahne eklemek için görselinin hazırlanması gerekir.",
              options: { list: HERO_SCENES },
              validation: (Rule) => Rule.required(),
            }),
            defineField({ name: "caption", title: "Açıklama", type: "string", description: "Görseldeki ürünü anlatır; seçilen ışık bilgisi sonuna eklenir.", validation: (Rule) => Rule.required() }),
            defineField({ name: "product", title: "Ürün", type: "reference", to: [{ type: "product" }], description: "Açıklama bu ürünün sayfasına gider." }),
          ],
          preview: { select: { title: "caption", subtitle: "scene" } },
        }),
      ],
      initialValue: [
        heroSlide("avena", "Avena, gold kasa, pileli krem abajur", "product-ld-ed5fa472-e60b-4987-a8f2-818ab19f915c"),
        heroSlide("nehir", "Nehir, ceviz gövde, porselen başlık", "product-ld-487e35be-884a-4fe9-a1d5-931d92404dff"),
        heroSlide("dalia", "Dalia, çizgili porselen gövde", "product-ld-7cd44a3d-b547-4517-a141-0daf636195f4"),
        heroSlide("carina", "Carina, mermer desenli başlık", "product-ld-4efff342-d02d-4e01-834b-74c1ec671e23"),
        heroSlide("dubhe", "Dubhe, gold kasa, mozaik cam küre", "product-ld-aa305435-7fa0-43b5-aad6-ed3c986976c5"),
      ],
    }),

    defineField({
      name: "categoryCountLabel",
      title: "Adet Etiketi",
      type: "string",
      group: "categories",
      description: "Karttaki otomatik ürün sayısının yanında görünür.",
      initialValue: "model",
    }),
    defineField({
      name: "categoryCards",
      title: "Kategori Kartları",
      type: "array",
      group: "categories",
      description: "Kart, seçilen kategorinin ürün sayfasını açar. İlk kart büyük gösterilir; dört kartta son kart da geniştir. Ürün sayısı ve model adları otomatik gelir. En fazla 4 kart.",
      validation: (Rule) => Rule.max(4),
      of: [
        defineArrayMember({
          type: "object",
          name: "categoryCard",
          title: "Kart",
          fields: [
            defineField({ name: "title", title: "Başlık", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "category", title: "Kategori", type: "reference", to: [{ type: "productCategory" }], validation: (Rule) => Rule.required() }),
            defineField({
              name: "image",
              title: "Görsel",
              type: "image",
              options: { hotspot: true },
              description: "Kartın oranına göre kırpılır. Başlık görselin altına biner.",
              fields: [defineField({ name: "alt", title: "Alt Metni", type: "string" })],
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: { select: { title: "title", media: "image" } },
        }),
      ],
      initialValue: [
        { _key: "masa", _type: "categoryCard", title: "Şarjlı Masa Lambaları", category: { _type: "reference", _ref: "productCategory-sarjli-masa-lambasi" } },
        { _key: "lambader", _type: "categoryCard", title: "Lambaderler", category: { _type: "reference", _ref: "productCategory-lambader" } },
        { _key: "istasyon", _type: "categoryCard", title: "Şarj İstasyonları", category: { _type: "reference", _ref: "productCategory-sarj-istasyonlari" } },
      ],
    }),

    defineField({ name: "spotlightTitle", title: "Başlık", type: "string", group: "spotlight", initialValue: "Akşamın ışığı." }),
    defineField({ name: "spotlightLinkLabel", title: "Ürün Linki Metni", type: "string", group: "spotlight", initialValue: "İncele" }),
    defineField({
      name: "spotlightProducts",
      title: "Ürünler",
      type: "array",
      group: "spotlight",
      description: "Yalnızca gece görseli olan ürünler listelenir. İlk ürün açılışta gösterilir.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "product" }], options: { filter: "defined(nightImage.asset)" } })],
      initialValue: [
        "product-ld-405505e0-5065-4586-be5e-01198207b526",
        "product-ld-16ccbe97-4597-44d6-bbec-bb6ab605ba85",
        "product-ld-3fab830f-120e-4dbb-841c-098aa8ee595c",
        "product-ld-224c5b4f-a52d-4069-9485-e7142cb02518",
      ].map(productRef),
    }),

    defineField({ name: "collectionTitle", title: "Başlık", type: "string", group: "collection", initialValue: "Öne çıkan modeller" }),
    defineField({
      name: "collectionText",
      title: "Açıklama",
      type: "text",
      rows: 2,
      group: "collection",
      initialValue: "Mantar başlıktan kumaş abajura, mozaik camdan metal gövdeye şarjlı masa lambaları.",
    }),
    defineField({
      name: "productTabs",
      title: "Sekmeler",
      type: "array",
      group: "collection",
      description: "Her sekmede 8 ürün önerilir. Boş bırakılırsa sekmesiz olarak ilk 9 ürün gösterilir.",
      of: [
        defineArrayMember({
          type: "object",
          name: "productTab",
          title: "Sekme",
          fields: [
            defineField({ name: "title", title: "Sekme Adı", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "products", title: "Ürünler", type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })], validation: (Rule) => Rule.max(8) }),
          ],
          preview: { select: { title: "title" } },
        }),
      ],
      initialValue: [
        {
          _key: "mantar",
          _type: "productTab",
          title: "Mantar",
          products: [
            "product-ld-ea8350e3-5939-4c97-9767-0afa9b2f7307",
            "product-ld-a57484be-a933-41f2-911f-705ad38a0502",
            "product-ld-8e26eb3b-1397-43c3-9c19-6888efeddfbe",
            "product-ld-c693a752-37d3-4920-8cc9-3a7a6c20bd54",
            "product-ld-d0f36450-6a91-45d4-a411-e1feac5cc0be",
            "product-ld-b33b8b6a-dda7-4ca1-aee6-54d4e2919868",
            "product-ld-23f4e463-9962-4f27-a315-a6a5a08136b2",
            "product-ld-86b0df9d-bf5b-41b5-acf8-3d63b6c07e33",
          ].map(productRef),
        },
        {
          _key: "abajurlu",
          _type: "productTab",
          title: "Abajurlu",
          products: [
            "product-ld-405505e0-5065-4586-be5e-01198207b526",
            "product-ld-16ccbe97-4597-44d6-bbec-bb6ab605ba85",
            "product-ld-09ea4837-08d7-4b4b-b578-33dc918b9d7f",
            "product-ld-ff909f80-ad09-4bb8-ab78-b78163f330aa",
            "product-ld-7a21c381-7432-4eb2-9e31-985659e29882",
            "product-ld-01504d6a-723e-4c70-8cd5-0b519c2d5f9a",
            "product-ld-3353e11b-25fe-407d-8947-a42204e808cf",
            "product-ld-0e5278b6-d443-47a0-9de6-6c1e7301f7db",
          ].map(productRef),
        },
        {
          _key: "cam",
          _type: "productTab",
          title: "Cam ve Şeffaf",
          products: [
            "product-ld-bf2e0a7e-f362-4b4a-9b47-47d851d8170a",
            "product-ld-44927384-6537-4eb1-8943-edf1ec0bd2fd",
            "product-ld-42a7d8b8-7343-4afa-a4e9-dce5d601d53e",
            "product-ld-a51b05eb-6ee0-4619-bdd6-e5114f572a02",
            "product-ld-aa305435-7fa0-43b5-aad6-ed3c986976c5",
            "product-ld-a50af761-c864-43d9-b062-7bdf3e0de23b",
            "product-ld-cd0f2da8-cbf4-4dc8-a7bc-e03896624610",
            "product-ld-71421c76-1b90-4fb3-826f-b7b461940701",
          ].map(productRef),
        },
        {
          _key: "metal",
          _type: "productTab",
          title: "Metal",
          products: [
            "product-ld-4efff342-d02d-4e01-834b-74c1ec671e23",
            "product-ld-04330c72-48c2-4926-bf6f-c1d32559590f",
            "product-ld-135ab0a4-e25b-42e0-ba20-5facfa9b6bbd",
            "product-ld-ea9d7dbf-be9e-4047-a28a-70639f325aab",
            "product-ld-7ffd4457-d99a-4513-ab53-0c4b78c61a92",
            "product-ld-a2fa87b3-c843-4654-9b04-c5aaf6972992",
            "product-ld-f114dacc-1337-402b-a884-89f6c7b27e6e",
            "product-ld-785c9f30-1eec-49e6-af24-d56938bfa6e3",
          ].map(productRef),
        },
      ],
    }),
    defineField({ name: "collectionLinkLabel", title: "Tüm Ürünler Linki", type: "string", group: "collection", initialValue: "Tüm ürünleri görün" }),

    defineField({ name: "materialTitle", title: "Başlık", type: "string", group: "materials", initialValue: "Renk ve malzeme" }),
    defineField({
      name: "materialText",
      title: "Açıklama",
      type: "text",
      rows: 2,
      group: "materials",
      description: "Renkler ve ürünler otomatik gelir; hiçbir üründe kullanılmayan renk gösterilmez.",
      initialValue: "Metalik kaplamadan masif ahşaba, mekânınıza uyan gövde seçenekleri.",
    }),

    defineField({ name: "kelvinTitle", title: "Başlık", type: "string", group: "kelvin", initialValue: "Her mekâna doğru ışık rengi." }),
    defineField({
      name: "kelvinText",
      title: "Açıklama",
      type: "text",
      rows: 3,
      group: "kelvin",
      initialValue: "Işığın rengi mekânın havasını belirler. Sıcak beyazdan gün ışığına, aynı masa altı farklı ışıkta.",
    }),

    defineField({ name: "referencesTitle", title: "Başlık", type: "string", group: "references", description: "Bölüm yalnızca Referanslar sayfası açıkken görünür; görsel ilk referansın kapağıdır.", initialValue: "Referanslarımız" }),
    defineField({ name: "referencesText", title: "Metin", type: "text", rows: 2, group: "references", initialValue: "Ürünlerimizin kullanıldığı otel, restoran ve kafeler." }),
    defineField({ name: "referencesLinkLabel", title: "Link Metni", type: "string", group: "references", initialValue: "Referansları görün" }),

    defineField({ name: "blogTitle", title: "Başlık", type: "string", group: "blog", description: "Bölüm yalnızca yayınlanmış yazı varsa görünür; son 3 yazı listelenir.", initialValue: "Son yazılar" }),
    defineField({ name: "blogLinkLabel", title: "Link Metni", type: "string", group: "blog", initialValue: "Tüm yazılar" }),

    defineField({ name: "ctaTitle", title: "Başlık", type: "string", group: "cta", initialValue: "Üç adımda teklif" }),
    defineField({
      name: "ctaSteps",
      title: "Adımlar",
      type: "array",
      group: "cta",
      of: [
        defineArrayMember({
          type: "object",
          name: "ctaStep",
          title: "Adım",
          fields: [
            defineField({ name: "title", title: "Başlık", type: "string", validation: (Rule) => Rule.required() }),
            defineField({ name: "text", title: "Metin", type: "string" }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
      initialValue: [
        { _key: "secin", _type: "ctaStep", title: "Ürünü seçin", text: "Modeli, rengi ve ışığı belirleyin." },
        { _key: "ekleyin", _type: "ctaStep", title: "Listeye ekleyin", text: "İhtiyacınız olan adedi yazıp teklif listesine ekleyin." },
        { _key: "gonderin", _type: "ctaStep", title: "Bize gönderin", text: "Liste tek bir WhatsApp mesajıyla bize ulaşır, fiyatı projenize göre hazırlayalım." },
      ],
    }),
    defineField({ name: "ctaNote", title: "Alt Not", type: "string", group: "cta", initialValue: "Masa lambaları 8–10 saatte şarj olur; elektronik aksamda 2 yıl garanti vardır." }),
    defineField({ name: "ctaQuoteLabel", title: "Teklif Listesi Butonu", type: "string", group: "cta", initialValue: "Teklif listesini aç" }),
    defineField({ name: "ctaWhatsappLabel", title: "WhatsApp Butonu", type: "string", group: "cta", initialValue: "WhatsApp'tan yazın" }),

    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
});
