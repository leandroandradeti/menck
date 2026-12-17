import express, { NextFunction, Request, Response } from "express";
import session from "express-session";
import bcrypt from "bcrypt";
import multer from "multer";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./database/prisma";
import { environment } from "./config/environment";

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

const app = express();
const uploadDir = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
app.set("trust proxy", environment.isProduction ? 1 : false);

app.use(express.json({ limit: "10mb" }));
app.use(session({
  secret: environment.sessionSecret,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: { httpOnly: true, sameSite: "lax", secure: environment.isProduction, maxAge: 15 * 60 * 1000 },
}));

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
});

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) return res.status(401).json({ error: "Não autenticado" });
  prisma.user.findUnique({ where: { id: req.session.userId } })
    .then((user) => {
      if (!user?.active || user.permissionType !== "admin") {
        req.session.destroy(() => undefined);
        return res.status(401).json({ error: "Não autenticado" });
      }
      if (user.firstAccess && req.path.startsWith("/api/admin/")) {
        return res.status(403).json({ error: "Conclua a configuração da conta antes de acessar o painel." });
      }
      next();
    })
    .catch(next);
}

const loginAttempts = new Map<string, { failures: number; windowStartedAt: number; blockedUntil: number }>();
const maxLoginFailures = 5;
const loginBlockMs = 15 * 60 * 1000;

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve());
  });
}

function startOfBusinessDay(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 3));
}

function endOfBusinessDay(date: string): Date {
  return new Date(startOfBusinessDay(date).getTime() + 24 * 60 * 60 * 1000 - 1);
}

function dateRange(from?: string, to?: string) {
  return {
    ...(from ? { gte: startOfBusinessDay(from) } : {}),
    ...(to ? { lte: endOfBusinessDay(to) } : {}),
  };
}

async function productInclude() {
  return {
    category: true,
    images: { orderBy: { id: "asc" as const } },
    options: { orderBy: { sortOrder: "asc" as const } },
    addons: { where: { active: true }, orderBy: { id: "asc" as const } },
    optionGroups: { where: { active: true }, orderBy: { displayOrder: "asc" as const }, include: { options: { where: { active: true }, orderBy: { displayOrder: "asc" as const } } } },
  };
}

app.get("/api/catalog", async (_req, res, next) => {
  try {
    const [categories, products, whatsappSetting, defaultMenuViewSetting] = await Promise.all([
      prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { category: { active: true } },
        include: await productInclude(),
        orderBy: { id: "asc" },
      }),
      prisma.setting.findUnique({ where: { key: "whatsappNumber" } }),
      prisma.setting.findUnique({ where: { key: "defaultMenuView" } }),
    ]);
    res.json({
      categories,
      products,
      whatsappNumber: whatsappSetting?.value || environment.whatsappNumber,
      defaultMenuView: defaultMenuViewSetting?.value === "list" ? "list" : "cards",
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const schema = z.object({ username: z.string().min(1), password: z.string().min(1) });
    const { username, password } = schema.parse(req.body);
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    let attempt = loginAttempts.get(key) || { failures: 0, windowStartedAt: now, blockedUntil: 0 };
    if (attempt.blockedUntil > Date.now()) {
      res.setHeader("Retry-After", Math.ceil((attempt.blockedUntil - Date.now()) / 1000));
      return res.status(429).json({ error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." });
    }
    if (now - attempt.windowStartedAt >= loginBlockMs) {
      attempt = { failures: 0, windowStartedAt: now, blockedUntil: 0 };
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !user.active || user.permissionType !== "admin" || !(await bcrypt.compare(password, user.password))) {
      attempt.failures += 1;
      if (attempt.failures >= maxLoginFailures) {
        attempt.failures = 0;
        attempt.blockedUntil = Date.now() + loginBlockMs;
      }
      loginAttempts.set(key, attempt);
      if (loginAttempts.size > 5000) {
        for (const [ip, entry] of loginAttempts) {
          if (Date.now() - entry.windowStartedAt > loginBlockMs * 2 && entry.blockedUntil < Date.now()) loginAttempts.delete(ip);
        }
      }
      return res.status(401).json({ error: "Usuário ou senha inválidos" });
    }

    loginAttempts.delete(key);
    await regenerateSession(req);
    req.session.userId = user.id;
    res.json({ id: user.id, name: user.name, username: user.username, firstAccess: user.firstAccess });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ error: "Não foi possível encerrar a sessão" });
    res.clearCookie("connect.sid", { httpOnly: true, sameSite: "lax", secure: environment.isProduction });
    res.json({ ok: true });
  });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  res.json(user ? {
    id: user.id,
    name: user.name,
    username: user.username,
    firstAccess: user.firstAccess,
  } : null);
});

