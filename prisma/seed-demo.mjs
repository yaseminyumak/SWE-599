import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import sharp from "sharp";

const prisma = new PrismaClient();
const uploadDirectory = path.join(process.cwd(), "data", "uploads");

const ece = {
  userId: "elce-demo-user-knitting",
  email: "elce-demo-knitting@example.invalid",
  username: "elce_demo_orgu",
  name: "Ece (Örnek)",
  bio: "İlmeklerle yumuşak ve kullanışlı parçalar üreten örnek profil.",
};

const deniz = {
  userId: "elce-demo-user-ceramics",
  email: "elce-demo-ceramics@example.invalid",
  username: "elce_demo_seramik",
  name: "Deniz (Örnek)",
  bio: "Kil ile sade ve doğal parçalar üretmeyi seven örnek profil.",
};
const arda = {
  userId: "elce-demo-user-woodworking",
  email: "elce-demo-woodworking@example.invalid",
  username: "elce_demo_ahsap",
  name: "Arda (Örnek)",
  bio: "Ahşabın doğal dokusunu ortaya çıkarmayı seven örnek profil.",
};
const selin = {
  userId: "elce-demo-user-jewelry",
  email: "elce-demo-jewelry@example.invalid",
  username: "elce_demo_taki",
  name: "Selin (Örnek)",
  bio: "Boncukları ve renkleri bir araya getirmeyi seven örnek profil.",
};
const defne = {
  userId: "elce-demo-user-candles",
  email: "elce-demo-candles@example.invalid",
  username: "elce_demo_mum",
  name: "Defne (Örnek)",
  bio: "Doğal malzemelerle ev için küçük dokunuşlar yapan örnek profil.",
};
const duru = {
  userId: "elce-demo-user-paper",
  email: "elce-demo-paper@example.invalid",
  username: "elce_demo_kagit",
  name: "Duru (Örnek)",
  bio: "Kâğıt katlama ve renkli süslemelerle ilgilenen örnek profil.",
};
const zeynep = {
  userId: "elce-demo-user-sewing",
  email: "elce-demo-sewing@example.invalid",
  username: "elce_demo_dikis",
  name: "Zeynep (Örnek)",
  bio: "Kumaş parçalarına yeni hayat vermeyi seven örnek profil.",
};

