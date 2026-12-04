// Seeds the blog: categories and posts written here as data, replacing the boilerplate's sample post.
// Rerunnable: deterministic _ids (blogCategory-<slug>, blogPost-<slug>), createOrReplace, so Studio edits
// to these documents are overwritten on a rerun. Cover images are the Flow covers in tools/data/ai/blog-<slug>.webp (uploaded; IMG holds their asset ids).
// Body markup: "## " h2, "### " h3, "- " bullet, "1. " numbered, otherwise a paragraph;
// inline [text](/path) links and **bold**.
// Usage: node --env-file=.env.local tools/seed-blog.mjs [--dry]
import { createClient } from "@sanity/client";

const DRY = process.argv.includes("--dry");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2025-01-01",
  useCdn: false,
});

// Same rules as src/sanity/lib/slugify.ts (a .ts module, so it is mirrored here).
function turkishSlugify(input) {
  const map = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return input
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (c) => map[c] || c)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const DELETE = ["sample-post-sarjli-masa-lambasi-restoran", "sample-category-rehber"];

const CATEGORIES = ["Seçim Rehberi", "Mekân Aydınlatması", "Şarj ve Bakım"].map((title) => {
  const slug = turkishSlugify(title);
  return { _id: `blogCategory-${slug}`, _type: "blogCategory", title, slug: { _type: "slug", current: slug } };
});
const cat = (title) => CATEGORIES.find((c) => c.title === title)._id;

const IMG = {
  // Flow-generated covers, tools/data/ai/blog-<slug>.webp (asset ids are content hashes, so a re-upload keeps them)
  avior: "image-79aef57d2ddedb3a5addb3828ce01a37ac38b9cd-1024x1024-webp",
  capella: "image-64f496a1ef562bd962713c63ee04559ca17d23ce-1024x1024-webp",
  station27: "image-e7c024ce12fdd65f2965cb1df4cc4c4213031767-1024x1024-webp",
  olena: "image-8745bf6a720acaf73214df823341b4f54e9818f0-1024x1024-webp",
  alpina: "image-b531c7167f399f3166c4db00f754bf907f5a6324-1024x1024-webp",
  amore: "image-4500bcd596c0972c1e0acf8d7c10d3a1f1edda6a-1024x1024-webp",
};

