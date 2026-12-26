import type { CatalogData, Category, Product, StoredProduct } from "../types/domain";
import { jsonRepository } from "../repositories/json.repository";
import { getSettings } from "./settings.service";

function readCatalog(): CatalogData {
  return jsonRepository.read<CatalogData>("catalog.json");
}

function writeCatalog(data: CatalogData): void {
  jsonRepository.write("catalog.json", data);
}

function withCategory(category: Category, product: StoredProduct): Product {
  return { ...product, category };
}

export function getPublicCatalog() {
  const data = readCatalog();
  const categories = data.categories
    .filter((category) => category.active)
    .sort((left, right) => left.sortOrder - right.sortOrder);
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const products = data.products
    .filter((product) => categoryById.has(product.categoryId))
    .sort((left, right) => left.id - right.id)
    .map((product) => withCategory(categoryById.get(product.categoryId)!, product));
  return { categories, products };
}

export function getAdminCategories() {
  const data = readCatalog();
  return data.categories
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((category) => ({
      ...category,
      _count: { products: data.products.filter((product) => product.categoryId === category.id).length },
    }));
}

export function getAdminProducts() {
  const data = readCatalog();
  const categoryById = new Map(data.categories.map((category) => [category.id, category]));
  return data.products
    .sort((left, right) => left.id - right.id)
    .map((product) => withCategory(categoryById.get(product.categoryId)!, product));
}

export function createCategory(input: Pick<Category, "name" | "slug"> & Partial<Category>) {
  const data = readCatalog();
  if (data.categories.some((category) => category.slug === input.slug)) throw new Error("Slug de categoria já existe");
  const now = new Date().toISOString();
  const category: Category = {
    id: Math.max(0, ...data.categories.map((item) => item.id)) + 1,
    slug: input.slug,
    name: input.name,
    description: input.description || "",
    imagePath: input.imagePath || "",
    sortOrder: input.sortOrder ?? data.categories.length,
    displayOrder: input.displayOrder ?? 0,
    active: input.active ?? true,
    createdAt: now,
    updatedAt: now,
  };
  data.categories.push(category);
  writeCatalog(data);
  return category;
}

export function updateCategory(id: number, input: Partial<Category>) {
  const data = readCatalog();
  const index = data.categories.findIndex((category) => category.id === id);
  if (index < 0) throw new Error("Categoria não encontrada");
  const current = data.categories[index];
  if (input.slug && data.categories.some((category) => category.id !== id && category.slug === input.slug)) {
    throw new Error("Slug de categoria já existe");
  }
  const updated = { ...current, ...input, id, updatedAt: new Date().toISOString() };
  data.categories[index] = updated;
  writeCatalog(data);
  return updated;
}

export function deleteCategory(id: number) {
  const data = readCatalog();
  if (data.products.some((product) => product.categoryId === id)) throw new Error("Categoria possui produtos");
  const category = data.categories.find((item) => item.id === id);
  if (!category) throw new Error("Categoria não encontrada");
  data.categories = data.categories.filter((item) => item.id !== id);
  writeCatalog(data);
  return category;
}

export function createProduct(input: {
  externalId: string;
  name: string;
  description?: string;
  price: number;
  unitLabel?: string;
  type?: string;
  badge?: string;
  badgeType?: string;
  active?: boolean;
  categoryId: number;
}) {
  const data = readCatalog();
  if (data.products.some((product) => product.externalId === input.externalId)) throw new Error("Código externo já existe");
  if (!data.categories.some((category) => category.id === input.categoryId)) throw new Error("Categoria não encontrada");
  const now = new Date().toISOString();
  const product: StoredProduct = {
    id: Math.max(0, ...data.products.map((item) => item.id)) + 1,
    externalId: input.externalId,
    name: input.name,
    description: input.description || "",
    price: input.price,
    priceCents: Math.round(input.price * 100),
    unitLabel: input.unitLabel || "",
    type: input.type || "simple",
    badge: input.badge || "",
    badgeType: input.badgeType || "",
    active: input.active ?? true,
    featured: false,
    displayOrder: 0,
    createdAt: now,
    updatedAt: now,
    categoryId: input.categoryId,
    images: [],
    options: [],
    addons: [],
    optionGroups: [],
  };
  data.products.push(product);
  writeCatalog(data);
  return withCategory(data.categories.find((category) => category.id === product.categoryId)!, product);
}

export function updateProduct(id: number, input: Partial<StoredProduct> & { price?: number }) {
  const data = readCatalog();
  const index = data.products.findIndex((product) => product.id === id);
  if (index < 0) throw new Error("Produto não encontrado");
  const current = data.products[index];
  if (input.externalId && data.products.some((product) => product.id !== id && product.externalId === input.externalId)) {
    throw new Error("Código externo já existe");
  }
  if (input.categoryId && !data.categories.some((category) => category.id === input.categoryId)) {
    throw new Error("Categoria não encontrada");
  }
  const updated: StoredProduct = {
    ...current,
    ...input,
    id,
    priceCents: input.price !== undefined ? Math.round(input.price * 100) : current.priceCents,
    updatedAt: new Date().toISOString(),
  };
  data.products[index] = updated;
  writeCatalog(data);
  return withCategory(data.categories.find((category) => category.id === updated.categoryId)!, updated);
}