const examples = [
  {
    ...deniz,
    projectId: "elce-demo-project-ceramics",
    title: "Mermer desenli seramik kâse",
    description: "Kil ile şekillendirilmiş, doğal tonlarda mermer desenli bir kâse. Her parçanın deseni kendine özgü.",
    category: "ceramics-clay",
    source: "ceramic-bowl.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd01.webp",
    materials: [{ name: "Seramik kili", quantity: "1 parça" }, { name: "Seramik sırları", quantity: "2 renk" }],
    tools: [{ name: "Modelleme aletleri" }],
    steps: ["Kile kâse biçimi ver ve yüzeyini düzelt.", "Kuruyan parçayı pişir ve desenli sırla tamamla."],
  },
  {
    ...ece,
    projectId: "elce-demo-project-knitting",
    title: "Yumuşacık örgü atkı",
    description: "Doğal renkli iplikle örülen, serin günlerde sıcacık tutan sade bir atkı.",
    category: "yarn-knitting",
    source: "knitting.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd02.webp",
    materials: [{ name: "Yün iplik", quantity: "2 yumak" }],
    tools: [{ name: "Örgü şişleri" }],
    steps: ["Şişe istediğin genişlikte ilmek at.", "Atkı istediğin uzunluğa ulaşana kadar ör ve ilmekleri kapat."],
  },
  {
    ...ece,
    projectId: "elce-demo-project-beanie",
    title: "Saç örgülü yün bere",
    description: "Yumuşak gri iplikle örülen, saç örgüsü desenli sıcacık bir bere.",
    category: "yarn-knitting",
    source: "knitted-beanie.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd04.webp",
    materials: [{ name: "Yün iplik", quantity: "1 yumak" }],
    tools: [{ name: "Örgü şişleri" }, { name: "Saç örgüsü şişi" }],
    steps: ["Berenin kenarı için lastik örgüyle başla.", "Saç örgüsü desenini ör ve tepe kısmını daraltarak tamamla."],
  },
  {
    ...ece,
    projectId: "elce-demo-project-crochet-bag",
    title: "Püsküllü tığ işi çanta",
    description: "Doğal tonlarda iplikle örülmüş, püskül detaylarıyla tamamlanan günlük bir çanta.",
    category: "yarn-knitting",
    source: "crocheted-bag.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd05.webp",
    materials: [{ name: "Pamuk iplik", quantity: "2 yumak" }],
    tools: [{ name: "Tığ" }, { name: "Makas" }],
    steps: ["Çantanın gövdesini tığ ile ör.", "Sapları ve püskülleri ekleyerek çantayı tamamla."],
  },
  {
    ...ece,
    projectId: "elce-demo-project-macrame-shelf",
    title: "Makrome duvar rafı",
    description: "Pamuk iplerle düğümlenen, küçük bitkilere ve kitaplara yer açan doğal bir duvar rafı.",
    category: "yarn-knitting",
    source: "macrame-wall.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd06.webp",
    materials: [{ name: "Makrome ipi", quantity: "1 bobin" }, { name: "Ahşap çubuk", quantity: "1 adet" }, { name: "Ahşap raf", quantity: "1 adet" }],
    tools: [{ name: "Makas" }, { name: "Mezura" }],
    steps: ["İpleri ahşap çubuğa bağlayıp makrome düğümleriyle deseni oluştur.", "Rafı sağlamca yerleştir ve iplerin uçlarını düzenle."],
  },
  {
    ...arda,
    projectId: "elce-demo-project-woodworking",
    title: "El yapımı ahşap kaşıklar",
    description: "Ahşabın doğal dokusunu koruyarak şekillendirilmiş, mutfakta kullanıma uygun kaşıklar.",
    category: "wood-carving-carpentry",
    source: "wooden-spoons.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd03.webp",
    materials: [{ name: "Gıda temasına uygun ahşap", quantity: "1 parça" }, { name: "Gıda temasına uygun ahşap yağı", quantity: "Az miktarda" }],
    tools: [{ name: "Oyma bıçağı" }, { name: "Zımpara" }],
    steps: ["Ahşaba kaşık biçimini çizip dikkatlice oy.", "Yüzeyi zımparala ve gıda temasına uygun yağ ile bitir."],
  },
  {
    ...selin,
    projectId: "elce-demo-project-bead-weaving",
    title: "Boncuk dokuma bileklik",
    description: "Renkli boncuklarla dokunan, gündelik kullanıma uygun bir bileklik.",
    category: "jewelry-accessory",
    source: "demo-bead-weaving.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd07.webp",
    materials: [{ name: "Renkli boncuklar", quantity: "1 karışım" }, { name: "Boncuk ipi", quantity: "1 makara" }],
    tools: [{ name: "Boncuk dokuma tezgâhı" }, { name: "Boncuk iğnesi" }],
    steps: ["Boncukları renklerine göre seç ve ipleri tezgâha yerleştir.", "Boncukları sıralayarak dokumayı tamamla ve ip uçlarını sabitle."],
    stepImages: ["ab189ff1-624d-4501-b223-7f6fc83cbd11.webp", "ab189ff1-624d-4501-b223-7f6fc83cbd07.webp"],
  },
  {
    ...defne,
    projectId: "elce-demo-project-beeswax-candles",
    title: "El yapımı balmumu mumlar",
    description: "Balmumuna daldırılarak hazırlanan, doğal dokulu ince mumlar.",
    category: "candle-soap-natural",
    source: "demo-beeswax-candles.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd08.webp",
    materials: [{ name: "Balmumu", quantity: "1 parça" }, { name: "Pamuk fitil", quantity: "İstenilen uzunlukta" }],
    tools: [{ name: "Isıya dayanıklı kap" }, { name: "Makas" }],
    steps: ["Balmumunu benmari usulü erit ve fitilleri hazırla.", "Fitilleri balmumuna aralıklarla daldırarak mumlara biçim ver."],
  },
  {
    ...duru,
    projectId: "elce-demo-project-origami",
    title: "Renkli origami turnaları",
    description: "Renkli kâğıtlarla katlanmış, birlikte sergilenebilen origami turnaları.",
    category: "paper-print",
    source: "demo-origami.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd09.webp",
    materials: [{ name: "Kare origami kâğıdı", quantity: "Çeşitli renklerde" }],
    tools: [{ name: "Cetvel" }],
    steps: ["Kare kâğıdı köşegenlerinden katlayarak temel biçimi oluştur.", "Kanatları ve baş kısmını katlayarak turnayı tamamla."],
  },
  {
    ...zeynep,
    projectId: "elce-demo-project-patchwork",
    title: "Renkli kırkyama örtü",
    description: "Farklı desen ve renklerde kumaş parçalarını bir araya getiren kırkyama örtü.",
    category: "sewing-upcycling",
    source: "demo-patchwork.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd10.webp",
    materials: [{ name: "Kumaş parçaları", quantity: "Çeşitli desenlerde" }, { name: "Dikiş ipliği", quantity: "1 makara" }],
    tools: [{ name: "Dikiş makinesi" }, { name: "Makas" }],
    steps: ["Kumaş parçalarını yerleştir ve kenarlarından birbirine dik.", "Parçaları birleştirip örtünün kenarlarını tamamla."],
    stepImages: ["ab189ff1-624d-4501-b223-7f6fc83cbd12.webp", "ab189ff1-624d-4501-b223-7f6fc83cbd10.webp"],
  },
  {
    ...ece,
    projectId: "elce-demo-project-crochet-blanket",
    title: "Pembe beyaz tığ işi battaniye",
    description: "Pembe ve beyaz iplerle örülen, yıldız biçimli yumuşak bir battaniye.",
    category: "yarn-knitting",
    source: "demo-crochet-blanket.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd13.webp",
    materials: [{ name: "Pembe ve beyaz iplik", quantity: "Birkaç yumak" }],
    tools: [{ name: "Tığ" }, { name: "Makas" }],
    steps: ["Merkezden başlayarak yıldız desenini oluştur.", "Renkleri sırayla değiştirerek battaniyeyi istediğin boyuta kadar ör."],
  },
  {
    ...zeynep,
    projectId: "elce-demo-project-floral-embroidery",
    title: "Çiçek buketi nakış kasnağı",
    description: "Renkli ipliklerle işlenmiş çiçek buketinden oluşan bir kasnak süsü.",
    category: "yarn-knitting",
    source: "demo-embroidery.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd14.webp",
    materials: [{ name: "Keten kumaş", quantity: "1 parça" }, { name: "Nakış iplikleri", quantity: "Çeşitli renklerde" }],
    tools: [{ name: "Nakış kasnağı" }, { name: "Nakış iğnesi" }],
    steps: ["Kumaşı kasnağa ger ve çiçek desenini çiz.", "Yaprakları ve çiçekleri renkli ipliklerle işle."],
    stepImages: [null, "ab189ff1-624d-4501-b223-7f6fc83cbd14.webp"],
  },
  {
    ...selin,
    projectId: "elce-demo-project-blue-bead-bracelet",
    title: "Mavi boncuklu bileklik",
    description: "Mavi tonlarındaki boncukların bir araya geldiği ışıltılı bir bileklik.",
    category: "jewelry-accessory",
    source: "demo-necklace.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd15.webp",
    materials: [{ name: "Mavi boncuklar", quantity: "1 karışım" }, { name: "Takı ipi", quantity: "1 parça" }, { name: "Kilit", quantity: "1 adet" }],
    tools: [{ name: "Boncuk iğnesi" }, { name: "Takı pensesi" }],
    steps: ["Boncukları renklerine göre seç ve ipliğe diz.", "Bilekliği uygun uzunlukta tamamlayıp kilidini sabitle."],
    stepImages: ["ab189ff1-624d-4501-b223-7f6fc83cbd11.webp", "ab189ff1-624d-4501-b223-7f6fc83cbd15.webp"],
  },
  {
    ...defne,
    projectId: "elce-demo-project-citrus-soap",
    title: "Narenciye kokulu sabun",
    description: "Sade ambalajıyla küçük bir hediye olarak da değerlendirilebilen el yapımı sabun.",
    category: "candle-soap-natural",
    source: "demo-soap.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd16.webp",
    materials: [{ name: "Hazır sabun bazı", quantity: "1 parça" }, { name: "Sabun yapımına uygun narenciye kokusu", quantity: "Ürün talimatına göre" }],
    tools: [{ name: "Sabun kalıbı" }, { name: "Isıya dayanıklı kap" }],
    steps: ["Hazır sabun bazını ürün talimatına göre erit ve kokuyu ekle.", "Karışımı kalıba dök ve tamamen sertleşince çıkar."],
  },
  {
    ...ece,
    projectId: "elce-demo-project-plant-hanger",
    title: "Makrome saksı askısı",
    description: "Doğal renkli iplerle düğümlenen, saksılara yer açan asma bir süs.",
    category: "yarn-knitting",
    source: "demo-plant-hangers.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd17.webp",
    materials: [{ name: "Makrome ipi", quantity: "1 bobin" }, { name: "Ahşap halka", quantity: "1 adet" }],
    tools: [{ name: "Makas" }, { name: "Mezura" }],
    steps: ["İpleri halkaya bağla ve eşit uzunlukta ayır.", "Düğümlerle saksıyı taşıyacak bölümü oluştur ve uçları düzenle."],
  },
  {
    ...selin,
    projectId: "elce-demo-project-floral-glass",
    title: "Çiçek desenli vitray pano",
    description: "Renkli camlardan oluşan, ışıkla birlikte canlanan çiçek desenli bir pano.",
    category: "resin-glass-decor",
    source: "demo-stained-glass.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd18.webp",
    materials: [{ name: "Renkli vitray camları", quantity: "Çeşitli renklerde" }, { name: "Pano çerçevesi", quantity: "1 adet" }],
    tools: [{ name: "Vitray araçları" }],
    steps: ["Çiçek desenini ve renk düzenini planla.", "Cam parçalarını bir vitray atölyesinde birleştirip panoyu tamamla."],
  },
  {
    ...deniz,
    projectId: "elce-demo-project-pottery-vase",
    title: "Çömlek tornasında kil vazo",
    description: "Çömlek tornasında şekillendirilen, doğal dokulu bir kil vazo.",
    category: "ceramics-clay",
    source: "demo-pottery-vase.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd19.webp",
    materials: [{ name: "Seramik kili", quantity: "1 parça" }, { name: "Seramik sır", quantity: "İstenilen renkte" }],
    tools: [{ name: "Çömlek tornası" }, { name: "Seramik modelleme aletleri" }],
    steps: ["Kili tornada ortala ve vazo şeklini oluştur.", "Parçayı kuruttuktan sonra seramik atölyesinde pişir ve sırla."],
    stepImages: ["ab189ff1-624d-4501-b223-7f6fc83cbd19.webp", null],
  },
  {
    ...duru,
    projectId: "elce-demo-project-watercolor-flowers",
    title: "Suluboya çiçek kartı",
    description: "Yumuşak renklerde suluboya çiçeklerle süslenmiş bir kâğıt çalışması.",
    category: "paper-print",
    source: "demo-watercolor.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd20.webp",
    materials: [{ name: "Suluboya kâğıdı", quantity: "1 yaprak" }, { name: "Suluboya", quantity: "Çeşitli renklerde" }],
    tools: [{ name: "Suluboya fırçası" }],
    steps: ["Kâğıt üzerine çiçek ve yaprakları hafifçe çiz.", "Suluboyayla deseni renklendir ve kurumaya bırak."],
  },
  {
    ...arda,
    projectId: "elce-demo-project-wooden-bird",
    title: "Ahşap kuş süsü",
    description: "Katmanlı ahşap parçalardan oluşan, asılarak sergilenebilen bir kuş süsü.",
    category: "wood-carving-carpentry",
    source: "demo-wooden-bird.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd21.webp",
    materials: [{ name: "Ahşap parçaları", quantity: "Birkaç parça" }, { name: "Askı ipi", quantity: "1 adet" }],
    tools: [{ name: "Zımpara" }, { name: "Ahşap işleme araçları" }],
    steps: ["Kuş biçimindeki parçaları hazırla ve yüzeylerini düzelt.", "Parçaları birleştir ve askı ipini tak."],
  },
  {
    ...deniz,
    projectId: "elce-demo-project-painted-clay-cup",
    title: "Çiçek desenli toprak fincan",
    description: "Sıcak toprak tonlarında, çiçek desenleriyle süslenmiş bir fincan ve tabağı.",
    category: "ceramics-clay",
    source: "demo-clay-cup.jpg",
    filename: "ab189ff1-624d-4501-b223-7f6fc83cbd22.webp",
    materials: [{ name: "Seramik kili", quantity: "1 parça" }, { name: "Gıda temasına uygun seramik sırları", quantity: "Çeşitli renklerde" }],
    tools: [{ name: "Seramik modelleme aletleri" }, { name: "Fırça" }],
    steps: ["Kilden fincan ve tabağı şekillendir.", "Kuruyan parçaları atölyede pişir, desenle ve uygun sırla tamamla."],
  },
];

