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

const examples = [
  {
    userId: "elce-demo-user-ceramics",
    email: "elce-demo-ceramics@example.invalid",
    username: "elce_demo_seramik",
    name: "Deniz (Örnek)",
    bio: "Kil ile sade ve doğal parçalar üretmeyi seven örnek profil.",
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
    userId: "elce-demo-user-woodworking",
    email: "elce-demo-woodworking@example.invalid",
    username: "elce_demo_ahsap",
    name: "Arda (Örnek)",
    bio: "Ahşabın doğal dokusunu ortaya çıkarmayı seven örnek profil.",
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
];

async function seed() {
  const createdFiles = [];
  try {
    await mkdir(uploadDirectory, { recursive: true, mode: 0o700 });
    for (const example of examples) {
      const source = path.join(process.cwd(), "public", "images", example.source);
      const target = path.join(uploadDirectory, example.filename);
      const image = await sharp(source).rotate().webp({ quality: 85 }).toBuffer();
      try {
        await writeFile(target, image, { flag: "wx", mode: 0o600 });
        createdFiles.push(target);
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        if (!image.equals(await readFile(target))) {
          throw new Error(`Demo image already exists with different contents: ${example.filename}`);
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      for (const example of examples) {
        const user = await tx.user.findUnique({ where: { id: example.userId } });
        if (user && user.email !== example.email) {
          throw new Error(`Demo user ID is already in use: ${example.userId}`);
        }
        if (!user) {
          const password = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
          await tx.user.create({
            data: {
              id: example.userId,
              email: example.email,
              username: example.username,
              name: example.name,
              bio: example.bio,
              password,
            },
          });
        }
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
              steps: { create: example.steps.map((description, index) => ({ order: index + 1, description })) },
            },
          });
        }
      }
    });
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
