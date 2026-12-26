import { randomBytes } from "node:crypto";
import type { Order, OrderStatus } from "../types/domain";
import { jsonRepository } from "../repositories/json.repository";
import { getPublicCatalog } from "./catalog.service";

export const orderStatuses: OrderStatus[] = [
  "aguardando_pagamento",
  "pago",
  "concluido",
  "cancelado",
  "nao_concretizado",
  "aguardando_retirada",
  "entregue",
  "outro",
];

function readOrders(): Order[] {
  return jsonRepository.read<Order[]>("orders.json");
}

function writeOrders(orders: Order[]): void {
  jsonRepository.write("orders.json", orders);
}

function startOfBusinessDay(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day, 3);
}

function endOfBusinessDay(date: string): number {
  return startOfBusinessDay(date) + 24 * 60 * 60 * 1000 - 1;
}

export function createOrder(input: {
  checkoutToken: string;
  customerName: string;
  customerPhone: string;
  note?: string;
  items: Array<{ productId: number; optionId?: number | null; quantity: number }>;
}) {
  const orders = readOrders();
  const prior = orders.find((order) => order.checkoutToken === input.checkoutToken);
  if (prior) return { id: prior.id, orderCode: prior.orderCode, totalCents: prior.totalCents };

  const { products } = getPublicCatalog();
  const productById = new Map(products.map((product) => [product.id, product]));
  const resolvedItems = input.items.map((item, index) => {
    const product = productById.get(item.productId);
    if (!product || !product.active) throw new Error("Um produto do pedido não está mais disponível");
    const option = item.optionId ? product.options.find((candidate) => candidate.id === item.optionId) : undefined;
    if (item.optionId && !option) throw new Error(`Opção inválida para ${product.name}`);
    if (product.options.length > 0 && !option) throw new Error(`Selecione uma opção para ${product.name}`);
    const unitPriceCents = option?.priceCents ?? product.priceCents;
    return {
      id: index + 1,
      productId: product.id,
      productName: product.name,
      optionLabel: option?.fullLabel || option?.label || product.unitLabel,
      quantity: item.quantity,
      unitPriceCents,
      lineTotalCents: unitPriceCents * item.quantity,
    };
  });
  const totalCents = resolvedItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const now = new Date().toISOString();
  const order: Order = {
    id: Math.max(0, ...orders.map((item) => item.id)) + 1,
    orderCode: `MCK-${now.slice(0, 10).replace(/-/g, "")}-${randomBytes(8).toString("hex").toUpperCase()}`,
    checkoutToken: input.checkoutToken,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    note: input.note || "",
    status: "aguardando_pagamento",
    totalCents,
    paidAt: null,
    completedAt: null,
    closedReason: "",
    createdAt: now,
    updatedAt: now,
    items: resolvedItems,
    history: [{
      id: 1,
      fromStatus: "",
      toStatus: "aguardando_pagamento",
      description: "Pedido recebido pelo cardápio e enviado para contato via WhatsApp.",
      reason: "",
      createdAt: now,
      userId: null,
    }],
  };
  orders.push(order);
  writeOrders(orders);
  return { id: order.id, orderCode: order.orderCode, totalCents: order.totalCents };
}

export function getOrders(filters: { search?: string; status?: OrderStatus; from?: string; to?: string; closed?: boolean }) {
  const from = filters.from ? startOfBusinessDay(filters.from) : undefined;
  const to = filters.to ? endOfBusinessDay(filters.to) : undefined;
  const closedStatuses: OrderStatus[] = ["concluido", "entregue", "cancelado", "nao_concretizado", "outro"];
  return readOrders()
    .filter((order) => {
      const createdAt = Date.parse(order.createdAt);
      if (filters.status && order.status !== filters.status) return false;
      if (filters.closed && !closedStatuses.includes(order.status)) return false;
      if (from !== undefined && createdAt < from) return false;
      if (to !== undefined && createdAt > to) return false;
      if (filters.search) {
        const search = filters.search.toLowerCase();
        return [order.orderCode, order.customerName, order.customerPhone].some((value) => value.toLowerCase().includes(search));
      }
      return true;
    })
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .slice(0, 500);
}