const participants = [
  { userId: "elce-demo-user-aylin", email: "elce-demo-aylin@example.invalid", username: "elce_demo_aylin", name: "Aylin (Örnek)", bio: "El emeği projelerden ilham alan örnek profil." },
  { userId: "elce-demo-user-mert", email: "elce-demo-mert@example.invalid", username: "elce_demo_mert", name: "Mert (Örnek)", bio: "Yeni üretim fikirlerini keşfetmeyi seven örnek profil." },
  { userId: "elce-demo-user-elif", email: "elce-demo-elif@example.invalid", username: "elce_demo_elif", name: "Elif (Örnek)", bio: "Farklı el işi tekniklerini takip eden örnek profil." },
  { userId: "elce-demo-user-ayse", email: "elce-demo-ayse@example.invalid", username: "elce_demo_ayse", name: "Ayşe (Örnek)", bio: "Yaratıcı fikirlerden ilham alan örnek profil." },
  { userId: "elce-demo-user-cem", email: "elce-demo-cem@example.invalid", username: "elce_demo_cem", name: "Cem (Örnek)", bio: "El yapımı tasarımları keşfeden örnek profil." },
  { userId: "elce-demo-user-eda", email: "elce-demo-eda@example.invalid", username: "elce_demo_eda", name: "Eda (Örnek)", bio: "El emeği projeleri takip eden örnek profil." },
  { userId: "elce-demo-user-emre", email: "elce-demo-emre@example.invalid", username: "elce_demo_emre", name: "Emre (Örnek)", bio: "Üretim hikâyelerini okumayı seven örnek profil." },
  { userId: "elce-demo-user-esra", email: "elce-demo-esra@example.invalid", username: "elce_demo_esra", name: "Esra (Örnek)", bio: "Renkli el işi fikirlerinden ilham alan örnek profil." },
  { userId: "elce-demo-user-kaan", email: "elce-demo-kaan@example.invalid", username: "elce_demo_kaan", name: "Kaan (Örnek)", bio: "Farklı malzemelerle yapılan işleri takip eden örnek profil." },
  { userId: "elce-demo-user-melis", email: "elce-demo-melis@example.invalid", username: "elce_demo_melis", name: "Melis (Örnek)", bio: "El sanatları topluluğunu keşfeden örnek profil." },
  { userId: "elce-demo-user-ozan", email: "elce-demo-ozan@example.invalid", username: "elce_demo_ozan", name: "Ozan (Örnek)", bio: "El yapımı eşyalara ilgi duyan örnek profil." },
  { userId: "elce-demo-user-seda", email: "elce-demo-seda@example.invalid", username: "elce_demo_seda", name: "Seda (Örnek)", bio: "Yeni el işi teknikleri öğrenmeyi seven örnek profil." },
  { userId: "elce-demo-user-yagmur", email: "elce-demo-yagmur@example.invalid", username: "elce_demo_yagmur", name: "Yağmur (Örnek)", bio: "Üretim süreçlerinden ilham alan örnek profil." },
];