app.post("/api/auth/activity", requireAuth, (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/first-access", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9._-]+$/),
      password: z.string().min(12).max(128),
      confirmation: z.string().min(12).max(128),
    }).refine((data) => data.password === data.confirmation, {
      message: "As senhas não conferem",
      path: ["confirmation"],
    });
    const data = schema.parse(req.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    if (!user.firstAccess) return res.status(409).json({ error: "A configuração inicial já foi concluída" });

    const updated = await prisma.user.updateMany({
      where: { id: user.id, firstAccess: true },
      data: {
        name: data.name,
        username: data.username,
        password: await bcrypt.hash(data.password, 12),
        firstAccess: false,
      },
    });
    if (updated.count !== 1) return res.status(409).json({ error: "A configuração inicial já foi concluída" });
    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    await regenerateSession(req);
    req.session.userId = saved.id;
    res.json({ id: saved.id, name: saved.name, username: saved.username, firstAccess: false });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ error: "Esse nome de usuário já está em uso" });
    }
    next(error);
  }
});

app.put("/api/auth/account", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      name: z.string().trim().min(2).max(80).optional(),
      username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9._-]+$/).optional(),
      newPassword: z.string().min(12).max(128).optional(),
      confirmation: z.string().optional(),
    }).refine((data) => !data.newPassword || data.newPassword === data.confirmation, {
      message: "A nova senha e a confirmação devem ser iguais",
      path: ["confirmation"],
    });
    const data = schema.parse(req.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.session.userId } });
    if (user.firstAccess) return res.status(403).json({ error: "Conclua primeiro a configuração inicial da conta." });
    if (!(await bcrypt.compare(data.currentPassword, user.password))) {
      return res.status(401).json({ error: "Senha atual incorreta" });
    }
    if (!data.name && !data.username && !data.newPassword) {
      return res.status(400).json({ error: "Informe ao menos uma alteração" });
    }
    const saved = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.username ? { username: data.username } : {}),
        ...(data.newPassword ? { password: await bcrypt.hash(data.newPassword, 12) } : {}),
      },
    });
    await regenerateSession(req);
    req.session.userId = saved.id;
    res.json({ id: saved.id, name: saved.name, username: saved.username });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return res.status(409).json({ error: "Esse nome de usuário já está em uso" });
    }
    next(error);
  }
});

const orderStatuses = [
  "aguardando_pagamento",
  "pago",
  "concluido",
  "cancelado",
  "nao_concretizado",
  "aguardando_retirada",
  "entregue",
  "outro",
] as const;

