import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function readOriginalCatalog() {
  const htmlPath = path.resolve(process.cwd(), "menck_hot_roll_pastelaria.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  const match = html.match(/const CATALOG = (\[[\s\S]*?\n    \]);/);
  if (!match) throw new Error("CATALOG not found in the original HTML");

  const fallbackImages = {
    pastelSalgado: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
    pastelEspecial: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80",
    pastelDoce: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80",
    coxinha: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80",
    salgadoFrito: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
    salgadoFesta: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    hotRoll: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    hotRollMisto: "https://images.unsplash.com/photo-1617196034183-421b4917c92d?auto=format&fit=crop&w=800&q=80",
    refrigerante: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80",
    suco: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80",
  };
  const context = vm.createContext({ FALLBACK_IMAGES: fallbackImages });
  return vm.runInContext(`(${match[1]})`, context) as Array<any>;
}

async function main() {
  fs.mkdirSync(path.resolve(process.cwd(), "data"), { recursive: true });
  fs.mkdirSync(path.resolve(process.cwd(), "uploads"), { recursive: true });

  const catalog = readOriginalCatalog();
  const categoryDefs = [
    ["pasteis-salgados", "Pastéis Salgados", 1],
    ["pasteis-doces", "Pastéis Doces", 2],
    ["salgados", "Salgados", 3],
    ["hot-rolls", "Hot Rolls", 4],
    ["bebidas", "Bebidas", 5],
  ] as const;

  for (const [slug, name, sortOrder] of categoryDefs) {
    await prisma.category.upsert({
      where: { slug },
      update: { name, sortOrder, active: true },
      create: { slug, name, sortOrder },
    });
  }

  for (const item of catalog) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: item.category } });
    await prisma.product.upsert({
      where: { externalId: item.id },
      update: {
        name: item.name,
        description: item.description,
        price: item.price || 0,
        priceCents: Math.round((item.price || 0) * 100),
        unitLabel: item.unitLabel || "",
        type: item.type || "simple",
        badge: item.badge || "",
        badgeType: item.badgeType || "",
        categoryId: category.id,
        active: true,
      },
      create: {
        externalId: item.id,
        name: item.name,
        description: item.description,
        price: item.price || 0,
        priceCents: Math.round((item.price || 0) * 100),
        unitLabel: item.unitLabel || "",
        type: item.type || "simple",
        badge: item.badge || "",
        badgeType: item.badgeType || "",
        categoryId: category.id,
        images: {
          create: [{ path: item.image, isMain: true }],
        },
      },
    });

    const product = await prisma.product.findUniqueOrThrow({ where: { externalId: item.id } });
    await prisma.productOption.deleteMany({ where: { productId: product.id } });
    await prisma.productAddon.deleteMany({ where: { productId: product.id } });

    if (item.variants) {
      await prisma.productOption.createMany({
        data: item.variants.map((variant: any, index: number) => ({
          label: variant.label,
          fullLabel: variant.fullLabel,
          price: variant.price,
          priceCents: Math.round(variant.price * 100),
          sortOrder: index,
          productId: product.id,
        })),
      });
    }
    if (item.flavors) {
      await prisma.productOption.createMany({
        data: item.flavors.map((flavor: string, index: number) => ({
          label: flavor,
          fullLabel: flavor,
          price: item.price,
          priceCents: Math.round(item.price * 100),
          sortOrder: index,
          productId: product.id,
        })),
      });
    }
  }

  await prisma.setting.upsert({
    where: { key: "whatsappNumber" },
    update: { value: process.env.WHATSAPP_NUMBER || "5511999999999" },
    create: { key: "whatsappNumber", value: process.env.WHATSAPP_NUMBER || "5511999999999" },
  });

  if (await prisma.user.count() === 0) {
    const username = process.env.ADMIN_INITIAL_USERNAME;
    const password = process.env.ADMIN_INITIAL_PASSWORD;
    if (!username || !/^[a-zA-Z0-9._-]{3,40}$/.test(username.trim()) || !password || password.length < 12) {
      throw new Error("Configure ADMIN_INITIAL_USERNAME e uma ADMIN_INITIAL_PASSWORD com pelo menos 12 caracteres.");
    }
    await prisma.user.create({
      data: {
        username: username.trim(),
        password: await bcrypt.hash(password, 12),
        name: process.env.ADMIN_INITIAL_NAME || "Administradora",
        firstAccess: true,
        permissionType: "admin",
      },
    });
  }

  console.log(`Seed concluido: ${catalog.length} produtos importados.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