const extraImages = [
  { source: "demo-beads.jpg", filename: "ab189ff1-624d-4501-b223-7f6fc83cbd11.webp" },
  { source: "demo-sewing.jpg", filename: "ab189ff1-624d-4501-b223-7f6fc83cbd12.webp" },
];

const commentTexts = [
  "Ellerine sağlık, çok güzel olmuş!",
  "Paylaştığın için teşekkürler, ilham verdi.",
  "Detaylara gösterdiğin özen çok güzel.",
  "Böyle el emeği işleri görmeyi çok seviyorum.",
  "Anlatımın için teşekkürler, denemek istiyorum.",
  "Çok hoş bir çalışma olmuş, emeğine sağlık.",
  "Fikir ve uygulama harika, teşekkürler!",
  "Yapım aşamalarını paylaşman çok faydalı olmuş.",
  "Çok keyifli bir proje, eline sağlık!",
  "Renklerin uyumu çok hoşuma gitti.",
  "Bu fikri görmek beni de üretmeye heveslendirdi.",
  "Ne güzel bir emek, paylaşımın için teşekkürler.",
  "Sonuç çok güzel görünüyor, ellerine sağlık.",
  "Anlatımın anlaşılır olmuş, teşekkür ederim.",
  "Farklı teknikleri görmek çok ilham verici.",
  "Bu projeyi keşfettiğime sevindim!",
  "Emek ve yaratıcılık bir araya gelmiş.",
  "Çok güzel bir fikir, denemek için sabırsızlanıyorum.",
  "Böyle güzel işleri görmek günümü güzelleştirdi.",
  "Üretim sürecini paylaşman çok değerli.",
];