app.post("/api/orders", async (req, res, next) => {
  try {
    const schema = z.object({
      checkoutToken: z.string().uuid(),
      customerName: z.string().trim().min(2).max(120),
      customerPhone: z.string().trim().min(8).max(30),
      note: z.string().trim().max(1000).optional(),
      items: z.array(z.object({
        productId: z.number().int().positive(),
        optionId: z.number().int().positive().nullable().optional(),
        quantity: z.number().int().min(1).max(99),
      })).min(1).max(50),
    });
    const data = schema.parse(req.body);
    const priorOrder = await prisma.order.findUnique({ where: { checkoutToken: data.checkoutToken } });
    if (priorOrder) return res.status(200).json({ id: priorOrder.id, orderCode: priorOrder.orderCode, totalCents: priorOrder.totalCents });

    const productIds = [...new Set(data.items.map((item) => item.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true, category: { active: true } },
      include: { options: true },
    });
    const productById = new Map(products.map((product) => [product.id, product]));
    const resolvedItems = data.items.map((item) => {
      const product = productById.get(item.productId);
      if (!product) throw new Error("Um produto do pedido não está mais disponível");
      const option = item.optionId ? product.options.find((candidate) => candidate.id === item.optionId) : undefined;
      if (item.optionId && !option) throw new Error(`Opção inválida para ${product.name}`);
      if (product.options.length > 0 && !option) throw new Error(`Selecione uma opção para ${product.name}`);
      const unitPriceCents = option?.priceCents ?? product.priceCents;
      return {
        productId: product.id,
        productName: product.name,
        optionLabel: option?.fullLabel || option?.label || product.unitLabel,
        quantity: item.quantity,
        unitPriceCents,
        lineTotalCents: unitPriceCents * item.quantity,
      };
    });
    const totalCents = resolvedItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
    const orderCode = `MCK-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randomBytes(8).toString("hex").toUpperCase()}`;

    const order = await prisma.$transaction(async (transaction) => {
      const created = await transaction.order.create({
        data: {
          orderCode,
          checkoutToken: data.checkoutToken,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          note: data.note || "",
          status: "aguardando_pagamento",
          totalCents,
          items: { create: resolvedItems },
          history: {
            create: {
              fromStatus: "",
              toStatus: "aguardando_pagamento",
              description: "Pedido recebido pelo cardápio e enviado para contato via WhatsApp.",
            },
          },
        },
      });
      return created;
    });
    res.status(201).json({ id: order.id, orderCode: order.orderCode, totalCents: order.totalCents });
  } catch (error) {
    if (error instanceof Error && /não está mais disponível|Opção inválida|Selecione uma opção/.test(error.message)) {
      return res.status(409).json({ error: error.message });
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      const data = req.body as { checkoutToken?: string };
      if (data.checkoutToken) {
        const order = await prisma.order.findUnique({ where: { checkoutToken: data.checkoutToken } });
        if (order) return res.status(200).json({ id: order.id, orderCode: order.orderCode, totalCents: order.totalCents });
      }
    }
    next(error);
  }
});

app.get("/api/admin/orders", requireAuth, async (req, res, next) => {
  try {
    const query = z.object({
      search: z.string().optional(),
      status: z.enum(orderStatuses).optional(),
      from: z.string().date().optional(),
      to: z.string().date().optional(),
      closed: z.enum(["true", "false"]).optional(),
    }).parse(req.query);
    const where: Prisma.OrderWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.closed === "true") where.status = { in: ["concluido", "entregue", "cancelado", "nao_concretizado", "outro"] };
    if (query.from || query.to) {
      where.createdAt = dateRange(query.from, query.to);
    }
    if (query.search) {
      where.OR = [
        { orderCode: { contains: query.search } },
        { customerName: { contains: query.search } },
        { customerPhone: { contains: query.search } },
      ];
    }
    res.json(await prisma.order.findMany({
      where,
      include: { items: true, history: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    }));
  } catch (error) {
    next(error);
  }
});

