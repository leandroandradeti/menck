import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createServer, type Server } from "node:http";
import type { Express } from "express";

const databaseFile = path.resolve(process.cwd(), "data", "menck-workflow-tests.db");
const databaseUrl = "file:../data/menck-workflow-tests.db";
const initialUsername = "bootstrap-tests";
const initialPassword = "Initial-Test-Password-123";
const permanentPassword = "Permanent-Test-Password-456";
const updatedPassword = "Updated-Test-Password-789";
let app: Express;
let server: Server;
let prisma: (typeof import("../src/database/prisma"))["prisma"];
let baseUrl: string;
let cookie = "";
let testProductId: number;
let testCategoryId: number;
let optionId: number;

async function request(
  route: string,
  options: { method?: string; body?: unknown; authenticated?: boolean } = {},
) {
  const response = await fetch(`${baseUrl}${route}`, {
    method: options.method || "GET",
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(options.authenticated && cookie ? { cookie } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const nextCookie = response.headers.get("set-cookie")?.split(";")[0];
  if (nextCookie) cookie = nextCookie;
  return response;
}

before(async () => {
  fs.mkdirSync(path.dirname(databaseFile), { recursive: true });
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    const file = `${databaseFile}${suffix}`;
    if (fs.existsSync(file)) fs.rmSync(file);
  }

  Object.assign(process.env, {
    DATABASE_URL: databaseUrl,
    ADMIN_INITIAL_NAME: "Administradora de Teste",
    ADMIN_INITIAL_USERNAME: initialUsername,
    ADMIN_INITIAL_PASSWORD: initialPassword,
    SESSION_SECRET: "integration-test-session-secret-32-characters",
    NODE_ENV: "test",
  });
  execSync("npx prisma db push --skip-generate", { stdio: "inherit", env: process.env });

  const [{ default: importedApp }, database, { ensureInitialAdmin }] = await Promise.all([
    import("../src/app"),
    import("../src/database/prisma"),
    import("../src/auth/initial-admin"),
  ]);
  app = importedApp;
  prisma = database.prisma;
  await ensureInitialAdmin();

  const category = await prisma.category.create({ data: { slug: "integration-tests", name: "Testes" } });
  const product = await prisma.product.create({
    data: {
      externalId: "test-product",
      name: "Produto de Teste",
      price: 9.99,
      priceCents: 999,
      categoryId: category.id,
      options: {
        create: {
          label: "Opção pequena",
          fullLabel: "Opção pequena",
          price: 15.9,
          priceCents: 1590,
        },
      },
    },
    include: { options: true },
  });
  testCategoryId = category.id;
  testProductId = product.id;
  optionId = product.options[0].id;

  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server?.listening) await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await prisma?.$disconnect();
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    const file = `${databaseFile}${suffix}`;
    if (fs.existsSync(file)) fs.rmSync(file);
  }
});

test("public storefront and deep-linked admin shell are separate", async () => {
  const storefront = await request("/");
  assert.equal(storefront.status, 200);
  const storefrontHtml = await storefront.text();
  assert.match(storefrontHtml, /id="productsGrid"/);
  assert.match(storefrontHtml, /href="\/admin\/login"/);

  let dashboardHtml = "";
  for (const route of ["/admin/login", "/admin/dashboard", "/admin/orders", "/admin/history", "/admin/reports", "/admin/products", "/admin/categories", "/admin/settings", "/admin/account", "/admin/backup"]) {
    const response = await request(route);
    assert.equal(response.status, 200, route);
    if (route === "/admin/dashboard") dashboardHtml = await response.text();
  }
  assert.match(dashboardHtml, /id="adminSidebar"/);
  assert.match(dashboardHtml, /data-route="\/admin\/products"/);
  assert.equal((await request("/admin/stock")).status, 404);
});

test("initial credentials are provisioned once and force account setup", async () => {
  const login = await request("/api/auth/login", {
    method: "POST",
    body: { username: initialUsername, password: initialPassword },
  });
  assert.equal(login.status, 200);
  assert.equal((await login.json()).firstAccess, true);

  const blocked = await request("/api/admin/reports", { authenticated: true });
  assert.equal(blocked.status, 403);

  const setup = await request("/api/auth/first-access", {
    method: "POST",
    authenticated: true,
    body: {
      name: "Proprietária Teste",
      username: "owner-tests",
      password: permanentPassword,
      confirmation: permanentPassword,
    },
  });
  assert.equal(setup.status, 200);
  assert.equal((await setup.json()).firstAccess, false);

  await ensureBootstrapDoesNotOverwriteAccount();
  const ready = await request("/api/admin/reports", { authenticated: true });
  assert.equal(ready.status, 200);
});

async function ensureBootstrapDoesNotOverwriteAccount() {
  const { ensureInitialAdmin } = await import("../src/auth/initial-admin");
  await ensureInitialAdmin();
  assert.equal(await prisma.user.count(), 1);
  assert.equal((await prisma.user.findFirstOrThrow()).username, "owner-tests");
}

test("account changes require the current password and replace old credentials", async () => {
  const update = await request("/api/auth/account", {
    method: "PUT",
    authenticated: true,
    body: {
      currentPassword: permanentPassword,
      name: "Proprietária Teste",
      username: "owner-tests-updated",
      newPassword: updatedPassword,
      confirmation: updatedPassword,
    },
  });
  assert.equal(update.status, 200);

  const wrongPassword = await request("/api/auth/login", {
    method: "POST",
    body: { username: "owner-tests", password: permanentPassword },
  });
  assert.equal(wrongPassword.status, 401);

  const newLogin = await request("/api/auth/login", {
    method: "POST",
    body: { username: "owner-tests-updated", password: updatedPassword },
  });
  assert.equal(newLogin.status, 200);
});

