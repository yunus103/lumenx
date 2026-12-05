// Writes the final KVKK and cookie policy texts into the two legalPage documents and sets the contact email.
// Rerunnable: documents are patched by slug, the body is replaced wholesale. Add --dry to print instead of writing.
// Usage: node --env-file=.env.local tools/seed-legal.mjs [--dry]
import { createClient } from "@sanity/client";

const DRY = process.argv.includes("--dry");
const UPDATED_AT = "2026-12-05";
const EMAIL = "info@frekanselektrikaydinlatma.com";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

// Keys are derived from position so reruns produce identical documents.
const block = (style, text, i, prefix) => ({
  _type: "block",
  _key: `${prefix}${i}`,
  style,
  markDefs: [],
  children: [{ _type: "span", _key: `${prefix}${i}s`, text, marks: [] }],
});
const build = (prefix, items) => items.map(([style, text], i) => block(style, text, i, prefix));
const h2 = (t) => ["h2", t];
const p = (t) => ["normal", t];

const KVKK = [
  p("Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (\"Kanun\") 10. maddesi uyarınca, LUMENX internet sitesini kullanırken kişisel verilerinizin nasıl işlendiği hakkında sizi bilgilendirmek için hazırlanmıştır."),
  h2("1. Veri sorumlusu"),
  p("Veri sorumlusu: FREKANS ELEKTRİK AYDINLATMA - İBRAHİM KARAKAŞ"),
  p("Adres: Bereketzade Mah. İpek Çıkmazı Sk. No:2 Alkan İş Hanı No:2 Kat:4 İç Kapı No:25 Beyoğlu / İstanbul"),
  p("Vergi dairesi: Beyoğlu Vergi Dairesi"),
  p(`E-posta: ${EMAIL}`),
  p("Telefon / WhatsApp: 0552 700 02 34"),
  h2("2. İşlenen kişisel veriler ve amaçlar"),
  p("İletişim formu: formda yazdığınız ad soyad, e-posta adresi, telefon numarası (isteğe bağlı), konu ve mesaj içeriği işlenir. Amaç, mesajınızı almak, size dönüş yapmak ve talebinizi karşılamaktır. Mesajınız alındığında e-posta adresinize otomatik bir bilgilendirme e-postası gönderilir."),
  p("Teklif listesi: sitede oluşturduğunuz teklif listesi yalnızca kendi tarayıcınızda saklanır, tarafımıza otomatik olarak iletilmez. Listeyi WhatsApp üzerinden göndermeyi siz seçerseniz, mesaj içeriği (teklif panelinde yazdığınız ad, firma, telefon, şehir ve not bilgileri dahil) ve WhatsApp numaranız bize ulaşır; bu mesaj teklif talebinize yanıt vermek amacıyla işlenir."),
  p("Teknik kayıtlar: siteyi barındıran altyapı, sitenin güvenli ve kesintisiz çalışması için IP adresi, tarayıcı bilgisi ve erişim zamanı gibi standart sunucu kayıtlarını tutabilir."),
  p("Sitede reklam, pazarlama veya istatistik amaçlı izleme yapılmaz, bülten üyeliği bulunmaz; bu amaçlarla kişisel veri işlenmez."),
  h2("3. Hukuki sebepler"),
  p("Verileriniz Kanun'un 5. maddesinin 2. fıkrasındaki şu sebeplere dayanılarak işlenir: talebiniz doğrultusunda bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (c bendi), veri sorumlusunun meşru menfaati için zorunlu olması (f bendi: talepleri yanıtlamak ve sitenin güvenliğini sağlamak) ve bir hakkın tesisi, kullanılması veya korunması için zorunlu olması (e bendi)."),
  h2("4. Toplama yöntemi"),
  p("Veriler, internet sitesindeki iletişim formu, WhatsApp, e-posta ve telefon aracılığıyla, otomatik veya kısmen otomatik yollarla toplanır. Teknik kayıtlar siteyi ziyaret ettiğinizde otomatik olarak oluşur."),
  h2("5. Verilerin aktarılması"),
  p("Kişisel verileriniz satılmaz ve pazarlama amacıyla üçüncü kişilerle paylaşılmaz. Verileriniz yalnızca hizmetin sunulması için gerekli olduğu ölçüde şu alıcı gruplarına aktarılabilir: iletişim formu mesajlarının iletildiği e-posta hizmet sağlayıcısı, siteyi barındıran Vercel Inc. ve içerik altyapısı hizmet sağlayıcısı Sanity; ayrıca yasal bir zorunluluk doğarsa yetkili kamu kurum ve kuruluşları."),
  p("Barındırma ve e-posta hizmet sağlayıcılarının sunucuları yurt dışında bulunabilir. Bu durumda aktarım, Kanun'un 9. maddesi kapsamında, yeterlilik kararı veya maddede sayılan uygun güvencelerden birine dayanılarak yapılır. WhatsApp üzerinden göndereceğiniz mesajlar ise sizin tercih ettiğiniz WhatsApp (Meta) hizmetinin kendi koşullarına tabidir."),
  h2("6. Saklama süresi"),
  p("Verileriniz, işlenme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen zamanaşımı süreleri boyunca saklanır; bu sürenin sonunda silinir, yok edilir veya anonim hale getirilir. Teklif listeniz ise yalnızca tarayıcınızda durur ve siz silene kadar orada kalır."),
  h2("7. Haklarınız"),
  p("Kanun'un 11. maddesi uyarınca veri sorumlusuna başvurarak şunları talep edebilirsiniz: kişisel verilerinizin işlenip işlenmediğini öğrenme; işlenmişse buna ilişkin bilgi talep etme; işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme; yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme; eksik veya yanlış işlenmişse düzeltilmesini isteme; Kanun'un 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme ve bu işlemlerin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme; işlenen verilerin münhasıran otomatik sistemlerle analiz edilmesi sonucunda aleyhinize bir sonuç çıkmasına itiraz etme; kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme."),
  h2("8. Başvuru yöntemi"),
  p(`Taleplerinizi ${EMAIL} adresine e-posta ile veya yukarıdaki adrese yazılı olarak iletebilirsiniz. Başvurunuzda kimliğinizi doğrulamamıza yetecek bilgilere ve talebinizin konusuna yer vermeniz gerekir. Başvurular, talebin niteliğine göre en geç otuz gün içinde sonuçlandırılır. Başvurunuza verilen yanıttan memnun kalmazsanız Kişisel Verileri Koruma Kurulu'na şikâyette bulunma hakkınız saklıdır.`),
];