const POSTS = [
  {
    title: "Restoranlar için şarjlı masa lambası nasıl seçilir?",
    slug: "restoranlar-icin-sarjli-masa-lambasi-nasil-secilir",
    publishedAt: "2026-10-24T09:00:00.000Z",
    category: "Seçim Rehberi",
    image: IMG.avior,
    alt: "Restoran salonunda her masada yanan pliseli abajurlu ve mantar başlıklı şarjlı masa lambaları",
    excerpt:
      "Masa sayısından ışık rengine, gövde malzemesinden şarj düzenine kadar restoranınız için doğru şarjlı masa lambasını seçerken bakmanız gereken her şey.",
    seoTags: ["şarjlı masa lambası", "restoran masa lambası", "kablosuz masa lambası", "restoran aydınlatması", "şarjlı lamba seçimi"],
    metaTitle: "Restoran İçin Şarjlı Masa Lambası Nasıl Seçilir?",
    metaDescription:
      "Restoranınız için şarjlı masa lambası seçerken ışık rengi, batarya süresi, gövde, abajur ve şarj düzeninde nelere bakmalı? Adım adım rehber.",
    body: [
      "Bir restoranda masa lambası, menüden önce misafirin gözüne çarpan şeydir. Tavandan gelen genel ışık salonu görünür kılar; masadaki küçük ışık ise o masayı bir akşam yemeğine dönüştürür. Şarjlı masa lambası bu işi kablo, priz ve uzatma derdi olmadan yapar. Ama her şarjlı lamba her restorana uymaz. Bu yazıda, salonunuz için doğru modeli seçerken sırayla hangi sorulara cevap vermeniz gerektiğini anlatıyoruz.",
      "## Önce salonu tanıyın: masa sayısı ve servis saatleri",
      "Lamba seçimine katalogdan değil, kendi salonunuzdan başlayın. Üç bilgiyi not edin:",
      "- **Masa sayısı:** Kaç masaya lamba koyacaksınız? Teras, bar tezgâhı ve bekleme alanı da dahil mi?",
      "- **Akşam servisinin süresi:** Lambalar kaç saat yanık kalacak? Öğle servisinde de açılacak mı?",
      "- **Şarj için ayrılabilecek alan:** Gün içinde lambaları toplayıp şarj edeceğiniz bir depo, ofis ya da servis arkası var mı?",
      "Bu üç cevap, hem hangi batarya serisini seçeceğinizi hem de kaç lambalık bir şarj çözümüne ihtiyaç duyacağınızı belirler. Masa sayısı ile şarj düzeni arasındaki ilişkiyi ayrıntılı olarak [şarjlı masa lambası kaç saat yanar](/blog/sarjli-masa-lambasi-kac-saat-yanar) yazımızda ele aldık.",
      "## Işık rengi: restoran masasında neden 2700 K?",
      "Masa lambasının ışık rengi, yemeğin ve yüzlerin nasıl göründüğünü doğrudan etkiler. Kelvin (K) cinsinden ifade edilen renk sıcaklığı düştükçe ışık sarıya, yükseldikçe beyaza ve maviye kayar. 2700 K sıcak beyazdır; mum ve eski tip akkor ampule yakın, akşam yemeği için en rahat ışıktır. LUMENX şarjlı masa lambalarının tamamı bu yüzden 2700 K ile gelir.",
      "Salonun genel aydınlatmasında 3000 K tercih ediliyorsa masa lambasının biraz daha sıcak kalması sorun değildir, aksine masayı salondan ayırır. Hangi alanda hangi ışık renginin kullanılacağını [2700 K, 3000 K ve 4000 K farkı](/blog/restoran-ve-otelde-isik-rengi-2700k-3000k-4000k) yazısında ayrıca anlattık.",
      "## Işık seviyesi ve kademeler",
      "Restoran masasında amaç masayı aydınlatmak, salonu değil. Bu yüzden ayarlanabilir ışık seviyesi önemlidir. LUMENX şarjlı masa lambalarında üç kademe vardır: Premium seride 1, 3 ve 5 W, Ekonomik seride 1, 2 ve 3 W. Premium seride kademeler dokunmatik, Ekonomik seride butonla değişir.",
      "Pratikte çoğu restoran akşam boyunca düşük ya da orta kademede çalışır. Yüksek kademe menü okumanın zorlaştığı çok loş salonlar veya bar tezgâhları için anlamlıdır. Kademeyi düşük tutmak hem göz yormayan bir ortam sağlar hem de bataryanın çok daha uzun dayanmasını sağlar.",
      "## Batarya serisi: Premium mu, Ekonomik mi?",
      "Şarjlı masa lambasında en çok sorulan soru \"kaç saat yanar?\" sorusudur. LUMENX lambaları iki batarya serisiyle sunulur:",
      "- **Premium:** 2 × 2200 mAh Li-ion batarya, düşük kademede 48 saate kadar kullanım, şarj kaseti ve 5 V adaptörle yaklaşık 8 saatte şarj.",
      "- **Ekonomik:** 2200 mAh Li-ion batarya, düşük kademede 27 saate kadar kullanım, Type-C kabloyla yaklaşık 10 saatte şarj.",
      "Her akşam yoğun servis yapan, lambaları her gün şarja takmak istemeyen işletmeler için Premium seri rahatlık sağlar. Haftanın birkaç günü açık olan ya da masa sayısı az olan mekânlarda Ekonomik seri bütçeyi daha verimli kullanır.",
      "## Gövde ve abajur: konsepte uyum",
      "Lamba gün boyu masada duran bir dekor parçasıdır; kapalıyken de iyi görünmesi gerekir. Seçerken salonunuzun malzeme diline bakın:",
      "- **Metal gövde:** Alüminyum ve DKP sac gövdeler boya ya da kaplama ile farklı renklerde üretilir. Bistro, modern ve endüstriyel konseptlere kolayca uyar. [Avior](/urun/avior-sarjli-masa-lambasi) ve [Capella](/urun/capella-sarjli-masa-lambasi) bu gruba iyi örneklerdir.",
      "- **Ahşap gövde:** Sıcak, doğal bir görünüm ister misiniz, ahşap gövdeli modeller öne çıkar. [Defne](/urun/defne-sarjli-masa-lambasi) gibi modeller ahşap masa ve keten örtüyle uyumludur.",
      "- **Mermer, cam, mozaik ve porselen:** Fine dining, otel restoranı veya lobi masaları için daha gösterişli bir dokunuş sağlar.",
      "Gövde rengini seçerken RAL kodu üzerinden konuşmak, salonunuzdaki diğer metal detaylarla (sandalye ayağı, bar korkuluğu, aplik) uyumu garanti eder. 3D modeli olan ürünlerde, ürün sayfasındaki görüntüleyicide gövde rengini ve ışığı değiştirip lambanın masada nasıl duracağını önceden görebilirsiniz.",
      "### Boyut ve oran",
      "İki kişilik küçük masalarda kompakt, ince gövdeli modeller tabakları ve bardakları sıkıştırmaz. Uzun grup masalarında ise birkaç lambayı aralıklı dizmek, tek bir büyük lambadan daha dengeli bir ışık verir. Lamba başlığının oturan misafirin göz hizasının altında kalması, ışık kaynağının gözü doğrudan almamasını sağlar.",
      "## Şarj düzeni: kaset, kablo veya istasyon",
      "Lambanın kendisi kadar, her gün nasıl şarj edileceği de önemlidir. Tek tek şarjda Premium seri şarj kasetiyle, Ekonomik seri Type-C kabloyla şarj olur. Çok sayıda lamba için her iki serinin de 9, 18, 27 ve 36 lambalık şarj istasyonları vardır; Type-C için ayrıca 10 çıkışlı bir çoklayıcı bulunur. Tüm seçenekleri [şarj istasyonları](/urunler/sarj-istasyonlari) kategorisinde görebilirsiniz.",
      "Şarj istasyonu, lambaların servis bitiminde tek bir noktaya toplanmasını sağlar. Personelin lamba aramasını, kabloların ortalıkta kalmasını ve \"bu lamba şarj edildi mi?\" sorusunu ortadan kaldırır.",
      "## Güvenlik, belgeler ve garanti",
      "Restoranda kullanılacak bir elektronik ürün için belgeler ve servis koşulları göz ardı edilmemeli. LUMENX şarjlı masa lambalarında Samsung 2835 SMD LED kullanılır; ürünler CE, ISO, RoHS ve MSDS belgelerine sahiptir ve elektronik aksamda 2 yıl garanti verilir. Premium serinin pil gövdesi N66 yanmaz plastikten, Ekonomik serininki ABS'den üretilir.",
      "Koruma sınıfı IP20'dir; yani lambalar iç mekân için tasarlanmıştır. Açık teras kullanımı düşünüyorsanız [kafe terası aydınlatması](/blog/kafe-teras-aydinlatmasi) yazımızı okuyun.",
      "## Servis için ek bir fikir: garson çağırma lambaları",
      "Masada lamba zaten duruyorsa, aynı lambanın servis çağrısını da üstlenmesi masadaki eşya sayısını azaltır. Garson çağırma butonlu modeller görünüşte bir masa lambasıdır; misafir tek dokunuşla garsonu çağırır. Seçenekleri [garson çağırma](/urunler/garson-cagirma) kategorisinde bulabilirsiniz.",
      "## Kısa kontrol listesi",
      "1. Masa sayısını ve akşam servis süresini belirleyin.",
      "2. Batarya serisini (Premium veya Ekonomik) servis süresine göre seçin.",
      "3. Gövde malzemesini ve rengini salonun konseptine göre belirleyin.",
      "4. Abajur rengini ve formunu masa ölçüsüne göre seçin.",
      "5. Şarj düzenini (kaset, kablo veya istasyon) lamba sayısına göre planlayın.",
      "6. Kombinasyonu ürün sayfasında kontrol edip teklif listesine ekleyin.",
      "## Sık sorulan sorular",
      "### Şarjlı masa lambası restoranda ne kadar dayanır?",
      "Premium seri düşük kademede 48 saate, orta kademede 24 saate kadar; Ekonomik seri düşük kademede 27 saate, orta kademede 16 saate kadar çalışır. Akşam servisinizin süresine göre kaç günde bir şarj gerektiğini kolayca hesaplayabilirsiniz.",
      "### Lambaların rengi salonuma özel yapılabilir mi?",
      "Metal gövdeli modeller boya veya kaplama ile farklı gövde renklerinde üretilir; ürün sayfasında sunulan renkleri RAL koduyla görebilirsiniz. Özel bir renk ihtiyacınız varsa teklif aşamasında konuşalım.",
      "### Kaç lamba almam gerektiğini nasıl hesaplarım?",
      "Genellikle her masaya bir lamba yeterlidir. Uzun grup masalarında birkaç lamba aralıklı dizilir. Bar tezgâhı ve bekleme alanını da sayıya eklemeyi unutmayın.",
      "Seçtiğiniz modelleri [ürünler](/urunler) sayfasında teklif listenize ekleyebilir ya da doğrudan [iletişim](/iletisim) sayfasından bize ulaşabilirsiniz. Tüm modeller için [şarjlı masa lambası](/urunler/sarjli-masa-lambasi) kategorisine göz atın.",
    ],
  },
  {
    title: "Restoran ve otelde ışık rengi: 2700 K, 3000 K ve 4000 K farkı",
    slug: "restoran-ve-otelde-isik-rengi-2700k-3000k-4000k",
    publishedAt: "2026-11-02T09:00:00.000Z",
    category: "Seçim Rehberi",
    image: IMG.capella,
    alt: "2700 K, 3000 K ve 4000 K ışıkla aydınlatılmış üç restoran masası",
    excerpt:
      "Kelvin değeri bir mekânın havasını belirler. 2700 K, 3000 K ve 4000 K ışığın farkını, restoran, kafe, otel ve mağazada hangisinin nerede kullanılacağını anlatıyoruz.",
    seoTags: ["renk sıcaklığı", "kelvin nedir", "2700k", "3000k", "4000k", "restoran aydınlatması", "otel aydınlatması"],
    metaTitle: "Işık Rengi Rehberi: 2700 K, 3000 K ve 4000 K Farkı",
    metaDescription:
      "Kelvin nedir, 2700 K, 3000 K ve 4000 K ışık arasındaki fark ne? Restoran, kafe, otel ve mağaza için doğru ışık rengini seçme rehberi.",
    body: [
      "Aynı salon, aynı mobilya ve aynı masa düzeniyle iki farklı mekân yaratmanın en hızlı yolu ışığın rengini değiştirmektir. Sıcak ışık altında akşam yemeği uzar, sohbet koyulaşır; soğuk ışık altında aynı salon bir kantin gibi görünür. Bu yazıda ışık renginin nasıl ifade edildiğini ve restoran, kafe, otel ve mağazada hangi değerin nerede kullanılacağını anlatıyoruz.",
      "## Kelvin nedir?",
      "Işığın rengi, renk sıcaklığı olarak Kelvin (K) birimiyle ifade edilir. Değer düştükçe ışık sarı ve turuncuya, yükseldikçe beyaz ve maviye kayar. İsim biraz ters gelir: \"sıcak\" ışık düşük Kelvin, \"soğuk\" ışık yüksek Kelvin değerindedir.",
      "Ticari aydınlatmada en sık karşılaşılan dört değer şunlardır:",
      "- **2700 K, sıcak beyaz:** Restoran masası, otel odası, akşam yemeği.",
      "- **3000 K, yumuşak beyaz:** Kafe, lobi, salon ve bekleme alanları.",
      "- **4000 K, doğal beyaz:** Ofis, mağaza, çalışma ve toplantı alanları.",
      "- **6500 K, gün ışığı:** Atölye, depo ve teknik alanlar.",
      "Renk sıcaklığı ışığın parlaklığı değildir. 2700 K bir lamba çok parlak, 4000 K bir lamba çok loş olabilir. Parlaklık watt ve lümenle, renk ise Kelvin ile ilgilidir. Bu iki kavramı ayrı düşünmek, aydınlatma kararlarını çok kolaylaştırır.",
      "## 2700 K: akşam yemeğinin ışığı",
      "2700 K, mum ışığına ve eski tip akkor ampule en yakın değerdir. Ten rengini canlı, ahşabı ve kumaşı sıcak gösterir; yemeğin rengini bozmaz. Göz akşam saatlerinde sıcak ışığa daha rahat uyum sağladığı için misafir kendini acele ettirilmiş hissetmez.",
      "Bu yüzden LUMENX şarjlı masa lambaları, garson çağırma lambaları ve kablosuz aplik ile lambaderlerin tamamı 2700 K ile gelir. Masa lambası misafire en yakın ışık kaynağıdır; burada sıcak ışık tercih etmek, mekânın geri kalanında hangi değer kullanılırsa kullanılsın masaya samimi bir hava verir.",
      "### 2700 K nerelerde kullanılır?",
      "- Restoran ve meyhane masaları",
      "- Otel odaları, başucu ve okuma köşeleri",
      "- Bar tezgâhları ve lounge alanları",
      "- Lobi ve resepsiyonda dekoratif masa lambaları",
      "## 3000 K: kafe ve lobi için dengeli beyaz",
      "3000 K hâlâ sıcak tarafta kalır ama 2700 K'ye göre daha temiz ve beyaz görünür. Gün boyunca açık olan kafelerde, otel lobilerinde ve bekleme alanlarında hem sıcaklık hem de netlik ister; 3000 K bu dengeyi kurar.",
      "Genel aydınlatmada 3000 K, masa üzerinde 2700 K kullanmak sık başvurulan bir katmanlama yöntemidir. Tavandan gelen ışık salonu okunur kılarken masa lambası küçük bir sıcak ada oluşturur. LUMENX armatürlerinin (spot, downlight, ray, lineer, sarkıt) çoğunda 3000 K ve 4000 K seçenekleri bulunur; dış mekân armatürleri de 3000 K ile gelir. Seçenekleri [armatürler](/urunler/armaturler) kategorisinde görebilirsiniz.",
      "## 4000 K: mağaza, ofis ve çalışma alanları",
      "4000 K doğal beyazdır; ne sarı ne mavi görünür. Ürünlerin gerçek rengini görmenin önemli olduğu mağazalarda, odaklanma gerektiren ofis ve toplantı odalarında tercih edilir. Kuyumcu vitrinlerinde de metallerin ve taşların parlaklığını öne çıkarmak için doğal beyaz kullanılır.",
      "Restoranda 4000 K'nin yeri mutfak, hazırlık alanı ve servis arkasıdır. Misafir alanında kullanıldığında yüzler solgun, yemekler daha az iştah açıcı görünür. Kahvaltı salonu gibi gün ışığının baskın olduğu alanlarda 3000 K, 4000 K'den genellikle daha dengeli sonuç verir.",
      "## Aynı mekânda farklı ışık renkleri: nasıl katmanlanır?",
      "Bir mekânda tek bir ışık rengi kullanmak zorunlu değildir; önemli olan geçişlerin bilinçli olmasıdır. Basit bir kural: misafirin oturduğu ve yemek yediği yer en sıcak, çalışılan ve ürün gösterilen yer en nötr olsun.",
      "1. **Restoran salonu:** Genel aydınlatma 3000 K, masa lambası 2700 K.",
      "2. **Otel lobisi:** Genel aydınlatma 3000 K, oturma gruplarında 2700 K masa lambası ve lambader.",
      "3. **Otel odası:** Başucu ve okuma ışığı 2700 K; banyo ayna ışığında daha nötr bir değer düşünülebilir.",
      "4. **Mağaza:** Raf ve vitrin 4000 K, kasa ve dinlenme köşesi 3000 K.",
      "Dikkat edilmesi gereken nokta, aynı alanda yan yana duran iki armatürün farklı Kelvin değerinde olmamasıdır. Örneğin aynı tavandaki spotların yarısı 3000 K, yarısı 4000 K olursa tavan lekeli görünür.",
      "## Işık rengi, malzeme ve abajur",
      "Işığın rengi, üzerine düştüğü malzemeyle birlikte algılanır. Aynı 2700 K ışık ahşap bir masada bal rengine döner, beyaz bir örtüde daha nötr görünür. Pirinç ve altın tonlu kaplamalar sıcak ışıkta parlar; krom ve mat siyah yüzeyler ise daha sakin kalır. Gövde rengini seçerken bu etkileşimi göz önünde bulundurmak, lambanın masada beklediğiniz gibi durmasını sağlar.",
      "Abajur da ışığın rengini değiştirir. Krem, keten veya kırmızı tonlu bir abajurdan geçen ışık, LED'in kendi renginden daha sıcak ve daha yumuşak görünür. Açık renkli kumaş abajurlar ışığı yayar ve masanın tamamını aydınlatır; metal ve opak başlıklar ise ışığı aşağıya, masanın ortasına toplar. Romantik ve loş bir salon için kumaş abajur, daha grafik ve modern bir salon için metal başlık iyi bir başlangıçtır.",
      "Duvar ve tavan renkleri de hesaba katılmalıdır. Koyu duvarlı salonlarda ışık yansımaz, masa üzerindeki ışık adası daha belirgin olur. Açık renkli duvarlarda ise masa lambasının ışığı salona da taşar ve genel aydınlatmayı biraz daha kısmak mümkün hale gelir.",
      "## Fotoğrafta ve gerçekte ışık rengi",
      "Ürün fotoğraflarında ışık rengi kameranın beyaz dengesine göre değişir. Sıcak bir lamba, fotoğraf makinesi tarafından nötrleştirildiğinde olduğundan daha beyaz görünebilir. Bu yüzden ışık rengine karar verirken fotoğrafa değil, Kelvin değerine bakın.",
      "LUMENX ürün sayfalarındaki 3D görüntüleyici, seçilen ışık rengini insan gözünün akşam ortamında algıladığına yakın bir şekilde gösterir. Lambanın gövde rengiyle ışığın birlikte nasıl durduğunu orada karşılaştırabilirsiniz. Örnek olarak [Capella](/urun/capella-sarjli-masa-lambasi) ürün sayfasına göz atabilirsiniz.",
      "## Sık sorulan sorular",
      "### Restoran için en iyi ışık rengi hangisi?",
      "Misafir masaları için 2700 K, salonun genel aydınlatması için 3000 K iyi bir başlangıçtır. Mutfak ve hazırlık alanlarında 4000 K tercih edilebilir.",
      "### 3000 K ile 2700 K arasındaki fark gözle görülür mü?",
      "Tek başına bakıldığında fark küçüktür; yan yana konduğunda 2700 K belirgin şekilde daha sarı, 3000 K daha beyaz görünür. Bu yüzden aynı alanda iki değeri karıştırmamak gerekir.",
      "### Şarjlı masa lambasının ışık rengi değiştirilebilir mi?",
      "LUMENX şarjlı masa lambaları 2700 K sabit ışık rengiyle gelir; değişen şey ışık seviyesidir. Üç kademe ile masadaki ışığı ortama göre ayarlayabilirsiniz.",
      "Mekânınız için hangi ışık renginin uygun olduğundan emin değilseniz [iletişim](/iletisim) sayfasından bize yazın. Masa lambaları için [şarjlı masa lambası](/urunler/sarjli-masa-lambasi) kategorisine, seçim kriterleri için [restoranlar için şarjlı masa lambası seçimi](/blog/restoranlar-icin-sarjli-masa-lambasi-nasil-secilir) yazımıza göz atın.",
    ],
  },
  {
    title: "Şarjlı masa lambası kaç saat yanar? Batarya ve şarj rehberi",
    slug: "sarjli-masa-lambasi-kac-saat-yanar",
    publishedAt: "2026-11-10T09:00:00.000Z",
    category: "Şarj ve Bakım",
    image: IMG.station27,
    alt: "Şarj istasyonunda şarj olan altın rengi şarjlı masa lambaları",
    excerpt:
      "Premium ve Ekonomik serinin kullanım ve şarj süreleri, kaset ile Type-C farkı ve masa sayısına göre 9, 18, 27 ya da 36'lı şarj istasyonu seçimi.",
    seoTags: ["şarjlı masa lambası kaç saat yanar", "şarjlı lamba batarya süresi", "şarj istasyonu", "masa lambası şarj istasyonu", "type-c şarjlı lamba"],
    metaTitle: "Şarjlı Masa Lambası Kaç Saat Yanar? Batarya ve Şarj",
    metaDescription:
      "Premium seri 48 saate, Ekonomik seri 27 saate kadar yanar. Şarj süreleri, kaset ve Type-C farkı, 9-36'lı şarj istasyonu seçimi.",
    body: [
      "İşletmeler şarjlı masa lambasına geçmeyi düşündüğünde ilk sorulan soru hep aynıdır: \"Bu lamba kaç saat yanar?\" Hemen ardından ikincisi gelir: \"Otuz lambayı her gün nasıl şarj edeceğiz?\" Bu yazıda iki sorunun cevabını rakamlarla veriyor, servis düzeninize göre doğru batarya serisini ve şarj çözümünü nasıl seçeceğinizi anlatıyoruz.",
      "## Kullanım süresi ışık kademesine bağlıdır",
      "Şarjlı bir lambanın ne kadar yanacağı, bataryanın kapasitesi kadar hangi kademede çalıştığına da bağlıdır. LUMENX şarjlı masa lambalarında üç ışık kademesi vardır ve kullanım süreleri şöyledir:",
      "- **Premium seri (1, 3, 5 W):** Düşük kademede 48 saat, orta kademede 24 saat, yüksek kademede 11 saat.",
      "- **Ekonomik seri (1, 2, 3 W):** Düşük kademede 27 saat, orta kademede 16 saat, yüksek kademede 10 saat.",
      "Premium seride 2 × 2200 mAh, Ekonomik seride 2200 mAh kapasiteli 3,7 V Li-ion batarya kullanılır. Işık kaynağı her iki seride de Samsung 2835 SMD LED'dir.",
      "## Servis düzeninize göre hesap",
      "Kaç günde bir şarj gerektiğini bulmak için kullanım süresini günlük yanma süresine bölmek yeterlidir. Örneğin lambalar her akşam 6 saat açık kalıyorsa:",
      "- Premium seri düşük kademede yaklaşık 8 akşam, orta kademede 4 akşam dayanır.",
      "- Ekonomik seri düşük kademede 4 akşam, orta kademede 2 akşam dayanır.",
      "Bu hesap, şarj planınızı kurarken iyi bir başlangıç noktasıdır. Yine de pratikte en güvenli yöntem, lambaları belli bir rutine bağlamaktır: örneğin her gece kapanışta ya da haftanın sabit günlerinde istasyona dizmek. Böylece bir lambanın servis ortasında sönmesi ihtimali ortadan kalkar.",
      "## Şarj süresi ve şarj yöntemi",
      "İki seri yalnızca kullanım süresinde değil, şarj biçiminde de ayrılır:",
      "- **Premium seri:** Şarj kaseti ve 5 V adaptörle şarj edilir, tam şarj yaklaşık 8 saat sürer. Işık kademesi dokunmatiktir, pil gövdesi N66 yanmaz plastikten üretilir.",
      "- **Ekonomik seri:** Type-C kabloyla şarj edilir, tam şarj yaklaşık 10 saat sürer. Işık kademesi butonla değişir, pil gövdesi ABS'dir.",
      "Her iki seride de şarj süresi bir gecelik kapanışa sığar. Lambaları servis bitiminde şarja koyduğunuzda ertesi gün açılışta hazır olurlar.",
      "### Kaset mi, kablo mu?",
      "Kasetli şarjda lamba kasete oturtulur; kablo takıp çıkarmak gerekmez. Yoğun işletmelerde personelin işini hızlandırır ve soket aşınmasını önler. Type-C kabloyla şarj ise ek ekipman gerektirmediği için az sayıda lambası olan işletmeler için pratik ve ekonomiktir.",
      "## Çok sayıda lamba nasıl şarj edilir?",
      "Beş lambayı tek tek prize takmak sorun değildir; otuz lambayı takmak ise her gece yarım saatlik bir iş demektir. Bu noktada şarj istasyonları devreye girer. Lambalar istasyondaki yuvalara oturur, kablo karmaşası olmaz ve hangi lambanın şarjda olduğu bir bakışta görülür.",
      "### Premium şarj istasyonları",
      "Premium istasyonlar 45 × 54 cm taban ölçüsünde, katlı bir raf yapısındadır. Kapasite arttıkça yükseklik artar, taban aynı kalır:",
      "- [9'lu Premium](/urun/9lu-sarj-istasyonu-premium): yükseklik 9 cm",
      "- [18'li Premium](/urun/18li-sarj-istasyonu-premium): yükseklik 61 cm",
      "- [27'li Premium](/urun/27li-sarj-istasyonu-premium): yükseklik 106 cm",
      "- [36'lı Premium](/urun/36li-sarj-istasyonu-premium): yükseklik 151 cm",
      "Tek tek şarj için [tekli şarj kaseti](/urun/tekli-sarj-kaseti) de mevcuttur. Bar tezgâhı veya resepsiyon gibi birkaç lambalık alanlarda kullanışlıdır.",
      "### Ekonomik şarj istasyonları",
      "Ekonomik istasyonlar 54 cm çapında, yuvarlak tablalı ve ayaklı bir yapıdadır: 9'lu (39 cm), 18'li (74 cm), 27'li (110 cm) ve 36'lı (147 cm). Type-C ile şarj edilen lambalar için ayrıca [10 çıkışlı Type-C çoklayıcı](/urun/10lu-type-c-coklayici-sarj-istasyonu-ekonomik) bulunur; 220 mm genişliğindeki bu kutu on lambayı tek prizden şarj eder.",
      "Hangi lamba ile hangi istasyonun eşleşeceğini teklif aşamasında, seçtiğiniz modellere göre birlikte netleştiriyoruz.",
      "## Premium mi, Ekonomik mi? Karar için birkaç senaryo",
      "Rakamlar tek başına karar vermeye yetmeyebilir. İşletmenizin günlük düzenine en yakın senaryoyu bulun:",
      "- **Her akşam uzun servis yapan restoran:** Lambalar her gün 6 saat ve üzeri yanıyorsa Premium serinin uzun kullanım süresi, şarjı kaçırdığınız bir günde bile servisin rahat geçmesini sağlar. Kasetli şarj, yoğun kapanışlarda personelin işini hızlandırır.",
      "- **Haftanın birkaç günü açık kafe veya etkinlik alanı:** Lambalar haftada birkaç akşam kullanılıyorsa Ekonomik seri bu ihtiyacı rahatça karşılar ve bütçeyi daha verimli kullanır.",
      "- **Az masalı butik işletme:** On lambanın altındaki işletmelerde Type-C kabloyla şarj, ek ekipman gerektirmediği için pratik bir başlangıçtır.",
      "- **Taşınan, sık el değiştiren lambalar:** Ekonomik seri ortalama 0,75 kg, Premium seri 0,95 kg ağırlığındadır. Daha ağır gövde masada daha sağlam durur; daha hafif gövde taşıması kolaydır.",
      "Kullanım hissi de bir kriterdir. Premium seride ışık kademesi dokunmatik olarak, Ekonomik seride butonla değişir. Misafirin de lambaya dokunacağı masalarda dokunmatik kontrol daha sade bir görünüm sağlar.",
      "## Masa sayısına göre istasyon seçimi",
      "İstasyon kapasitesini seçerken masa sayısını değil, lamba sayısını esas alın ve yedek lambaları da hesaba katın. Basit bir yaklaşım:",
      "1. Toplam lamba sayısını çıkarın (masalar, bar, bekleme alanı, yedekler).",
      "2. Bu sayıyı karşılayan en küçük istasyon kombinasyonunu seçin. Örneğin 30 lamba için bir 27'li istasyon yetmez; 36'lı tek istasyon ya da 18'li iki istasyon düşünülebilir.",
      "3. Katlı işletmelerde her kata ayrı bir istasyon koymak, lambaları merdivenden taşıma ihtiyacını ortadan kaldırır.",
      "4. İstasyonun duracağı yerin yakınında priz olduğundan ve alanın servis trafiğinin dışında kaldığından emin olun.",
      "## Sık sorulan sorular",
      "### Şarjlı masa lambası tam şarjla kaç gün dayanır?",
      "Günlük kullanım süresine ve kademeye bağlıdır. Akşam 6 saat düşük kademede çalışan bir Premium lamba yaklaşık 8 akşam, Ekonomik lamba yaklaşık 4 akşam dayanır.",
      "### Premium ve Ekonomik lambalar aynı istasyonda şarj edilir mi?",
      "İki serinin şarj yöntemi farklıdır: Premium seri kasetle, Ekonomik seri Type-C ile şarj olur ve her seri için ayrı istasyonlar bulunur. Seçtiğiniz modellere uygun istasyonu teklif aşamasında birlikte belirliyoruz.",
      "### Şarj istasyonu dış mekâna konulabilir mi?",
      "Hayır. Şarj istasyonları ve şarjlı masa lambaları iç mekân kullanımı içindir; istasyonu kuru ve kapalı bir alanda konumlandırın.",
      "Batarya ömrünü uzun tutmak için [şarjlı masa lambası bakımı](/blog/sarjli-masa-lambasi-bakimi-batarya-omru) yazımıza göz atın. Tüm lambalar [şarjlı masa lambası](/urunler/sarjli-masa-lambasi), istasyonlar [şarj istasyonları](/urunler/sarj-istasyonlari) kategorisinde. Lamba sayınıza göre öneri için [bize ulaşın](/iletisim).",
    ],
  },
  {
    title: "Kafe terası aydınlatması: şarjlı masa lambası dışarıda kullanılır mı?",
    slug: "kafe-teras-aydinlatmasi",
    publishedAt: "2026-11-18T09:00:00.000Z",
    category: "Mekân Aydınlatması",
    image: IMG.olena,
    alt: "Terasa açılan kafe kapısının önünde, iç mekândaki masada yanan şarjlı lambalar",
    excerpt:
      "Kafe ve restoran teraslarında masa ışığı nasıl planlanır? Kapalı teras, kış bahçesi ve açık teras için doğru çözümler ve IP koruma sınıfının önemi.",
    seoTags: ["teras aydınlatması", "kafe teras aydınlatması", "dış mekan masa lambası", "ip koruma sınıfı", "restoran bahçe aydınlatması"],
    metaTitle: "Kafe Terası Aydınlatması: Şarjlı Lamba Dışarıda Olur mu?",
    metaDescription:
      "Kafe terasında şarjlı masa lambası kullanılır mı? IP koruma sınıfı, kapalı ve açık teras farkı, dış mekân armatürleriyle teras aydınlatması.",
    body: [
      "Teras, kafe ve restoranların yaz akşamlarında en çok tercih edilen alanıdır. Gün batımından sonra terası tutmanın yolu da iyi bir aydınlatmadan geçer. Kablosuz olduğu için şarjlı masa lambası terasa taşınacak ilk ürün gibi görünür; ama burada dikkat edilmesi gereken önemli bir ayrıntı var: lambanın koruma sınıfı. Bu yazıda terasınızın tipine göre hangi ışığı nerede kullanabileceğinizi dürüstçe anlatıyoruz.",
      "## IP koruma sınıfı ne anlatır?",
      "Elektrikli ürünlerin toza ve suya karşı ne kadar korunduğu IP koduyla ifade edilir. İlk rakam katı cisimlere ve toza, ikinci rakam suya karşı korumayı gösterir. İkinci rakam 0 ise ürün suya karşı korumalı değildir.",
      "- **IP20:** Parmak büyüklüğündeki cisimlere karşı korumalı, suya karşı korumasız. İç mekân ürünüdür.",
      "- **IP54:** Toza karşı korumalı, her yönden su sıçramasına karşı korumalı.",
      "- **IP65:** Toza karşı tam korumalı, her yönden gelen su jetine karşı korumalı.",
      "LUMENX şarjlı masa lambaları ile kablosuz aplik ve lambaderler IP20 sınıfındadır; şarj istasyonları da iç mekân ürünüdür. Yani bu ürünler iç mekân için tasarlanmıştır; yağmur, çiy, sulama suyu veya yüksek nemle karşılaşacakları alanlarda kalıcı olarak kullanılmamalıdır.",
      "## Teras tipine göre çözüm",
      "Her teras aynı değildir. Doğru kararı vermek için önce terasınızın hangi gruba girdiğine bakın.",
      "Bir terasın tamamı tek bir gruba girmeyebilir. Örneğin binaya bitişik, üstü kapalı ve camla korunan bir şerit ile gökyüzüne açık bir ön bölüm aynı terasta yan yana bulunabilir. Bu durumda terası bölgelere ayırıp her bölge için ayrı karar vermek, hem güvenli hem de ekonomik bir aydınlatma planı ortaya çıkarır.",
      "### Kapalı teras ve kış bahçesi",
      "Camla çevrili, çatısı kapalı, yağmur ve nem almayan teraslar iç mekân gibi değerlendirilebilir. Bu alanlarda şarjlı masa lambaları salondaki gibi kullanılabilir. Isıtıcıların hemen yanına veya doğrudan güneş alan cam kenarına lamba koymamaya özen gösterin; bataryalı ürünler aşırı sıcaktan hoşlanmaz.",
      "### Üstü örtülü yarı açık teras",
      "Tente veya pergole altındaki, yanları açık teraslar en çok soru gelen alandır. Burada belirleyici olan suyla temas ihtimalidir. Yağmur yanlardan girebiliyor, sabah masalar yıkanıyor ya da gece çiy düşüyorsa lambaların masada kalması uygun değildir.",
      "Bu tür teraslarda pratik çözüm, lambaları servis süresince masaya koyup kapanışta içeri toplamaktır. Zaten her gece şarj istasyonuna dizilecek olan lambalar için bu ek bir iş yükü yaratmaz. Hava bozduğunda lambaları içeri alın; ıslanmış bir lambayı kurumadan şarja koymayın.",
      "### Açık teras ve bahçe",
      "Gökyüzüne açık teraslarda ve bahçelerde kalıcı aydınlatma için dış mekân ürünleri kullanılmalıdır. LUMENX'in [dış mekân](/urunler/dis-mekan) kategorisinde IP54 ve IP65 koruma sınıfında bollard, set üstü, aplik ve direk armatürleri bulunur. Bu armatürler 3000 K yumuşak beyaz ışıkla gelir ve masaların çevresini, yürüyüş yollarını ve cepheyi sabit olarak aydınlatır.",
      "## Katmanlı teras aydınlatması",
      "İyi bir teras aydınlatması tek bir kaynaktan değil, birkaç katmandan oluşur:",
      "1. **Çevre ve yol ışığı:** Bollard ve set üstü armatürler terasın sınırlarını ve geçişleri belirler, misafirin güvenle yürümesini sağlar.",
      "2. **Cephe ve duvar ışığı:** Dış mekân aplikleri duvarları yıkar, terasa derinlik verir ve tabelayı ya da girişi öne çıkarır.",
      "3. **Masa ışığı:** Kapalı veya korunaklı alanda şarjlı masa lambası, masayı salondaki gibi sıcak ve samimi bir adaya dönüştürür.",
      "Bu katmanlarda ışık renklerini uyumlu tutmak önemlidir. Dış mekân armatürlerinin 3000 K ışığı ile masa lambalarının 2700 K ışığı yan yana rahatça kullanılır; masa biraz daha sıcak kalır ve göz doğal olarak oraya çekilir. Işık renkleri hakkında daha fazla bilgi için [2700 K, 3000 K ve 4000 K farkı](/blog/restoran-ve-otelde-isik-rengi-2700k-3000k-4000k) yazımıza bakabilirsiniz.",
      "## Terasta masa lambası seçerken",
      "Kapalı veya korunaklı terasta masa lambası kullanacaksanız seçimde birkaç noktaya ayrıca dikkat edin:",
      "- **Ağırlık ve denge:** Terasta hava akımı ve yoğun trafik olur. Premium seri lambalar ortalama 0,95 kg, Ekonomik seri 0,75 kg ağırlığındadır; geniş tabanlı modeller daha dengeli durur.",
      "- **Batarya süresi:** Yaz akşamlarında teras servisi uzar. Uzun servislerde düşük kademede 48 saate kadar çalışan Premium seri rahatlık sağlar.",
      "- **Gövde malzemesi:** Metal gövdeler kolay silinir ve hızlı kurur. Kumaş abajurlu modelleri nemden uzak, tamamen kapalı alanlarda tercih edin.",
      "- **Form:** [Olena](/urun/olena-sarjli-masa-lambasi) gibi ince gövdeli ve düz başlıklı modeller küçük teras masalarında yer kaplamaz.",
      "## Terasta ışık seviyesi ve çevreye saygı",
      "Terasta göz, salona göre çok daha karanlık bir ortama uyum sağlar. Bu yüzden içeride düşük bulunan bir ışık seviyesi terasta yeterli, hatta fazla gelebilir. Şarjlı masa lambalarını terasta çoğunlukla düşük kademede kullanmak hem misafirin gözünü yormaz hem de bataryanın çok daha uzun dayanmasını sağlar.",
      "Dış mekân armatürlerinde ise kamaşmaya dikkat edin. Oturan misafirin göz hizasına doğrudan bakan güçlü bir ışık, terasın en rahatsız edici unsuru olur. Işığı zemine ve duvara yönlendiren armatürler, aynı ışık miktarıyla çok daha konforlu bir ortam yaratır.",
      "Teraslar çoğu zaman konutlara komşudur. Işığın yalnızca terası aydınlatması, karşı binaların pencerelerine ve gökyüzüne taşmaması hem komşuluk ilişkileri hem de terasın atmosferi için önemlidir. Aşağı yönlü bollard ve aplikler bu konuda yukarı bakan projektörlerden çok daha uygundur.",
      "## Sezon sonu",
      "Teras sezonu kapandığında, terasta kullanılan lambaları uzun süre depoya kaldırmadan önce kısmen şarj edip kuru bir yerde saklayın. Uzun süre kullanılmayacak bataryalı ürünlerin bakımına dair önerileri [şarjlı masa lambası bakımı](/blog/sarjli-masa-lambasi-bakimi-batarya-omru) yazımızda topladık.",
      "## Sık sorulan sorular",
      "### Şarjlı masa lambası yağmurda kullanılabilir mi?",
      "Hayır. IP20 sınıfındaki ürünler suya karşı korumalı değildir. Yağmur başladığında lambaları içeri alın ve tamamen kurumadan şarj etmeyin.",
      "### Açık bahçede masa ışığı için ne önerirsiniz?",
      "Sabit aydınlatma için IP54 veya IP65 sınıfında dış mekân armatürleri kullanın. Masada şarjlı lamba isterseniz yalnızca kuru havada, servis süresince kullanıp kapanışta içeri toplayın.",
      "### Dış mekân armatürlerinin ışık rengi nedir?",
      "LUMENX dış mekân armatürleri 3000 K yumuşak beyaz ışıkla gelir. Bu değer, iç mekândaki 2700 K masa lambalarıyla uyumlu bir geçiş sağlar.",
      "Teras projeniz için iç ve dış mekân ürünlerini birlikte planlamak isterseniz [iletişim](/iletisim) sayfasından bize ulaşın. Tüm ürünleri [ürünler](/urunler) sayfasında, masa lambalarını [şarjlı masa lambası](/urunler/sarjli-masa-lambasi) kategorisinde bulabilirsiniz.",
    ],
  },
  {
    title: "Otel aydınlatması: lobiden odaya kablosuz ışıkla planlama",
    slug: "otel-aydinlatmasi-planlama",
    publishedAt: "2026-11-26T09:00:00.000Z",
    category: "Mekân Aydınlatması",
    image: IMG.alpina,
    alt: "Otel lobisinde mermer yan sehpalarda yanan şarjlı masa lambaları",
    excerpt:
      "Lobi, restoran, lounge ve odalarda otel aydınlatması nasıl planlanır? Katmanlı ışık, doğru ışık rengi ve şarjlı, kablosuz ürünlerin otelde kullanımı.",
    seoTags: ["otel aydınlatması", "otel lobi aydınlatması", "otel odası aydınlatması", "kablosuz lambader", "şarjlı aplik"],
    metaTitle: "Otel Aydınlatması: Lobiden Odaya Planlama Rehberi",
    metaDescription:
      "Otel lobisi, restoranı, lounge alanı ve odaları için aydınlatma planı. Katmanlı ışık, 2700-3000 K ve şarjlı masa lambası, aplik, lambader.",
    body: [
      "Bir otelde misafirin ilk izlenimi lobide, son izlenimi odada oluşur. Aradaki her alanın (resepsiyon, lounge, restoran, koridor) kendi ışık ihtiyacı vardır ve bu alanların birbirine kopuk değil, aynı otelin parçası gibi hissettirmesi gerekir. Bu yazıda otel aydınlatmasını alan alan ele alıyor, kablosuz ve şarjlı ürünlerin bu plana nerede katkı sağladığını anlatıyoruz.",
      "## Katmanlı aydınlatma: genel, görev ve dekoratif",
      "Otel aydınlatmasının temelinde üç katman vardır:",
      "- **Genel aydınlatma:** Alanın tamamını okunur kılan tavan ışığı. Downlight, sıva altı ve lineer armatürler bu iş içindir.",
      "- **Görev aydınlatması:** Resepsiyon bankosu, okuma köşesi veya ayna gibi belirli bir işin yapıldığı noktaya yönelik ışık.",
      "- **Dekoratif ve vurgu ışığı:** Masa lambası, aplik ve lambader gibi göz hizasında duran, mekâna karakter veren ışık.",
      "Misafirin \"sıcak, davetkâr\" diye tarif ettiği ortamlar çoğunlukla genel ışığın biraz kısıldığı, dekoratif ışığın ise öne çıktığı ortamlardır. Planlamaya genel aydınlatmadan başlayıp dekoratif katmanla bitirmek iyi bir yöntemdir.",
      "## Lobi ve resepsiyon",
      "Lobi gün boyu açık bir alandır; sabah check-out, öğleden sonra bekleyen misafirler, akşam buluşmalar. Genel aydınlatmada 3000 K hem sıcak hem de net bir ortam sağlar. Resepsiyon bankosunda personelin evrak ve ekranla çalışabilmesi için yeterli görev ışığı gerekir.",
      "Oturma gruplarında ise masa lambası ve lambader devreye girer. Lobideki sehpa ve konsollar çoğu zaman prizden uzaktır; kablo çekmek zemini veya mobilya düzenini bozar. Şarjlı masa lambaları ve kablosuz lambaderler bu noktada mobilyayı istediğiniz yere koyma özgürlüğü verir. Mermer veya mozaik gövdeli masa lambaları resepsiyon ve lobi masalarında daha gösterişli bir etki yaratır.",
      "## Otel restoranı ve kahvaltı salonu",
      "Otel restoranı günün farklı saatlerinde farklı roller üstlenir. Sabah kahvaltı salonu olarak gün ışığına ve daha canlı bir ortama ihtiyaç duyar; akşam ise à la carte servis için daha loş ve sıcak bir hava ister.",
      "Bu dönüşümü sağlamanın en kolay yolu, genel aydınlatmayı kısılabilir tutup akşam servisinde masalara şarjlı lamba koymaktır. LUMENX şarjlı masa lambaları 2700 K sıcak beyaz ışıkla gelir ve üç kademeli ışık ayarı sunar. Kahvaltıda masalar boş kalabilir, akşam servisinden önce lambalar istasyondan alınıp masalara dağıtılır. Restoran masaları için seçim kriterlerini [restoranlar için şarjlı masa lambası](/blog/restoranlar-icin-sarjli-masa-lambasi-nasil-secilir) yazısında ayrıntılı ele aldık.",
      "## Lounge, bar ve havuz başı kapalı alanlar",
      "Lounge ve bar, otelin en atmosferik alanlarıdır. Burada genel ışık en düşük seviyede tutulur; tezgâh üzerinde ve oturma gruplarında küçük, sıcak ışık adaları oluşturulur. Bar tezgâhında birkaç şarjlı masa lambası, hem misafirin içkisini ve menüsünü görmesini sağlar hem de tezgâhı bir dekor öğesine dönüştürür.",
      "Kablosuz [aplik](/urunler/aplik) ve [lambaderler](/urunler/lambader) bu alanlarda özellikle kullanışlıdır. Şarjlı LED modülle çalıştıkları için duvara elektrik hattı çekmeden aplik koyabilir, lambaderi oturma grubunun yanına priz kaygısı olmadan yerleştirebilirsiniz. Işık seviyesi dokunmatik, üç kademeli olarak ayarlanır. [Alpina](/urun/alpina-lambader-kablosuz-modullu) gibi lambaderler koltuk yanında okuma ışığı görevi de görür.",
      "## Otel odası",
      "Oda, misafirin otelde en çok vakit geçirdiği alandır ve aydınlatması evdeki konforu hatırlatmalıdır. Odada genellikle şu ışıklar bulunur:",
      "1. **Giriş ve genel ışık:** Kapıdan girildiğinde odayı aydınlatan tavan ışığı.",
      "2. **Başucu ışığı:** Kitap okumak ve gece kalkmak için yatağın iki yanında ayrı ayrı kontrol edilebilen ışık.",
      "3. **Çalışma masası ışığı:** Dizüstü bilgisayar ve evrak için masaya yönelik ışık.",
      "4. **Dekoratif ışık:** Oturma köşesinde lambader veya pencere önünde masa lambası.",
      "Odada ışık rengi olarak 2700 K, misafirin dinlenmesine en uygun değerdir. Şarjlı masa lambaları başucu veya oturma köşesi için prize bağlı kalmadan konumlandırılabilir; ancak oda lambalarının düzenli şarjı için kat hizmetleri rutinine bir adım eklemek gerekir. Bu yüzden odada sabit başucu aydınlatması, şarjlı ürünleri ise oturma köşesi ve balkon kapısı önü gibi prizin uzak olduğu noktalar için düşünmek pratik bir dengedir.",
      "## Koridor ve ortak alanlar",
      "Koridorlar hem güvenli hem de sakin olmalıdır. Tavanda düşük parlaklıkta genel ışık ve duvarlarda ritmik aplikler, uzun koridorları daha kısa ve sıcak gösterir. Kat lobilerindeki sehpalarda bir masa lambası, koridoru bir geçiş alanından küçük bir bekleme köşesine dönüştürür.",
      "## Malzeme ve renk bütünlüğü",
      "Otelde aydınlatma ürünleri onlarca farklı alanda kullanılır; bu alanların aynı otelin parçası gibi görünmesi için malzeme ve renk dili ortak tutulmalıdır. Örneğin lobideki masa lambalarıyla restorandaki lambaların gövde rengi aynı RAL kodunda seçilirse, misafir bir alandan diğerine geçerken tutarlı bir kimlik hisseder.",
      "Farklı alanlarda farklı modeller kullanmak da mümkündür; burada ortak bir gövde rengi veya abajur tonu bağlayıcı unsur olur. Lobide mermer gövdeli gösterişli bir model, restoranda daha sade bir metal model ve lounge'da kumaş abajurlu bir lambader aynı renk paletinde buluşabilir. Ürün sayfalarında gövde rengi ve abajur seçeneklerini karşılaştırıp, 3D modeli olan ürünlerde kombinasyonu masada görebilirsiniz.",
      "Toplantı ve etkinlik salonları da ayrı bir başlık olarak düşünülmelidir. Gün içinde sunum ve toplantı için daha nötr ve parlak bir ışık, akşam davet ve gala yemeklerinde ise sıcak ve loş bir ortam gerekir. Kısılabilir genel aydınlatmanın yanında akşam etkinliklerinde masalara yerleştirilen şarjlı lambalar, salonu kabloya ve priz düzenine bağlı kalmadan birkaç dakika içinde dönüştürür.",
      "## Şarj ve operasyon planı",
      "Otelde onlarca şarjlı ürün kullanılacaksa şarj düzeni baştan planlanmalıdır. Her katın veya her alanın (restoran, lobi, bar) kendi şarj istasyonu olması, lambaların taşınma mesafesini kısaltır. LUMENX şarj istasyonları 9, 18, 27 ve 36 lamba kapasitesindedir. Kullanım ve şarj sürelerini [şarjlı masa lambası kaç saat yanar](/blog/sarjli-masa-lambasi-kac-saat-yanar) yazısında, tüm istasyonları [şarj istasyonları](/urunler/sarj-istasyonlari) kategorisinde bulabilirsiniz.",
      "## Sık sorulan sorular",
      "### Otel lobisi için hangi ışık rengi uygun?",
      "Genel aydınlatmada 3000 K, oturma gruplarındaki masa lambası ve lambaderlerde 2700 K iyi bir kombinasyondur. Lobi hem gün boyu net hem de akşam sıcak görünür.",
      "### Kablosuz aplik için duvara elektrik hattı gerekir mi?",
      "Hayır. Kablosuz aplikler şarjlı LED modülle çalışır, bu yüzden duvara hat çekmek gerekmez. Modülün şarjı için [aplik şarj modülü](/urun/aplik-sarj-modulu) sayfasına bakabilir, montajı proje bazında bizimle planlayabilirsiniz.",
      "### Otel restoranında kaç şarj istasyonu gerekir?",
      "Toplam lamba sayısını yedeklerle birlikte hesaplayın ve her servis alanına yakın bir istasyon planlayın. Farklı katlarda servis veriliyorsa her kat için ayrı istasyon taşıma yükünü azaltır.",
      "Otel projeniz için lobiden odaya bir ürün listesi oluşturmak isterseniz [iletişim](/iletisim) sayfasından bize ulaşın veya [ürünler](/urunler) sayfasından teklif listenizi hazırlayın.",
    ],
  },
  {
    title: "Şarjlı masa lambası bakımı: batarya ömrünü uzatmanın yolları",
    slug: "sarjli-masa-lambasi-bakimi-batarya-omru",
    publishedAt: "2026-12-03T09:00:00.000Z",
    category: "Şarj ve Bakım",
    image: IMG.amore,
    alt: "Mikrofiber bezle silinen altın rengi şarjlı masa lambası",
    excerpt:
      "Şarj alışkanlıkları, temizlik, depolama ve garanti: işletmenizdeki şarjlı masa lambalarının bataryasını ve görünümünü yıllarca korumak için pratik öneriler.",
    seoTags: ["şarjlı masa lambası bakımı", "batarya ömrü", "li-ion batarya bakımı", "şarjlı lamba temizliği", "şarjlı lamba şarj etme"],
    metaTitle: "Şarjlı Masa Lambası Bakımı ve Batarya Ömrü",
    metaDescription:
      "Şarjlı masa lambasının bataryasını ve görünümünü korumak için şarj, temizlik ve depolama önerileri. Metal, ahşap ve mermer gövde bakımı.",
    body: [
      "Şarjlı masa lambası, bir restoranda her gün elden ele geçen, masadan masaya taşınan, her gece şarja takılan bir üründür. Doğru alışkanlıklarla kullanıldığında yıllarca ilk günkü gibi çalışır; yanlış alışkanlıklar ise önce batarya süresini, sonra görünümü yıpratır. Bu yazıda personelinizle paylaşabileceğiniz pratik bir bakım rehberi bulacaksınız.",
      "## Bataryayı tanıyın",
      "LUMENX şarjlı masa lambalarında 3,7 V Li-ion batarya kullanılır: Premium seride 2 × 2200 mAh, Ekonomik seride 2200 mAh. Li-ion bataryalar telefon ve dizüstü bilgisayarlarda kullanılan teknolojidir; eski tip pillerdeki gibi \"hafıza\" sorunu yaşamazlar. Yani lambayı tamamen bitirmeden şarja koymak bataryaya zarar vermez.",
      "Li-ion bataryaları en çok yoran üç şey vardır: tamamen boş halde uzun süre beklemek, aşırı sıcak ve uygun olmayan şarj ekipmanı. Bakım önerilerinin çoğu bu üç noktadan çıkar.",
      "Her batarya zamanla kapasitesinin bir kısmını kaybeder; bu, Li-ion teknolojisinin doğal bir sonucudur. Bakımın amacı bu kaybı durdurmak değil, yavaşlatmaktır. Aynı gün alınmış iki lambadan biri düzenli şarj edilip serin bir yerde tutulurken diğeri sık sık tamamen boşaltılıp sıcak bir rafta bekletilirse, aradaki fark birkaç ay içinde kullanım süresinde kendini gösterir.",
      "## Doğru şarj alışkanlıkları",
      "- **Düzenli bir şarj rutini kurun.** Lambaları servis sonunda istasyona dizmek, hem lambanın servis ortasında sönmesini önler hem de bataryanın sürekli derin boşalmasını engeller.",
      "- **Orijinal şarj ekipmanını kullanın.** Premium seri şarj kaseti ve 5 V adaptörle, Ekonomik seri Type-C kabloyla şarj edilir. Farklı güçte adaptörler veya hasarlı kablolar kullanmayın.",
      "- **Tam şarj süresine izin verin.** Premium seride tam şarj yaklaşık 8 saat, Ekonomik seride yaklaşık 10 saat sürer. Kapanıştan açılışa kadar olan süre genellikle yeterlidir.",
      "- **Lambayı boş halde bekletmeyin.** Batarya bittiyse lambayı birkaç gün boş bırakmadan şarja koyun.",
      "- **Kademeyi ihtiyaca göre seçin.** Düşük kademe yalnızca daha uzun yanmakla kalmaz, bataryayı daha az yorar. Kullanım sürelerinin kademeye göre nasıl değiştiğini [şarjlı masa lambası kaç saat yanar](/blog/sarjli-masa-lambasi-kac-saat-yanar) yazısında anlattık.",
      "## Isı ve nem",
      "Bataryalı ürünler için en büyük düşmanlardan biri ısıdır. Lambaları ve şarj istasyonunu sıcak mutfak hattının, fırının, ısıtıcıların ve radyatörlerin yakınına koymayın. Yaz aylarında güneş alan cam önü veya araç içi gibi ısınan yerlerde bırakmayın.",
      "LUMENX şarjlı masa lambalarının koruma sınıfı IP20'dir; bu, suya karşı korumalı olmadıkları anlamına gelir. Masaya dökülen bir içecek lambanın gövdesine ulaştıysa lambayı hemen kapatın, kuru bir bezle silin ve tamamen kurumadan şarja koymayın. Teras kullanımında dikkat edilmesi gerekenleri [kafe terası aydınlatması](/blog/kafe-teras-aydinlatmasi) yazımızda bulabilirsiniz.",
      "## Gövde ve abajur temizliği",
      "Masa lambası gün boyu misafirin gözünün önündedir. Parmak izi, yağ ve toz lambanın görünümünü hızla bozar. Temizlikten önce lambayı kapatın ve şarjdan çıkarın.",
      "### Metal gövde",
      "Boyalı veya kaplamalı metal gövdeleri yumuşak, hafif nemli bir mikrofiber bezle silin ve hemen kurulayın. Aşındırıcı süngerler, çizici tozlar ve çözücü içeren kimyasallar boyayı ve kaplamayı matlaştırır. Parlak kaplamalarda kuru bir bezle son bir silme, su lekelerini önler.",
      "### Ahşap gövde",
      "Ahşap gövdeleri kuru veya çok hafif nemli bir bezle silin; ahşabı ıslak bırakmayın. Sıcak tabakların ve ıslak bardakların doğrudan ahşap gövdeye temas etmemesine dikkat edin.",
      "### Mermer gövde",
      "Mermer gözenekli bir taştır ve asitli maddelere karşı hassastır. Limon, sirke veya asit içeren temizlik ürünleri yüzeyde mat lekeler bırakabilir. Mermer gövdeli lambaları yalnızca hafif nemli yumuşak bir bezle silin, dökülen içecekleri beklemeden temizleyin.",
      "### Abajur",
      "Kumaş abajurları yumuşak bir fırça veya düşük güçte bir süpürge ucuyla tozdan arındırın; ıslak silmeyin. Cam, porselen ve mozaik başlıkları kuru veya hafif nemli bir bezle silebilirsiniz. Abajuru veya başlığı lamba yanarken temizlemeyin.",
      "## Uzun süreli depolama",
      "Sezonluk işletmelerde veya teras sezonu bittiğinde lambalar haftalarca kullanılmayabilir. Bu dönemde bataryayı korumak için:",
      "1. Lambaları tamamen boş ya da tam dolu değil, yarıya yakın şarjla depolayın.",
      "2. Kuru, serin ve doğrudan güneş almayan bir yerde, mümkünse kutusunda saklayın.",
      "3. Uzun depolamalarda birkaç haftada bir lambaları kontrol edin, gerekiyorsa kısa bir şarj verin.",
      "4. Sezon açılışında lambaları kullanmadan önce tam şarj edin.",
      "## Personel için kısa bir rutin",
      "Bakımın kalıcı olmasının yolu, onu personelin günlük işine yerleştirmektir. Örnek bir kapanış rutini:",
      "- Masalardaki lambaları kapatıp toplayın.",
      "- Gövdeleri kuru bir bezle silin, ıslanmış lamba varsa ayırın.",
      "- Lambaları şarj istasyonuna veya kasetlerine yerleştirin, yuvaya tam oturduklarını kontrol edin.",
      "- Açılışta lambaları istasyondan alıp masalara dağıtın.",
      "## Şarj istasyonu ve ekipmanın bakımı",
      "Lambalar kadar, onları şarj eden ekipman da bakım ister. Şarj istasyonunu kuru, havadar ve servis trafiğinin dışında bir alana yerleştirin. Üzerine malzeme yığılan, kapalı bir dolabın içine sıkışmış bir istasyon hem ısınır hem de lambaların doğru oturmasını zorlaştırır.",
      "- Yuvaları ve kasetleri ayda bir kuru bir bezle tozdan arındırın; yuvalara sıvı temas etmemesine dikkat edin.",
      "- Adaptör ve kabloları düzenli olarak kontrol edin. Ezilmiş, soyulmuş veya ısınan bir kabloyu kullanmaya devam etmeyin.",
      "- Type-C ile şarj edilen lambalarda kabloyu çekerek değil, fişten tutarak çıkarın; soket ve kablo daha uzun ömürlü olur.",
      "- İstasyonu besleyen prizi uzatma kablolarıyla zincirleme bağlamamaya özen gösterin.",
      "## Garanti ve servis",
      "LUMENX şarjlı masa lambalarının elektronik aksamı 2 yıl garantilidir. Bir lambanın kullanım süresinde belirgin bir düşüş fark ederseniz, lambayı farklı bir kaset veya kabloyla da deneyin; sorun devam ederse bizimle iletişime geçin. Elektronik aksama kendiniz müdahale etmeyin; batarya ve devre kartı yalnızca yetkili serviste açılmalıdır.",
      "## Sık sorulan sorular",
      "### Lambayı her gün şarj etmek bataryaya zarar verir mi?",
      "Hayır. Li-ion bataryalarda hafıza etkisi yoktur. Her gün düzenli şarj, bataryayı derin boşalmadan koruduğu için genellikle tercih edilen yöntemdir.",
      "### Lambanın gövdesi suyla yıkanabilir mi?",
      "Hayır. Lambalar IP20 sınıfındadır ve suya karşı korumalı değildir. Yalnızca hafif nemli bir bezle silin ve hemen kurulayın.",
      "### Batarya süresi kısaldı, ne yapmalıyım?",
      "Önce lambayı tam şarj edip düşük kademede deneyin, farklı bir şarj kaseti veya kablo ile tekrar şarj edin. Sorun devam ederse garanti kapsamında değerlendirmek için [bize ulaşın](/iletisim).",
      "Yeni lambalar veya şarj istasyonları için [şarjlı masa lambası](/urunler/sarjli-masa-lambasi) ve [şarj istasyonları](/urunler/sarj-istasyonlari) kategorilerine göz atabilirsiniz.",
    ],
  },
];

