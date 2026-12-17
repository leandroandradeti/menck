import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const imageByPrefix: Record<string, string> = {
  ps: "pastel-dourado.webp",
  pd: "pastel-dourado.webp",
  "sl-01": "coxinha-frango.webp",
  "sl-02": "risoles-presunto-queijo.webp",
  "sl-03": "bolinho-queijo.webp",
  "sl-04": "bolinho-salsicha.webp",
  "sl-05": "bolinho-calabresa.webp",
  "sl-06": "croquete-carne.webp",
  "sl-07": "salgado-festa-cento.webp",
  "hr-01": "hot-roll-tradicional.webp",
  "hr-02": "hot-roll-variacao.webp",
  "hr-03": "hot-roll-variacao.webp",
  "hr-04": "hot-roll-variacao.webp",
  "hr-05": "hot-roll-misto-40.webp",
  "hr-06": "hot-roll-misto-40.webp",
  "bb-01": "refrigerante-pet-200.webp",
  "bb-02": "refrigerante-lata-350.webp",
  "bb-03": "refrigerante-momesso-600.webp",
  "bb-04": "suco-del-valle-450.webp",
};

async function main() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  for (const category of categories) {
    await prisma.category.update({
      where: { id: category.id },
      data: { description: "", imagePath: "", displayOrder: category.sortOrder },
    });
  }

  const products = await prisma.product.findMany({
    include: { options: true, images: true, category: true },
    orderBy: { id: "asc" },
  });

  for (const [index, product] of products.entries()) {
    const derivedName = imageByPrefix[product.externalId] || (product.externalId.startsWith("ps") || product.externalId.startsWith("pd") ? imageByPrefix.ps : "");
    await prisma.product.update({
      where: { id: product.id },
      data: {
        priceCents: Math.round(product.price * 100),
        displayOrder: index + 1,
        featured: product.badge !== "" || product.externalId === "hr-05" || product.externalId === "hr-06",
      },
    });
    for (const option of product.options) {
      await prisma.productOption.update({
        where: { id: option.id },
        data: { priceCents: Math.round(option.price * 100) },
      });
    }

    if (derivedName) {
      const derivedPath = `/uploads/products/${derivedName}`;
      const derivedFile = path.resolve(process.cwd(), `uploads/products/${derivedName}`);
      if (fs.existsSync(derivedFile)) {
        await prisma.productImage.updateMany({
          where: { productId: product.id },
          data: { path: derivedPath, filePath: derivedPath, fileName: derivedName, altText: product.name, isPrimary: true, isMain: true, displayOrder: 0 },
        });
      }
    }

    for (const [imageIndex, image] of product.images.entries()) {
      await prisma.productImage.update({
        where: { id: image.id },
        data: {
          fileName: path.basename(image.path) || `produto-${product.externalId}.webp`,
          filePath: image.path,
          altText: product.name,
          isPrimary: image.isMain || imageIndex === 0,
          isMain: image.isMain || imageIndex === 0,
          displayOrder: imageIndex,
        },
      });
    }

    await prisma.optionGroup.deleteMany({ where: { productId: product.id } });
    if (product.options.length) {
      const groupName = product.type === "flavor-select" ? "Sabor" : "Quantidade";
      const group = await prisma.optionGroup.create({
        data: {
          name: groupName,
          required: true,
          minSelections: 1,
          maxSelections: 1,
          displayOrder: 0,
          active: true,
          productId: product.id,
        },
      });
      await prisma.optionGroupItem.createMany({
        data: product.options.map((option, optionIndex) => ({
          name: option.fullLabel || option.label,
          additionalPrice: Math.round(option.price * 100),
          active: true,
          displayOrder: optionIndex,
          optionGroupId: group.id,
        })),
      });
    }
  }

  await prisma.setting.updateMany({
    data: {},
  });
  const settings = await prisma.setting.findMany();
  for (const setting of settings) {
    await prisma.setting.update({
      where: { key: setting.key },
      data: { settingKey: setting.key, settingValue: setting.value },
    });
  }

  console.log(`Normalizacao concluida: ${categories.length} categorias e ${products.length} produtos.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