const CEREZ = [
  p("Bu metin, LUMENX internet sitesinin cihazınızda hangi bilgileri sakladığını ve bunları nasıl yönetebileceğinizi açıklar."),
  h2("1. Çerez kullanımı"),
  p("Sitemiz reklam, pazarlama, istatistik veya izleme amaçlı çerez ve benzeri teknolojiler kullanmaz. Zorunlu olmayan hiçbir çerez yerleştirilmez; bu nedenle onay veya tercih penceresi gösterilmez."),
  h2("2. Cihazınızda saklanan bilgi"),
  p("Site, tarayıcınızda iki küçük kayıt kullanır. Birincisi \"lumenx-quote\": tarayıcınızın yerel depolamasında (localStorage) durur ve teklif listenize eklediğiniz ürünleri hatırlamak için gereklidir. İkincisi, adı \"catalog-limit:\" ile başlayan kayıtlardır: tarayıcının oturum depolamasında (sessionStorage) durur, ürün listesinde her filtre için yüklenen ürün sayısını tutar ve bir ürüne girip geri döndüğünüzde listede kaldığınız yere dönmenizi sağlar; sekmeyi kapattığınızda kendiliğinden silinir. Bu kayıtlar yalnızca sizin cihazınızda kalır, tarafımıza veya üçüncü kişilere gönderilmez; listeyi WhatsApp ile göndermeyi seçerseniz mesaj sizin onayınızla iletilir."),
  h2("3. Harita"),
  p("İletişim sayfasında Google Haritalar'ın gömülü haritası yer alır. Bu sayfayı açtığınızda Google, kendi çerez ve benzeri teknolojilerini kullanabilir; bu kayıtlar Google'ın sorumluluğundadır ve Google'ın gizlilik ve çerez politikalarına tabidir. Diğer sayfalarda harita yüklenmez."),
  h2("4. Teknik kayıtlar"),
  p("Siteyi barındıran altyapı, sitenin güvenli çalışması için IP adresi gibi standart sunucu kayıtlarını tutabilir. Bunlar cihazınıza kayıt bırakmaz; ayrıntılar KVKK Aydınlatma Metni'nde yer alır."),
  h2("5. Saklanan bilgiyi silme"),
  p("Teklif listesindeki ürünleri tek tek kaldırabilir ya da tarayıcınızın ayarlarından site verilerini ve çerezleri silebilirsiniz. Çoğu tarayıcıda bu seçenek Ayarlar altındaki Gizlilik veya Site Verileri bölümündedir. Kaydı sildiğinizde teklif listeniz boşalır; sitenin geri kalanı etkilenmez."),
  h2("6. İletişim"),
  p(`Sorularınız için ${EMAIL} adresine yazabilirsiniz.`),
];

const DOCS = { kvkk: build("kv", KVKK), "cerez-politikasi": build("cz", CEREZ) };

for (const [slug, body] of Object.entries(DOCS)) {
  const doc = await client.fetch(`*[_type=="legalPage" && slug.current==$slug][0]{_id}`, { slug });
  if (!doc) throw new Error(`legalPage not found: ${slug}`);
  console.log(`${slug} (${doc._id}): ${body.length} blocks`);
  if (!DRY) await client.patch(doc._id).set({ body, updatedAt: UPDATED_AT }).commit();
}

console.log(`siteSettings.contactInfo.email -> ${EMAIL}`);
if (!DRY) await client.patch("siteSettings").set({ "contactInfo.email": EMAIL }).commit();
console.log(DRY ? "dry run, nothing written" : "done");
