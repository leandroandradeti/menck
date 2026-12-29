import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { createSessionToken, readSessionToken } from "../../../auth/session";
import { authenticateAdmin, getUserById } from "../../../services/auth.service";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  exportCatalog,
  getAdminCategories,
  getAdminProducts,
  importCatalog,
  replaceProductOptions,
  updateCategory,
  updateProduct,
  addProductImage,
  deleteProductImage,
} from "../../../services/catalog.service";
import { getPublicCatalog } from "../../../services/catalog.service";
import { getPublicSettings, getSettings, updateSettings } from "../../../services/settings.service";
import { createOrder, getOrders, getReport, updateOrderStatus } from "../../../services/orders.service";
import { ExternalPersistenceRequiredError } from "../../../repositories/json.repository";

const orderStatusSchema = z.enum([
  "aguardando_pagamento",
  "pago",
  "concluido",
  "cancelado",
  "nao_concretizado",
  "aguardando_retirada",
  "entregue",
  "outro",
]);

const loginAttempts = new Map<string, { failures: number; windowStartedAt: number; blockedUntil: number }>();
const loginBlockMs = 15 * 60 * 1000;
const maxImageBytes = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const sessionCookieName = "store_session";

type RouteContext = { params: Promise<{ path: string[] }> };

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

function currentUser(request: NextRequest) {
  const id = readSessionToken(request.cookies.get(sessionCookieName)?.value);
  if (id === null) return null;
  const user = getUserById(id);
  return user?.active && user.permissionType === "admin" ? user : null;
}

function requireUser(request: NextRequest) {
  const user = currentUser(request);
  if (!user) return { response: json({ error: "Não autenticado" }, 401) };
  return { user };
}

function setSession(response: NextResponse, userId: number, request: NextRequest) {
  response.cookies.set(sessionCookieName, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    maxAge: 15 * 60,
    path: "/",
  });
  return response;
}

function errorResponse(error: unknown) {
  if (error instanceof z.ZodError) return json({ error: error.issues[0]?.message || "Dados inválidos" }, 400);
  if (error instanceof ExternalPersistenceRequiredError) return json({ error: error.message }, 503);
  if (error instanceof Error) {
    if (/não está mais disponível|Opção inválida|Selecione uma opção|já existe|já está em uso|não encontrado|não encontrada|possui produtos|não autenticado/i.test(error.message)) {
      const status = /não encontrado|não encontrada/i.test(error.message) ? 404 : /não está mais disponível|Opção inválida|Selecione uma opção|já existe|já está em uso/i.test(error.message) ? 409 : 400;
      return json({ error: error.message }, status);
    }
  }
  console.error(error);
  return json({ error: "Erro interno do servidor" }, 500);
}

