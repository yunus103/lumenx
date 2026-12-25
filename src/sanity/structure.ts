import { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("İçerik")
    .items([
      S.listItem()
        .title("⚙️ Global Ayarlar")
        .child(
          S.list().title("Global Ayarlar").items([
            S.listItem().title("Site Ayarları").id("siteSettings").schemaType("siteSettings")
              .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.listItem().title("Navigasyon").id("navigation").schemaType("navigation")
              .child(S.document().schemaType("navigation").documentId("navigation")),
          ])
        ),
      S.divider(),
      S.listItem()
        .title("📄 Sabit Sayfalar")
        .child(
          S.list().title("Sabit Sayfalar").items([
            S.listItem().title("🏠 Ana Sayfa").id("homePage").schemaType("homePage")
              .child(S.document().schemaType("homePage").documentId("homePage")),
            S.listItem().title("ℹ️ Hakkımızda").id("aboutPage").schemaType("aboutPage")
              .child(S.document().schemaType("aboutPage").documentId("aboutPage")),
            S.listItem().title("📬 İletişim").id("contactPage").schemaType("contactPage")
              .child(S.document().schemaType("contactPage").documentId("contactPage")),
            S.listItem().title("💡 Ürünler").id("productsPage").schemaType("productsPage")
              .child(S.document().schemaType("productsPage").documentId("productsPage")),
            S.listItem().title("🏛 Referanslar").id("referencesPage").schemaType("referencesPage")
              .child(S.document().schemaType("referencesPage").documentId("referencesPage")),
            S.listItem().title("📝 Blog").id("blogPage").schemaType("blogPage")
              .child(S.document().schemaType("blogPage").documentId("blogPage")),
          ])
        ),
      S.divider(),
      S.documentTypeListItem("product").title("💡 Ürünler"),
      S.documentTypeListItem("productCategory").title("🗂 Ürün Kategorileri"),
      S.documentTypeListItem("finish").title("🎨 Gövde Renkleri"),
      S.documentTypeListItem("shade").title("🎨 Abajur / Cam Renkleri"),
      S.divider(),
      S.documentTypeListItem("clientReference").title("🏛 Referanslar"),
      S.divider(),
      S.documentTypeListItem("blogCategory").title("📝 Blog Kategorileri"),
      S.documentTypeListItem("blogPost").title("📝 Blog Yazıları"),
      S.divider(),
      S.documentTypeListItem("legalPage").title("⚖️ Yasal Metinler"),
    ]);