app.patch("/api/admin/orders/:id/status", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(orderStatuses),
      reason: z.string().trim().max(500).optional(),
    });
    const { status, reason = "" } = schema.parse(req.body);
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Pedido inválido" });
    const current = await prisma.order.findUnique({ where: { id } });
    if (!current) return res.status(404).json({ error: "Pedido não encontrado" });
    if ((status === "cancelado" || status === "nao_concretizado" || status === "outro") && !reason) {
      return res.status(400).json({ error: "Informe o motivo do encerramento" });
    }
    if (status === current.status) return res.json(current);

    const updated = await prisma.$transaction(async (transaction) => {
      const latest = await transaction.order.findUniqueOrThrow({ where: { id } });
      if (latest.status === status) return { order: latest, changed: false };
      if (["concluido", "entregue", "cancelado", "nao_concretizado", "outro"].includes(latest.status)) {
        throw new Error("Pedido encerrado; atualização concorrente não aplicada");
      }
      if (status === "pago" && latest.status !== "aguardando_pagamento") {
        throw new Error("O pagamento só pode ser confirmado em pedidos aguardando pagamento");
      }
      if (status === "concluido" || status === "entregue" || status === "aguardando_retirada") {
        if (!latest.paidAt) throw new Error("Confirme o pagamento antes desta alteração");
      }
      const changed = await transaction.order.updateMany({
        where: { id, status: latest.status },
        data: {
          status,
          ...(status === "pago" && !latest.paidAt ? { paidAt: new Date() } : {}),
          ...(status === "concluido" || status === "entregue" ? { completedAt: new Date() } : {}),
          ...(reason ? { closedReason: reason } : {}),
        },
      });
      if (changed.count !== 1) {
        const concurrent = await transaction.order.findUniqueOrThrow({ where: { id } });
        if (concurrent.status === status) return { order: concurrent, changed: false };
        throw new Error("O pedido foi alterado por outra operação. Atualize a tela e tente novamente.");
      }
      const order = await transaction.order.findUniqueOrThrow({ where: { id } });
      await transaction.orderHistory.create({
        data: {
          orderId: id,
          userId: req.session.userId,
          fromStatus: latest.status,
          toStatus: status,
          description: `Status alterado de ${latest.status} para ${status}.`,
          reason,
        },
      });
      return { order, changed: true };
    });
    res.json(updated.order);
  } catch (error) {
    if (error instanceof Error && /Pedido encerrado|O pagamento só pode|Confirme o pagamento|alterado por outra operação/.test(error.message)) {
      return res.status(409).json({ error: error.message });
    }
    next(error);
  }
});

app.get("/api/admin/reports", requireAuth, async (req, res, next) => {
  try {
    const query = z.object({ from: z.string().date().optional(), to: z.string().date().optional() }).parse(req.query);
    const createdRange = dateRange(query.from, query.to);
    const paidRange = dateRange(query.from, query.to);
    const [orders, paidOrders, statusCounts, cancelReasons, paidItems] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: createdRange },
        select: { status: true, totalCents: true, paidAt: true, createdAt: true, closedReason: true },
      }),
      prisma.order.findMany({
        where: {
          paidAt: { not: null, ...paidRange },
          status: { notIn: ["cancelado", "nao_concretizado"] },
        },
        select: { totalCents: true, paidAt: true },
      }),
      prisma.order.groupBy({ by: ["status"], where: { createdAt: createdRange }, _count: { _all: true } }),
      prisma.order.groupBy({
        by: ["closedReason"],
        where: { createdAt: createdRange, status: { in: ["cancelado", "nao_concretizado", "outro"] }, closedReason: { not: "" } },
        _count: { _all: true },
      }),
      prisma.orderItem.findMany({
        where: {
          order: {
            paidAt: { not: null, ...paidRange },
            status: { notIn: ["cancelado", "nao_concretizado"] },
          },
        },
        select: { productName: true, quantity: true },
      }),
    ]);
    const salesByDay = new Map<string, number>();
    for (const order of paidOrders) {
      const day = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(order.paidAt!);
      salesByDay.set(day, (salesByDay.get(day) || 0) + order.totalCents);
    }
    const bestSellers = new Map<string, number>();
    for (const item of paidItems) bestSellers.set(item.productName, (bestSellers.get(item.productName) || 0) + item.quantity);
    res.json({
      totalOrders: orders.length,
      statusCounts: Object.fromEntries(statusCounts.map((entry) => [entry.status, entry._count._all])),
      paidOrdersCount: paidOrders.length,
      paidRevenueCents: paidOrders.reduce((sum, order) => sum + order.totalCents, 0),
      averagePaidOrderCents: paidOrders.length ? Math.round(paidOrders.reduce((sum, order) => sum + order.totalCents, 0) / paidOrders.length) : 0,
      salesByDay: [...salesByDay.entries()].map(([date, totalCents]) => ({ date, totalCents })).sort((a, b) => a.date.localeCompare(b.date)),
      cancelReasons: cancelReasons.map((entry) => ({ reason: entry.closedReason, count: entry._count._all })),
      bestSellers: [...bestSellers.entries()].map(([productName, quantity]) => ({ productName, quantity })).sort((a, b) => b.quantity - a.quantity).slice(0, 10),
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/categories", requireAuth, async (_req, res) => {
  res.json(await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } }));
});

