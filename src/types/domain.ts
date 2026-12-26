export type MenuView = "list" | "cards";

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  imagePath: string;
  sortOrder: number;
  displayOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: number;
  fileName: string;
  path: string;
  filePath: string;
  altText: string;
  isMain: boolean;
  isPrimary: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface ProductOption {
  id: number;
  label: string;
  fullLabel: string;
  price: number;
  priceCents: number;
  sortOrder: number;
}

export interface ProductAddon {
  id: number;
  name: string;
  price: number;
  priceCents: number;
  active: boolean;
}

export interface OptionGroupItem {
  id: number;
  name: string;
  additionalPrice: number;
  active: boolean;
  displayOrder: number;
}

export interface OptionGroup {
  id: number;
  name: string;
  description: string;
  required: boolean;
  minSelections: number;
  maxSelections: number;
  displayOrder: number;
  active: boolean;
  options: OptionGroupItem[];
}

export interface Product {
  id: number;
  externalId: string;
  name: string;
  description: string;
  price: number;
  priceCents: number;
  unitLabel: string;
  type: string;
  badge: string;
  badgeType: string;
  active: boolean;
  featured: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  categoryId: number;
  category: Category;
  images: ProductImage[];
  options: ProductOption[];
  addons: ProductAddon[];
  optionGroups: OptionGroup[];
}

export interface Setting {
  key: "whatsappNumber" | "defaultMenuView";
  value: string;
  updatedAt: string;
}

export interface StoreProfile {
  name: string;
  tagline: string;
  description: string;
  locale: string;
  currency: string;
  timeZone: string;
  logoPath: string;
  primaryColor: string;
  primaryDarkColor: string;
  contact: {
    phone: string;
    email: string;
    address: string;
    websiteUrl: string;
    socialUrl: string;
  };
}

export interface User {
  id: number;
  username: string;
  password: string;
  name: string;
  permissionType: "admin";
  active: boolean;
}

export type OrderStatus =
  | "aguardando_pagamento"
  | "pago"
  | "concluido"
  | "cancelado"
  | "nao_concretizado"
  | "aguardando_retirada"
  | "entregue"
  | "outro";

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  optionLabel: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface OrderHistory {
  id: number;
  fromStatus: OrderStatus | "";
  toStatus: OrderStatus;
  description: string;
  reason: string;
  createdAt: string;
  userId: number | null;
}

export interface Order {
  id: number;
  orderCode: string;
  checkoutToken: string;
  customerName: string;
  customerPhone: string;
  note: string;
  status: OrderStatus;
  totalCents: number;
  paidAt: string | null;
  completedAt: string | null;
  closedReason: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  history: OrderHistory[];
}

export type StoredProduct = Omit<Product, "category">;

export interface CatalogData {
  categories: Category[];
  products: StoredProduct[];
}

export interface MutableData {
  orders: Order[];
}