async function handleLogin(request: NextRequest) {
  const schema = z.object({ username: z.string().min(1), password: z.string().min(1) });
  const { username, password } = schema.parse(await request.json());
  const key = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  let attempt = loginAttempts.get(key) || { failures: 0, windowStartedAt: now, blockedUntil: 0 };
  if (attempt.blockedUntil > now) {
    const response = json({ error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." }, 429);
    response.headers.set("Retry-After", String(Math.ceil((attempt.blockedUntil - now) / 1000)));
    return response;
  }
  if (now - attempt.windowStartedAt >= loginBlockMs) attempt = { failures: 0, windowStartedAt: now, blockedUntil: 0 };
  const user = await authenticateAdmin(username, password);
  if (!user) {
    attempt.failures += 1;
    if (attempt.failures >= 5) {
      attempt.failures = 0;
      attempt.blockedUntil = now + loginBlockMs;
    }
    loginAttempts.set(key, attempt);
    return json({ error: "Usuário ou senha inválidos" }, 401);
  }
  loginAttempts.delete(key);
  return setSession(json({ id: user.id, name: user.name, username: user.username }), user.id, request);
}

async function dispatch(method: string, request: NextRequest, segments: string[]) {
  const route = (segments[0] === "api" ? segments : ["api", ...segments]).join("/");
  try {
    if (method === "GET" && route === "api/catalog") {
      const { categories, products } = getPublicCatalog();
      const settings = getPublicSettings();
      return json({ categories, products, ...settings });
    }

    if (method === "POST" && route === "api/auth/login") return handleLogin(request);
    if (method === "POST" && route === "api/auth/logout") {
      const response = json({ ok: true });
      response.cookies.delete(sessionCookieName);
      return response;
    }
    if (method === "GET" && route === "api/auth/me") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const { id, name, username } = auth.user;
      return json({ id, name, username });
    }
    if (method === "POST" && route === "api/auth/activity") {
      const auth = requireUser(request);
      return auth.response || json({ ok: true });
    }
    if (method === "POST" && route === "api/orders") {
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
      return json(createOrder(schema.parse(await request.json())), 201);
    }

    if (method === "GET" && route === "api/admin/orders") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const query = z.object({
        search: z.string().optional(),
        status: orderStatusSchema.optional(),
        from: z.string().date().optional(),
        to: z.string().date().optional(),
        closed: z.enum(["true", "false"]).optional(),
      }).parse(Object.fromEntries(request.nextUrl.searchParams));
      return json(getOrders({ ...query, closed: query.closed === "true" }));
    }

    const statusMatch = route.match(/^api\/admin\/orders\/([0-9]+)\/status$/);
    if (method === "PATCH" && statusMatch) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.object({ status: orderStatusSchema, reason: z.string().trim().max(500).optional() });
      const data = schema.parse(await request.json());
      if (["cancelado", "nao_concretizado", "outro"].includes(data.status) && !data.reason) {
        return json({ error: "Informe o motivo do encerramento" }, 400);
      }
      return json(updateOrderStatus(Number(statusMatch[1]), data.status, data.reason || "", auth.user.id));
    }

    if (method === "GET" && route === "api/admin/reports") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const query = z.object({ from: z.string().date().optional(), to: z.string().date().optional() })
        .parse(Object.fromEntries(request.nextUrl.searchParams));
      return json(getReport(query));
    }

    if (method === "GET" && route === "api/admin/categories") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      return json(getAdminCategories());
    }
    if (method === "POST" && route === "api/admin/categories") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.object({ name: z.string().min(1), slug: z.string().min(1), description: z.string().optional(), imagePath: z.string().optional(), active: z.boolean().optional() });
      return json(createCategory(schema.parse(await request.json())), 201);
    }
    const categoryMatch = route.match(/^api\/admin\/categories\/([0-9]+)$/);
    if (categoryMatch && (method === "PUT" || method === "DELETE")) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const id = Number(categoryMatch[1]);
      if (method === "DELETE") return json(deleteCategory(id));
      const schema = z.object({ name: z.string().min(1).optional(), slug: z.string().min(1).optional(), description: z.string().optional(), imagePath: z.string().optional(), active: z.boolean().optional(), sortOrder: z.number().optional(), displayOrder: z.number().optional() });
      return json(updateCategory(id, schema.parse(await request.json())));
    }

    if (method === "GET" && route === "api/admin/products") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      return json(getAdminProducts());
    }
    if (method === "POST" && route === "api/admin/products") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.object({ externalId: z.string().min(1), name: z.string().min(1), description: z.string().optional(), price: z.number().nonnegative(), unitLabel: z.string().optional(), type: z.string().optional(), badge: z.string().optional(), badgeType: z.string().optional(), active: z.boolean().optional(), categoryId: z.number().int() });
      return json(createProduct(schema.parse(await request.json())), 201);
    }
    const productMatch = route.match(/^api\/admin\/products\/([0-9]+)$/);
    if (productMatch && (method === "PUT" || method === "DELETE")) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const id = Number(productMatch[1]);
      if (method === "DELETE") return json(deleteProduct(id));
      const schema = z.object({ externalId: z.string().min(1).optional(), name: z.string().min(1).optional(), description: z.string().optional(), price: z.number().nonnegative().optional(), unitLabel: z.string().optional(), type: z.string().optional(), badge: z.string().optional(), badgeType: z.string().optional(), active: z.boolean().optional(), categoryId: z.number().int().optional() });
      return json(updateProduct(id, schema.parse(await request.json())));
    }
    const optionsMatch = route.match(/^api\/admin\/products\/([0-9]+)\/options$/);
    if (method === "PUT" && optionsMatch) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.array(z.object({ label: z.string().min(1), fullLabel: z.string().optional(), price: z.number().nonnegative() }));
      return json(replaceProductOptions(Number(optionsMatch[1]), schema.parse(await request.json())));
    }

    const imageUploadMatch = route.match(/^api\/admin\/products\/([0-9]+)\/images$/);
    if (method === "POST" && imageUploadMatch) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      if (process.env.JSON_PERSISTENCE_READ_ONLY === "true") throw new ExternalPersistenceRequiredError();
      const form = await request.formData();
      const file = form.get("image");
      if (!file || typeof file === "string") return json({ error: "Imagem não enviada" }, 400);
      if (!allowedImageTypes.has(file.type)) return json({ error: "Tipo de imagem inválido" }, 415);
      if (file.size > maxImageBytes) return json({ error: "Imagem excede o limite de 5 MB" }, 413);
      const uploadDir = path.resolve(process.cwd(), "public", "uploads");
      fs.mkdirSync(uploadDir, { recursive: true });
      const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const baseName = path.parse(originalName).name.replace(/[^a-zA-Z0-9_-]/g, "") || "image";
      const webpPath = path.join(uploadDir, `${Date.now()}-${baseName}.webp`);
      try {
        await sharp(Buffer.from(await file.arrayBuffer()))
          .rotate()
          .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(webpPath);
      } catch {
        return json({ error: "Imagem inválida" }, 400);
      }
      const relativePath = `/uploads/${path.basename(webpPath)}`;
      return json(addProductImage(Number(imageUploadMatch[1]), { path: relativePath, fileName: path.basename(webpPath) }), 201);
    }
    const imageDeleteMatch = route.match(/^api\/admin\/images\/([0-9]+)$/);
    if (method === "DELETE" && imageDeleteMatch) {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const image = deleteProductImage(Number(imageDeleteMatch[1]));
      if (image.path.startsWith("/uploads/")) {
        const uploadDir = path.resolve(process.cwd(), "public", "uploads");
        const filePath = path.resolve(process.cwd(), "public", image.path.replace(/^\/+/, ""));
        if (filePath.startsWith(`${uploadDir}${path.sep}`) && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      return json(image);
    }

    if (method === "GET" && route === "api/admin/settings") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      return json(getSettings());
    }
    if (method === "PUT" && route === "api/admin/settings") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.object({
        whatsappNumber: z.string().trim().max(30).refine((value) => value === "" || (value.replace(/\D/g, "").length >= 8 && /^\+?[0-9\s().-]+$/.test(value)), "Informe um número de WhatsApp válido"),
        defaultMenuView: z.enum(["list", "cards"]).optional(),
      });
      return json(updateSettings(schema.parse(await request.json())));
    }

    if (method === "GET" && route === "api/admin/export") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      return json(exportCatalog());
    }
    if (method === "POST" && route === "api/admin/import") {
      const auth = requireUser(request);
      if (auth.response) return auth.response;
      const schema = z.object({
        categories: z.array(z.object({ slug: z.string(), name: z.string(), sortOrder: z.number().optional(), active: z.boolean().optional() })).optional(),
        products: z.array(z.object({
          externalId: z.string(), name: z.string(), description: z.string().optional(), price: z.number(), unitLabel: z.string().optional(), type: z.string().optional(), badge: z.string().optional(), badgeType: z.string().optional(), active: z.boolean().optional(), categorySlug: z.string(), options: z.array(z.object({ label: z.string(), fullLabel: z.string().optional(), price: z.number() })).optional(),
        })).optional(),
      });
      importCatalog(schema.parse(await request.json()));
      return json({ ok: true });
    }

    return json({ error: "Rota não encontrada" }, 404);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: NextRequest, context: RouteContext) { return dispatch("GET", request, (await context.params).path); }
export async function POST(request: NextRequest, context: RouteContext) { return dispatch("POST", request, (await context.params).path); }
export async function PUT(request: NextRequest, context: RouteContext) { return dispatch("PUT", request, (await context.params).path); }
export async function PATCH(request: NextRequest, context: RouteContext) { return dispatch("PATCH", request, (await context.params).path); }
export async function DELETE(request: NextRequest, context: RouteContext) { return dispatch("DELETE", request, (await context.params).path); }