app.post("/api/admin/categories", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({ name: z.string().min(1), slug: z.string().min(1), description: z.string().optional(), imagePath: z.string().optional(), active: z.boolean().optional() });
    const data = schema.parse(req.body);
    const count = await prisma.category.count();
    res.status(201).json(await prisma.category.create({ data: { ...data, sortOrder: count } }));
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/categories/:id", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({ name: z.string().min(1).optional(), slug: z.string().min(1).optional(), description: z.string().optional(), imagePath: z.string().optional(), active: z.boolean().optional(), sortOrder: z.number().optional(), displayOrder: z.number().optional() });
    res.json(await prisma.category.update({ where: { id: Number(req.params.id) }, data: schema.parse(req.body) }));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/categories/:id", requireAuth, async (req, res, next) => {
  try {
    res.json(await prisma.category.delete({ where: { id: Number(req.params.id) } }));
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/products", requireAuth, async (_req, res) => {
  res.json(await prisma.product.findMany({ include: await productInclude(), orderBy: { id: "asc" } }));
});

app.post("/api/admin/products", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      externalId: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
      price: z.number().nonnegative(),
      unitLabel: z.string().optional(),
      type: z.string().optional(),
      badge: z.string().optional(),
      badgeType: z.string().optional(),
      active: z.boolean().optional(),
      categoryId: z.number().int(),
    });
    const data = schema.parse(req.body);
    res.status(201).json(
      await prisma.product.create({
        data: { ...data, priceCents: Math.round(data.price * 100) },
        include: await productInclude(),
      }),
    );
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/products/:id", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      externalId: z.string().min(1).optional(),
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      price: z.number().nonnegative().optional(),
      unitLabel: z.string().optional(),
      type: z.string().optional(),
      badge: z.string().optional(),
      badgeType: z.string().optional(),
      active: z.boolean().optional(),
      categoryId: z.number().int().optional(),
    });
    const data = schema.parse(req.body);
    res.json(
      await prisma.product.update({
        where: { id: Number(req.params.id) },
        data: { ...data, ...(data.price !== undefined ? { priceCents: Math.round(data.price * 100) } : {}) },
        include: await productInclude(),
      }),
    );
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/products/:id", requireAuth, async (req, res, next) => {
  try {
    res.json(await prisma.product.delete({ where: { id: Number(req.params.id) } }));
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/products/:id/options", requireAuth, async (req, res, next) => {
  try {
    const schema = z.array(z.object({ label: z.string().min(1), fullLabel: z.string().optional(), price: z.number().nonnegative() }));
    const productId = Number(req.params.id);
    const options = schema.parse(req.body);
    await prisma.productOption.deleteMany({ where: { productId } });
    await prisma.productOption.createMany({
      data: options.map((option, index) => ({
        ...option,
        fullLabel: option.fullLabel || option.label,
        priceCents: Math.round(option.price * 100),
        sortOrder: index,
        productId,
      })),
    });
    res.json(await prisma.product.findUnique({ where: { id: productId }, include: await productInclude() }));
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/products/:id/images", requireAuth, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Imagem não enviada" });
    const parsed = path.parse(req.file.path);
    const webpPath = path.join(parsed.dir, `${parsed.name}.webp`);
    await sharp(req.file.path).rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(webpPath);
    fs.unlinkSync(req.file.path);
    const relativePath = `/uploads/${path.basename(webpPath)}`;
    const productId = Number(req.params.id);
    const existing = await prisma.productImage.count({ where: { productId } });
    const fileName = path.basename(webpPath);
    const image = await prisma.productImage.create({
      data: {
        productId,
        path: relativePath,
        filePath: relativePath,
        fileName,
        altText: "",
        isMain: existing === 0,
        isPrimary: existing === 0,
        displayOrder: existing,
      },
    });
    res.status(201).json(image);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/images/:id", requireAuth, async (req, res, next) => {
  try {
    const image = await prisma.productImage.findUnique({ where: { id: Number(req.params.id) } });
    if (!image) return res.status(404).json({ error: "Imagem não encontrada" });
    if (image.path.startsWith("/uploads/")) {
      const filePath = path.resolve(process.cwd(), `.${image.path}`);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.json(await prisma.productImage.delete({ where: { id: image.id } }));
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/settings", requireAuth, async (_req, res) => {
  res.json(await prisma.setting.findMany());
});