export function deleteProduct(id: number) {
  const data = readCatalog();
  const product = data.products.find((item) => item.id === id);
  if (!product) throw new Error("Produto não encontrado");
  data.products = data.products.filter((item) => item.id !== id);
  writeCatalog(data);
  return product;
}

export function replaceProductOptions(productId: number, options: Array<{ label: string; fullLabel?: string; price: number }>) {
  const data = readCatalog();
  const product = data.products.find((item) => item.id === productId);
  if (!product) throw new Error("Produto não encontrado");
  product.options = options.map((option, index) => ({
    id: index + 1,
    label: option.label,
    fullLabel: option.fullLabel || option.label,
    price: option.price,
    priceCents: Math.round(option.price * 100),
    sortOrder: index,
  }));
  product.updatedAt = new Date().toISOString();
  writeCatalog(data);
  return withCategory(data.categories.find((category) => category.id === product.categoryId)!, product);
}

export function addProductImage(productId: number, image: { path: string; fileName: string }) {
  const data = readCatalog();
  const product = data.products.find((item) => item.id === productId);
  if (!product) throw new Error("Produto não encontrado");
  const now = new Date().toISOString();
  const added = {
    id: Math.max(0, ...product.images.map((item) => item.id)) + 1,
    fileName: image.fileName,
    path: image.path,
    filePath: image.path,
    altText: "",
    isMain: product.images.length === 0,
    isPrimary: product.images.length === 0,
    displayOrder: product.images.length,
    createdAt: now,
  };
  product.images.push(added);
  product.updatedAt = now;
  writeCatalog(data);
  return added;
}

export function deleteProductImage(imageId: number) {
  const data = readCatalog();
  for (const product of data.products) {
    const image = product.images.find((item) => item.id === imageId);
    if (!image) continue;
    product.images = product.images.filter((item) => item.id !== imageId);
    product.updatedAt = new Date().toISOString();
    writeCatalog(data);
    return image;
  }
  throw new Error("Imagem não encontrada");
}

export function exportCatalog() {
  const data = readCatalog();
  return { categories: data.categories, products: data.products, settings: getSettings() };
}

export function importCatalog(input: {
  categories?: Array<Pick<Category, "slug" | "name"> & Partial<Category>>;
  products?: Array<{
    externalId: string;
    name: string;
    description?: string;
    price: number;
    unitLabel?: string;
    type?: string;
    badge?: string;
    badgeType?: string;
    active?: boolean;
    categorySlug: string;
    options?: Array<{ label: string; fullLabel?: string; price: number }>;
  }>;
}) {
  const data = readCatalog();
  if (input.categories) {
    for (const category of input.categories) {
      const index = data.categories.findIndex((item) => item.slug === category.slug);
      if (index < 0) {
        const now = new Date().toISOString();
        data.categories.push({
          id: Math.max(0, ...data.categories.map((item) => item.id)) + 1,
          slug: category.slug,
          name: category.name,
          description: category.description || "",
          imagePath: category.imagePath || "",
          sortOrder: category.sortOrder ?? data.categories.length,
          displayOrder: category.displayOrder ?? 0,
          active: category.active ?? true,
          createdAt: now,
          updatedAt: now,
        });
      } else {
        data.categories[index] = { ...data.categories[index], ...category, updatedAt: new Date().toISOString() };
      }
    }
  }
  if (input.products) {
    for (const imported of input.products) {
      const category = data.categories.find((item) => item.slug === imported.categorySlug);
      if (!category) continue;
      const index = data.products.findIndex((item) => item.externalId === imported.externalId);
      const now = new Date().toISOString();
      const product: StoredProduct = {
        id: index < 0 ? Math.max(0, ...data.products.map((item) => item.id)) + 1 : data.products[index].id,
        externalId: imported.externalId,
        name: imported.name,
        description: imported.description || "",
        price: imported.price,
        priceCents: Math.round(imported.price * 100),
        unitLabel: imported.unitLabel || "",
        type: imported.type || "simple",
        badge: imported.badge || "",
        badgeType: imported.badgeType || "",
        active: imported.active ?? true,
        featured: index < 0 ? false : data.products[index].featured,
        displayOrder: index < 0 ? 0 : data.products[index].displayOrder,
        createdAt: index < 0 ? now : data.products[index].createdAt,
        updatedAt: now,
        categoryId: category.id,
        images: index < 0 ? [] : data.products[index].images,
        options: imported.options?.map((option, optionIndex) => ({
          id: optionIndex + 1,
          label: option.label,
          fullLabel: option.fullLabel || option.label,
          price: option.price,
          priceCents: Math.round(option.price * 100),
          sortOrder: optionIndex,
        })) || (index < 0 ? [] : data.products[index].options),
        addons: index < 0 ? [] : data.products[index].addons,
        optionGroups: index < 0 ? [] : data.products[index].optionGroups,
      };
      if (index < 0) data.products.push(product);
      else data.products[index] = product;
    }
  }
  writeCatalog(data);
}