async function seed() {
  const createdFiles = [];
  try {
    await mkdir(uploadDirectory, { recursive: true, mode: 0o700 });
    for (const asset of [...examples, ...extraImages]) {
      const source = path.join(process.cwd(), "public", "images", asset.source);
      const target = path.join(uploadDirectory, asset.filename);
      const image = await sharp(source).rotate().webp({ quality: 85 }).toBuffer();
      try {
        await writeFile(target, image, { flag: "wx", mode: 0o600 });
        createdFiles.push(target);
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        if (!image.equals(await readFile(target))) {
          throw new Error(`Demo image already exists with different contents: ${asset.filename}`);
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      const users = [...new Map([...examples, ...participants].map((user) => [user.userId, user])).values()];
      for (const exampleUser of users) {
        const user = await tx.user.findUnique({ where: { id: exampleUser.userId } });
        if (user && user.email !== exampleUser.email) {
          throw new Error(`Demo user ID is already in use: ${exampleUser.userId}`);
        }
        if (!user) {
          const password = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
          await tx.user.create({
            data: {
              id: exampleUser.userId,
              email: exampleUser.email,
              username: exampleUser.username,
              name: exampleUser.name,
              bio: exampleUser.bio,
              password,
            },
          });
        }
      }

      for (const example of examples) {
        const project = await tx.craftProject.findUnique({ where: { id: example.projectId } });
        if (project && project.authorId !== example.userId) {
          throw new Error(`Demo project ID is already in use: ${example.projectId}`);
        }
        if (!project) {
          await tx.craftProject.create({
            data: {
              id: example.projectId,
              authorId: example.userId,
              title: example.title,
              description: example.description,
              category: example.category,
              mediaUrls: JSON.stringify([`/api/uploads/${example.filename}`]),
              materials: { create: example.materials },
              tools: { create: example.tools },
              steps: { create: example.steps.map((description, index) => ({
                order: index + 1,
                description,
                imageUrl: example.stepImages?.[index] ? `/api/uploads/${example.stepImages[index]}` : null,
              })) },
            },
          });
        }
      }

      for (const [index, example] of examples.entries()) {
        const otherUsers = users.filter((user) => user.userId !== example.userId);
        for (const user of otherUsers.slice(0, index)) {
          const where = { userId_projectId: { userId: user.userId, projectId: example.projectId } };
          if (!await tx.like.findUnique({ where })) {
            await tx.like.create({ data: {
              id: `elce-demo-like-${example.projectId}-${user.userId}`,
              userId: user.userId,
              projectId: example.projectId,
            } });
          }
        }
        for (const [commentIndex, user] of otherUsers.slice(0, examples.length - 1 - index).entries()) {
          const id = `elce-demo-comment-${example.projectId}-${user.userId}`;
          const comment = await tx.comment.findUnique({ where: { id } });
          if (comment && (comment.userId !== user.userId || comment.projectId !== example.projectId)) {
            throw new Error(`Demo comment ID is already in use: ${id}`);
          }
          if (!comment) {
            await tx.comment.create({ data: {
              id,
              userId: user.userId,
              projectId: example.projectId,
              content: commentTexts[(index + commentIndex) % commentTexts.length],
            } });
          }
        }
      }
    }, { timeout: 20000 });
  } catch (error) {
    for (const file of createdFiles) await unlink(file);
    throw error;
  }
}

seed()
  .then(() => console.log("Example profiles and projects are ready."))
  .catch((error) => {
    console.error("Could not create example content:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