export function updateOrderStatus(id: number, status: OrderStatus, reason: string, userId: number) {
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) throw new Error("Pedido não encontrado");
  const current = orders[index];
  if (status === current.status) return current;
  if (["concluido", "entregue", "cancelado", "nao_concretizado", "outro"].includes(current.status)) {
    throw new Error("Pedido encerrado; atualização concorrente não aplicada");
  }
  if (status === "pago" && current.status !== "aguardando_pagamento") throw new Error("O pagamento só pode ser confirmado em pedidos aguardando pagamento");
  if (["concluido", "entregue", "aguardando_retirada"].includes(status) && !current.paidAt) {
    throw new Error("Confirme o pagamento antes desta alteração");
  }
  const now = new Date().toISOString();
  const updated: Order = {
    ...current,
    status,
    paidAt: status === "pago" && !current.paidAt ? now : current.paidAt,
    completedAt: status === "concluido" || status === "entregue" ? now : current.completedAt,
    closedReason: reason || current.closedReason,
    updatedAt: now,
    history: [...current.history, {
      id: Math.max(0, ...current.history.map((item) => item.id)) + 1,
      fromStatus: current.status,
      toStatus: status,
      description: `Status alterado de ${current.status} para ${status}.`,
      reason,
      createdAt: now,
      userId,
    }],
  };
  orders[index] = updated;
  writeOrders(orders);
  return updated;
}

export function getReport(filters: { from?: string; to?: string }) {
  const from = filters.from ? startOfBusinessDay(filters.from) : undefined;
  const to = filters.to ? endOfBusinessDay(filters.to) : undefined;
  const orders = readOrders().filter((order) => {
    const createdAt = Date.parse(order.createdAt);
    return (from === undefined || createdAt >= from) && (to === undefined || createdAt <= to);
  });
  const paidOrders = readOrders().filter((order) => {
    if (!order.paidAt || ["cancelado", "nao_concretizado"].includes(order.status)) return false;
    const paidAt = Date.parse(order.paidAt);
    return (from === undefined || paidAt >= from) && (to === undefined || paidAt <= to);
  });
  const statusCounts = Object.fromEntries(orderStatuses.map((status) => [status, orders.filter((order) => order.status === status).length]))
  const salesByDay = new Map<string, number>();
  for (const order of paidOrders) {
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(order.paidAt!));
    salesByDay.set(day, (salesByDay.get(day) || 0) + order.totalCents);
  }
  const bestSellers = new Map<string, number>();
  for (const order of paidOrders) {
    for (const item of order.items) bestSellers.set(item.productName, (bestSellers.get(item.productName) || 0) + item.quantity);
  }
  const cancelReasons = paidOrders.length === 0 ? [] : [];
  const reasons = new Map<string, number>();
  for (const order of orders.filter((item) => ["cancelado", "nao_concretizado", "outro"].includes(item.status) && item.closedReason)) {
    reasons.set(order.closedReason, (reasons.get(order.closedReason) || 0) + 1);
  }
  const paidRevenueCents = paidOrders.reduce((sum, order) => sum + order.totalCents, 0);
  return {
    totalOrders: orders.length,
    statusCounts,
    paidOrdersCount: paidOrders.length,
    paidRevenueCents,
    averagePaidOrderCents: paidOrders.length ? Math.round(paidRevenueCents / paidOrders.length) : 0,
    salesByDay: [...salesByDay.entries()].map(([date, totalCents]) => ({ date, totalCents })).sort((left, right) => left.date.localeCompare(right.date)),
    cancelReasons: [...reasons.entries()].map(([reason, count]) => ({ reason, count })),
    bestSellers: [...bestSellers.entries()].map(([productName, quantity]) => ({ productName, quantity })).sort((left, right) => right.quantity - left.quantity).slice(0, 10),
  };
}