app.put("/api/admin/settings", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      whatsappNumber: z.string().min(8),
      defaultMenuView: z.enum(["list", "cards"]).optional(),
    });
    const data = schema.parse(req.body);
    const updates = [
      prisma.setting.upsert({
        where: { key: "whatsappNumber" },
        update: { value: data.whatsappNumber },
        create: { key: "whatsappNumber", value: data.whatsappNumber },
      }),
    ];
    if (data.defaultMenuView) {
      updates.push(prisma.setting.upsert({
        where: { key: "defaultMenuView" },
        update: { value: data.defaultMenuView },
        create: { key: "defaultMenuView", value: data.defaultMenuView },
      }));
    }
    await prisma.$transaction(updates);
    const currentDefault = data.defaultMenuView || (await prisma.setting.findUnique({ where: { key: "defaultMenuView" } }))?.value;
    res.json({
      whatsappNumber: data.whatsappNumber,
      defaultMenuView: currentDefault === "list" ? "list" : "cards",
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/export", requireAuth, async (_req, res) => {
  res.json({
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany({ include: { images: true, options: true, addons: true } }),
    settings: await prisma.setting.findMany(),
  });
});

app.post("/api/admin/import", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      categories: z.array(z.object({ slug: z.string(), name: z.string(), sortOrder: z.number().optional(), active: z.boolean().optional() })).optional(),
      products: z.array(z.object({
        externalId: z.string(),
        name: z.string(),
        description: z.string().optional(),
        price: z.number(),
        unitLabel: z.string().optional(),
        type: z.string().optional(),
        badge: z.string().optional(),
        badgeType: z.string().optional(),
        active: z.boolean().optional(),
        categorySlug: z.string(),
        options: z.array(z.object({ label: z.string(), fullLabel: z.string().optional(), price: z.number() })).optional(),
      })).optional(),
    });
    const data = schema.parse(req.body);
    if (data.categories) {
      for (const category of data.categories) {
        await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
      }
    }
    if (data.products) {
      for (const product of data.products) {
        const category = await prisma.category.findUnique({ where: { slug: product.categorySlug } });
        if (!category) continue;
        const saved = await prisma.product.upsert({
          where: { externalId: product.externalId },
          update: { name: product.name, description: product.description || "", price: product.price, priceCents: Math.round(product.price * 100), unitLabel: product.unitLabel || "", type: product.type || "simple", badge: product.badge || "", badgeType: product.badgeType || "", active: product.active ?? true, categoryId: category.id },
          create: { externalId: product.externalId, name: product.name, description: product.description || "", price: product.price, priceCents: Math.round(product.price * 100), unitLabel: product.unitLabel || "", type: product.type || "simple", badge: product.badge || "", badgeType: product.badgeType || "", active: product.active ?? true, categoryId: category.id },
        });
        await prisma.productOption.deleteMany({ where: { productId: saved.id } });
        if (product.options?.length) {
          await prisma.productOption.createMany({ data: product.options.map((option, index) => ({ label: option.label, fullLabel: option.fullLabel || option.label, price: option.price, priceCents: Math.round(option.price * 100), sortOrder: index, productId: saved.id })) });
        }
      }
    }
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.use("/uploads", express.static(uploadDir));
app.use(express.static(path.resolve(process.cwd(), "public")));
app.get("/", (_req, res) => res.sendFile(path.resolve(process.cwd(), "public/index.html")));
const adminSections = new Set(["login", "dashboard", "orders", "history", "reports", "products", "categories", "settings", "account", "backup"]);
app.get(["/admin", "/admin/:section"], (req, res, next) => {
  const section = req.params.section;
  if (section && (typeof section !== "string" || !adminSections.has(section))) return next();
  return res.sendFile(path.resolve(process.cwd(), "public/admin.html"));
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues[0]?.message || "Dados inválidos" });
  console.error(error);
  res.status(500).json({ error: "Erro interno do servidor" });
});

export default app;