// Portable Text conversion

function spans(text, key, markDefs) {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m;
  const push = (t, marks = []) => t && out.push({ _type: "span", _key: `${key}s${out.length}`, text: t, marks });
  while ((m = re.exec(text))) {
    push(text.slice(last, m.index));
    if (m[1]) {
      const defKey = `${key}l${markDefs.length}`;
      markDefs.push({ _type: "link", _key: defKey, href: m[2] });
      push(m[1], [defKey]);
    } else push(m[3], ["strong"]);
    last = re.lastIndex;
  }
  push(text.slice(last));
  return out;
}

function toBlocks(lines, prefix) {
  return lines.map((line, i) => {
    const key = `${prefix}b${i}`;
    let style = "normal";
    let listItem;
    let text = line;
    if (line.startsWith("## ")) [style, text] = ["h2", line.slice(3)];
    else if (line.startsWith("### ")) [style, text] = ["h3", line.slice(4)];
    else if (line.startsWith("- ")) [listItem, text] = ["bullet", line.slice(2)];
    else if (/^\d+\. /.test(line)) [listItem, text] = ["number", line.replace(/^\d+\. /, "")];
    const markDefs = [];
    const block = { _type: "block", _key: key, style, markDefs, children: spans(text, key, markDefs) };
    if (listItem) Object.assign(block, { listItem, level: 1 });
    return block;
  });
}

