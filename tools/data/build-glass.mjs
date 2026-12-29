// Opal glass ceiling and wall lamps (client's links, 2026-12-29) → tools/data/ext/g.json for import-external.mjs.
// Sizes come from the source's technical drawings; each shape is one product, its sizes are options.
// Usage: node tools/data/build-glass.mjs
import { writeFile } from "node:fs/promises";

const round = (...rows) => rows.map(([d, h]) => `Ø ${d} × ${h} cm`);
const L = [
  // [slug, name, category, source codes (last = photographed), text, use, sizes]
  ["kubbe", "Kubbe", "avize", ["122001", "122002", "122003", "122004"],
    "Kubbe, tavandan yarım küre gibi inen opal camıyla klasik bir tavan avizesidir. Cam ışığı süzer, ampulü göstermez.",
    "Dört ölçüsüyle koridordan salona kadar farklı büyüklükteki mekânlarda aynı seri kullanılabilir.", round([26, "10,5"], [32, 12], [40, "13,5"], [55, 15])],
  ["tambur", "Tambur", "avize", ["122005", "122006", "122007", "122008", "122009"],
    "Tambur, düz alt yüzü ve dik kenarlarıyla sade bir silindir formunda opal cam avizedir. Işık hem alttan hem yanlardan yayılır.",
    "Beş ölçüsü vardır; banyo, koridor, otel odası ve ofislerde kullanılır.", round([21, "6,5"], [26, 7], [31, 7], [40, "8,5"], [45, 11])],
  ["katman", "Katman", "avize", ["122010", "122011", "122012"],
    "Katman, kenarında üst üste binen ince cam halkalarla kademelenen opal bir tavan avizesidir. Halkalar ışığı çizgi çizgi yumuşatır.",
    "Alçak tavanlı odalarda, giriş ve koridorlarda dekoratif bir ana ışık olarak kullanılır.", round([26, "8,5"], [32, "9,5"], [40, "10,5"])],
  ["midye", "Midye", "avize", ["122013", "122014", "122015"],
    "Midye, kenarı içe oyulmuş opal camıyla iki ince diskin üst üste durduğu izlenimini verir. Basık gövdesi tavana yakın durur.",
    "Alçak tavanlı odalar, koridorlar ve kafe köşeleri için uygundur.", round([26, 8], [32, "8,5"], [40, 9])],
  ["hale", "Hale", "avize", ["122016", "122017", "122018"],
    "Hale, kalın cam çemberinin içinde geriye çekilmiş bir yüzey taşır. Işık yanınca ortadaki cam ile çember farklı tonlarda parlar.",
    "Yatak odası, otel odası ve bekleme alanlarında yumuşak bir ana ışık verir.", round([26, 8], [32, "8,5"], [40, 9])],
  ["buzul", "Buzul", "avize", ["122019", "122020"],
    "Buzul, net kenarlı kare opal camıyla küçük alanlar için yalın bir tavan avizesidir.",
    "Banyo, antre ve koridorlarda tek başına ya da aralıklı dizilerek kullanılır.", ["21 × 21 × 6,5 cm", "26 × 26 × 8 cm"]],
  ["bulut", "Bulut", "avize", ["122021"],
    "Bulut, köşeleri yuvarlatılmış ve ortası hafifçe aşağı inen kare opal camıyla yastık gibi yumuşak bir görünüm verir.",
    "Yatak odası, koridor ve küçük salonlarda kullanılır.", ["28 × 28 × 10,5 cm"]],
  ["pamuk", "Pamuk", "avize", ["122022", "122023", "122024"],
    "Pamuk, yuvarlatılmış köşeleri ve düz alt yüzüyle ince bir kare opal cam avizedir. Üç ölçüsü yan yana da uyumlu durur.",
    "Otel odası, ofis ve koridorlarda sade bir ana aydınlatma olarak kullanılır.", ["22,5 × 22,5 × 8 cm", "28,5 × 28,5 × 8,5 cm", "35,5 × 35,5 × 9 cm"]],
  ["kaval", "Kaval", "duvar-aplikleri", ["164001", "164002", "164003"],
    "Kaval, duvara dik oturan yarım silindir opal camdan oluşur. Işık camın yüzünden yayılırken alt ve üst uçlarından da duvara çıkar.",
    "Ayna yanlarında, koridorlarda ve merdiven duvarlarında kullanılır.", ["12 × 28 × 7 cm", "12 × 40 × 7 cm", "12 × 54 × 7 cm"]],
  ["mekik", "Mekik", "duvar-aplikleri", ["164004", "164005", "164006"],
    "Mekik, iki ucu incelen uzun oval camıyla dokuma mekiğini andıran zarif bir apliktir.",
    "Koridor, yatak başı ve ayna kenarlarında tek ya da çift olarak kullanılır.", ["11 × 28 × 9,5 cm", "11 × 40 × 9,5 cm", "11 × 54 × 9,5 cm"]],
  ["yelken", "Yelken", "duvar-aplikleri", ["164007", "164008"],
    "Yelken, öne doğru kavislenen dikey dilimli opal camıyla rüzgâr dolu bir yelkeni hatırlatır. Dilimler ışıkta ince gölgeler oluşturur.",
    "Otel koridorlarında, restoran duvarlarında ve giriş holünde kullanılır.", ["10 × 24 × 7,5 cm", "10 × 34 × 9 cm"]],
  ["hilal", "Hilal", "duvar-aplikleri", ["164009"],
    "Hilal, üstü açık yarım kâse biçiminde opal bir cam apliktir. Işığın bir kısmı camdan süzülür, bir kısmı tavana yükselir.",
    "Koridor, salon ve restoran duvarlarında dolaylı ışık vermek için kullanılır.", ["22,5 × 15 × 12,5 cm"]],
];

const products = L.map(([id, name, category, codes, text, use, sizes]) => {
  const wall = category === "duvar-aplikleri";
  const slug = `${id}-cam-${wall ? "aplik" : "tavan-avizesi"}`;
  return {
    key: `g-${id}`,
    name: `${name} Cam ${wall ? "Aplik" : "Tavan Avizesi"}`,
    slug,
    category,
    description: [text, use],
    images: [{ file: `tools/data/ext-images/g/${codes.at(-1)}.jpg` }],
    finishes: [],
    shades: ["cam-opal"],
    kelvin: [2700, 3000, 4000],
    options: sizes.length > 1 ? [{ name: "Ölçü", values: sizes }] : [],
    specs: [
      ["Cam", "Opal cam"],
      ["Kaide", "Metal, elektrostatik toz boyalı"],
      ["Ölçüler", sizes.join(", ")],
      ["Montaj", wall ? "Duvar" : "Tavana sıfır (sıva üstü)"],
      // replaces the category's made-to-order row: these are standard glass shapes
      ["Özelleştirme", sizes.length > 1 ? "Ölçü ve ışık rengi seçilir" : "Işık rengi seçilir"],
    ],
  };
});

await writeFile(new URL("./ext/g.json", import.meta.url), `${JSON.stringify({ source: "g", products }, null, 2)}\n`);
console.log(`${products.length} products`);