test("catalog uses the saved default menu view without changing its products", async () => {
  const unavailableProduct = await prisma.product.create({
    data: {
      externalId: "unavailable-test-product",
      name: "Produto indisponível de teste",
      price: 4.5,
      priceCents: 450,
      active: false,
      categoryId: testCategoryId,
    },
  });
  const initialCatalog = await request("/api/catalog");
  const initial = await initialCatalog.json() as { defaultMenuView: string; products: Array<{ id: number; active: boolean }> };
  assert.equal(initial.defaultMenuView, "cards");
  assert.deepEqual(initial.products.map((product) => product.id), [testProductId, unavailableProduct.id]);
  assert.equal(initial.products.find((product) => product.id === unavailableProduct.id)?.active, false);

  const unavailableCheckout = await request("/api/orders", {
    method: "POST",
    body: {
      checkoutToken: "33333333-3333-4333-8333-333333333333",
      customerName: "Cliente de Teste",
      customerPhone: "0000000000",
      items: [{ productId: unavailableProduct.id, quantity: 1 }],
    },
  });
  assert.equal(unavailableCheckout.status, 409);

  const saved = await request("/api/admin/settings", {
    method: "PUT",
    authenticated: true,
    body: { whatsappNumber: "0000000000", defaultMenuView: "list" },
  });
  assert.equal(saved.status, 200);

  const listCatalogResponse = await request("/api/catalog");
  const listCatalog = await listCatalogResponse.json() as { defaultMenuView: string; products: Array<{ id: number }> };
  assert.equal(listCatalog.defaultMenuView, "list");
  assert.deepEqual(listCatalog.products.map((product) => product.id), [testProductId, unavailableProduct.id]);

  const invalidSetting = await request("/api/admin/settings", {
    method: "PUT",
    authenticated: true,
    body: { whatsappNumber: "0000000000", defaultMenuView: "grid" },
  });
  assert.equal(invalidSetting.status, 400);
});

test("orders are stored once with server-calculated prices and payment history", async () => {
  const token = "11111111-1111-4111-8111-111111111111";
  const orderBody = {
    checkoutToken: token,
    customerName: "Cliente de Teste",
    customerPhone: "11999999999",
    items: [{ productId: testProductId, optionId, quantity: 1 }],
  };
  const createdResponse = await request("/api/orders", { method: "POST", body: orderBody });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json() as { id: number; totalCents: number };
  assert.equal(created.totalCents, 1590);

  const duplicateResponse = await request("/api/orders", { method: "POST", body: orderBody });
  const duplicate = await duplicateResponse.json() as { id: number };
  assert.equal(duplicate.id, created.id);

  const adminOrders = await request("/api/admin/orders", { authenticated: true });
  assert.equal(adminOrders.status, 200);
  const [pending] = await adminOrders.json() as Array<{ id: number; status: string; history: unknown[] }>;
  assert.equal(pending.status, "aguardando_pagamento");
  assert.equal(pending.history.length, 1);

  for (let attempt = 0; attempt < 2; attempt++) {
    const confirmed = await request(`/api/admin/orders/${created.id}/status`, {
      method: "PATCH",
      authenticated: true,
      body: { status: "pago" },
    });
    assert.equal(confirmed.status, 200);
  }
  const refreshed = await request("/api/admin/orders", { authenticated: true });
  const [paid] = await refreshed.json() as Array<{ id: number; history: unknown[] }>;
  assert.equal(paid.history.length, 2);
});

test("cancelled orders remain recorded but are excluded from sales", async () => {
  const order = await request("/api/orders", {
    method: "POST",
    body: {
      checkoutToken: "22222222-2222-4222-8222-222222222222",
      customerName: "Cliente de Teste",
      customerPhone: "11999999999",
      items: [{ productId: testProductId, optionId, quantity: 1 }],
    },
  });
  const created = await order.json() as { id: number };
  const cancelled = await request(`/api/admin/orders/${created.id}/status`, {
    method: "PATCH",
    authenticated: true,
    body: { status: "cancelado", reason: "Cliente desistiu" },
  });
  assert.equal(cancelled.status, 200, await cancelled.text());

  const reportResponse = await request("/api/admin/reports", { authenticated: true });
  const report = await reportResponse.json() as {
    paidRevenueCents: number;
    paidOrdersCount: number;
    statusCounts: Record<string, number>;
  };
  assert.equal(report.paidRevenueCents, 1590);
  assert.equal(report.paidOrdersCount, 1);
  assert.equal(report.statusCounts.cancelado, 1);
  assert.equal(await prisma.order.count(), 2);
});

test("administrative APIs require authentication and login attempts are rate limited", async () => {
  cookie = "";
  const unauthenticated = await request("/api/admin/orders");
  assert.equal(unauthenticated.status, 401);

  for (let attempt = 0; attempt < 5; attempt++) {
    const failed = await request("/api/auth/login", {
      method: "POST",
      body: { username: "not-an-admin", password: "wrong-password" },
    });
    assert.equal(failed.status, 401);
  }
  const blocked = await request("/api/auth/login", {
    method: "POST",
    body: { username: "not-an-admin", password: "wrong-password" },
  });
  assert.equal(blocked.status, 429);
});