const plain = (lines) => lines.join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

const docs = POSTS.map((p, i) => {
  const slug = turkishSlugify(p.slug);
  if (p.metaTitle.length > 60) throw new Error(`${slug}: metaTitle ${p.metaTitle.length} > 60`);
  if (p.metaDescription.length > 155) throw new Error(`${slug}: metaDescription ${p.metaDescription.length} > 155`);
  if (p.excerpt.length > 200) throw new Error(`${slug}: excerpt ${p.excerpt.length} > 200`);
  return {
    _id: `blogPost-${slug}`,
    _type: "blogPost",
    title: p.title,
    slug: { _type: "slug", current: slug },
    publishedAt: p.publishedAt,
    category: { _type: "reference", _ref: cat(p.category) },
    mainImage: { _type: "image", asset: { _type: "reference", _ref: p.image }, alt: p.alt },
    excerpt: p.excerpt,
    body: toBlocks(p.body, `p${i}`),
    seoTags: p.seoTags,
    seo: { _type: "seo", metaTitle: p.metaTitle, metaDescription: p.metaDescription, noIndex: false },
  };
});

// Internal links must point at existing pages.
const postSlugs = new Set(docs.map((d) => d.slug.current));
const hrefs = [...new Set(docs.flatMap((d) => d.body.flatMap((b) => b.markDefs.map((m) => m.href))))];
const known = await client.fetch(`{"p": *[_type=="product"].slug.current, "c": *[_type=="productCategory"].slug.current}`);
const bad = hrefs.filter((h) => {
  const [, kind, s] = h.split("/");
  if (kind === "urun") return !known.p.includes(s);
  if (kind === "urunler") return s !== undefined && !known.c.includes(s);
  if (kind === "blog") return !postSlugs.has(s);
  return !["iletisim"].includes(kind);
});
if (bad.length) throw new Error(`Unknown link targets: ${bad.join(", ")}`);

for (const d of docs) {
  const words = plain(POSTS[docs.indexOf(d)].body).split(/\s+/).length;
  console.log(`${d._id}  ${words} words  ${d.body.length} blocks  "${d.seo.metaTitle}" (${d.seo.metaTitle.length}/${d.seo.metaDescription.length})`);
}
console.log(`${hrefs.length} distinct links OK`);

if (DRY) {
  console.log("--dry: nothing written");
} else {
  const tx = client.transaction();
  for (const c of CATEGORIES) tx.createOrReplace(c);
  for (const d of docs) tx.createOrReplace(d);
  const existing = await client.fetch(`*[_id in $ids]._id`, { ids: DELETE });
  for (const id of DELETE) if (existing.includes(id)) tx.delete(id);
  await tx.commit();
  console.log(`Written: ${CATEGORIES.length} categories, ${docs.length} posts; deleted: ${existing.join(", ") || "none"}`);
}
