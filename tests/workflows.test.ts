import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { NextRequest, type NextResponse } from "next/server";
import { createSessionToken } from "../src/auth/session";

const originalCwd = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "storefront-json-tests-"));
let routeModule: typeof import("../src/app/api/[...path]/route");

before(async () => {
  fs.mkdirSync(path.join(tempRoot, "src", "data"), { recursive: true });
  for (const fileName of ["catalog.json", "settings.json", "orders.json"]) {
    fs.copyFileSync(path.join(originalCwd, "src", "data", fileName), path.join(tempRoot, "src", "data", fileName));
  }
  process.chdir(tempRoot);
  Object.assign(process.env, {
    ADMIN_INITIAL_NAME: "Administrador de Teste",
    ADMIN_INITIAL_USERNAME: "admin",
    ADMIN_INITIAL_PASSWORD: "admin",
    SESSION_SECRET: "integration-test-session-secret-32-characters",
    STORE_NAME: "Loja",
    STORE_LOCALE: "pt-BR",
    STORE_CURRENCY: "BRL",
    STORE_TIME_ZONE: "UTC",
    NODE_ENV: "test",
  });
  routeModule = await import("../src/app/api/[...path]/route");
});

after(() => {
  process.chdir(originalCwd);
  try {
    fs.rmSync(tempRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch (error) {
    if (!(error instanceof Error && "code" in error && (error.code === "EBUSY" || error.code === "EPERM"))) throw error;
  }
});

async function call(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", route: string, body?: unknown, cookie?: string, origin = "http://localhost"): Promise<NextResponse> {
  const headers = new Headers();
  if (body !== undefined) headers.set("content-type", "application/json");
  if (cookie) headers.set("cookie", `store_session=${cookie}`);
  const request = new NextRequest(`${origin}/${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const context = { params: Promise.resolve({ path: route.split("/").slice(1) }) };
  if (method === "GET") return routeModule.GET(request, context);
  if (method === "POST") return routeModule.POST(request, context);
  if (method === "PUT") return routeModule.PUT(request, context);
  if (method === "PATCH") return routeModule.PATCH(request, context);
  return routeModule.DELETE(request, context);
}

function sessionCookie(response: NextResponse) {
  return response.cookies.get("store_session")?.value;
}

test("store profile and empty catalog are loaded from configuration", async () => {
  const response = await call("GET", "api/catalog");
  assert.equal(response.status, 200);
  const data = await response.json() as {
    categories: unknown[];
    products: unknown[];
    defaultMenuView: string;
    storeProfile: { name: string; locale: string; currency: string; timeZone: string };
  };
  assert.equal(data.categories.length, 0);
  assert.equal(data.products.length, 0);
  assert.equal(data.defaultMenuView, "cards");
  assert.deepEqual(
    { name: data.storeProfile.name, locale: data.storeProfile.locale, currency: data.storeProfile.currency, timeZone: data.storeProfile.timeZone },
    { name: "Loja", locale: "pt-BR", currency: "BRL", timeZone: "UTC" },
  );
});

test("store environment values override the configured profile", async () => {
  const keys = [
    "STORE_NAME",
    "STORE_LOCALE",
    "STORE_CURRENCY",
    "STORE_TIME_ZONE",
    "STORE_PRIMARY_COLOR",
    "STORE_WHATSAPP_NUMBER",
  ];
  const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
    STORE_NAME: "Loja Aurora",
    STORE_LOCALE: "en-US",
    STORE_CURRENCY: "USD",
    STORE_TIME_ZONE: "America/New_York",
    STORE_PRIMARY_COLOR: "#123abc",
    STORE_WHATSAPP_NUMBER: "12345678",
  });
  try {
    const response = await call("GET", "api/catalog");
    const data = await response.json() as {
      whatsappNumber: string;
      storeProfile: { name: string; locale: string; currency: string; timeZone: string; primaryColor: string };
    };
    assert.equal(response.status, 200);
    assert.equal(data.whatsappNumber, "12345678");
    assert.deepEqual(
      {
        name: data.storeProfile.name,
        locale: data.storeProfile.locale,
        currency: data.storeProfile.currency,
        timeZone: data.storeProfile.timeZone,
        primaryColor: data.storeProfile.primaryColor,
      },
      {
        name: "Loja Aurora",
        locale: "en-US",
        currency: "USD",
        timeZone: "America/New_York",
        primaryColor: "#123abc",
      },
    );
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("environment admin logs in directly without first-access setup or persisted users", async () => {
  const rejected = await call("POST", "api/auth/login", { username: "admin", password: "wrong" });
  assert.equal(rejected.status, 401);

  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  let login: NextResponse;
  let secureLogin: NextResponse;
  try {
    login = await call("POST", "api/auth/login", { username: "admin", password: "admin" }, undefined, "http://192.168.0.134");
    secureLogin = await call("POST", "api/auth/login", { username: "admin", password: "admin" }, undefined, "https://localhost");
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
  }
  assert.equal(login.status, 200);
  assert.doesNotMatch(login.headers.get("set-cookie") || "", /\bsecure\b/i);
  assert.match(secureLogin.headers.get("set-cookie") || "", /\bsecure\b/i);
  const cookie = sessionCookie(login);
  assert.ok(cookie);

  const me = await call("GET", "api/auth/me", undefined, cookie);
  assert.equal(me.status, 200);
  assert.equal((await me.json()).username, "admin");
  assert.equal(fs.existsSync(path.join(tempRoot, "src", "data", "users.json")), false);

  const firstAccess = await call("POST", "api/auth/first-access", undefined, cookie);
  const accountUpdate = await call("PUT", "api/auth/account", undefined, cookie);
  assert.equal(firstAccess.status, 404);
  assert.equal(accountUpdate.status, 404);
});

test("production session signing fails closed without a strong secret", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalSecret = process.env.SESSION_SECRET;
  process.env.NODE_ENV = "production";
  try {
    delete process.env.SESSION_SECRET;
    assert.throws(() => createSessionToken(0), /SESSION_SECRET é obrigatório/);
    process.env.SESSION_SECRET = "short";
    assert.throws(() => createSessionToken(0), /pelo menos 32 caracteres/);
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
    if (originalSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSecret;
  }
});

test("orders are idempotent and status/report rules work", async () => {
  const now = new Date().toISOString();
  fs.writeFileSync(path.join(tempRoot, "src", "data", "catalog.json"), JSON.stringify({
    categories: [{
      id: 1,
      slug: "produtos",
      name: "Produtos",
      description: "",
      imagePath: "",
      sortOrder: 0,
      displayOrder: 0,
      active: true,
      createdAt: now,
      updatedAt: now,
    }],
    products: [{
      id: 1,
      externalId: "produto-1",
      name: "Produto",
      description: "",
      price: 10,
      priceCents: 1000,
      unitLabel: "each",
      type: "simple",
      badge: "",
      badgeType: "",
      active: true,
      featured: false,
      displayOrder: 0,
      createdAt: now,
      updatedAt: now,
      categoryId: 1,
      images: [],
      options: [],
      addons: [],
      optionGroups: [],
    }],
  }));
  const catalog = await call("GET", "api/catalog");
  const data = await catalog.json() as { products: Array<{ id: number; options: Array<{ id: number }> }> };
  const product = data.products[0];
  const body = {
    checkoutToken: "11111111-1111-4111-8111-111111111111",
    customerName: "Cliente de Teste",
    customerPhone: "11999999999",
    items: [{ productId: product.id, optionId: product.options[0]?.id, quantity: 1 }],
  };
  const created = await call("POST", "api/orders", body);
  assert.equal(created.status, 201);
  const first = await created.json() as { id: number; totalCents: number };
  assert.ok(first.totalCents > 0);

  const duplicate = await call("POST", "api/orders", body);
  assert.equal(duplicate.status, 201);
  assert.equal((await duplicate.json()).id, first.id);

  const login = await call("POST", "api/auth/login", {
    username: "admin",
    password: "admin",
  });
  const cookie = sessionCookie(login);
  assert.ok(cookie);
  const paid = await call("PATCH", `api/admin/orders/${first.id}/status`, { status: "pago" }, cookie);
  assert.equal(paid.status, 200);
  const report = await call("GET", "api/admin/reports", undefined, cookie);
  assert.equal(report.status, 200);
  assert.equal((await report.json()).paidOrdersCount, 1);
});

test("read-only persistence rejects writes with an explicit error", async () => {
  const originalReadOnly = process.env.JSON_PERSISTENCE_READ_ONLY;
  process.env.JSON_PERSISTENCE_READ_ONLY = "true";
  try {
    const login = await call("POST", "api/auth/login", { username: "admin", password: "admin" });
    const response = await call("PUT", "api/admin/settings", {
      whatsappNumber: "12345678",
      defaultMenuView: "cards",
    }, sessionCookie(login));
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /gravação de dados está desativada/i);
  } finally {
    if (originalReadOnly === undefined) delete process.env.JSON_PERSISTENCE_READ_ONLY;
    else process.env.JSON_PERSISTENCE_READ_ONLY = originalReadOnly;
  }
});

test("administrative WhatsApp settings are normalized and can be cleared", async () => {
  const login = await call("POST", "api/auth/login", { username: "admin", password: "admin" });
  const cookie = sessionCookie(login);
  assert.ok(cookie);

  const formatted = await call("PUT", "api/admin/settings", {
    whatsappNumber: "+55 (11) 99999-9999",
    defaultMenuView: "list",
  }, cookie);
  assert.equal(formatted.status, 200);
  assert.equal((await formatted.json()).whatsappNumber, "5511999999999");

  const cleared = await call("PUT", "api/admin/settings", {
    whatsappNumber: "",
  }, cookie);
  assert.equal(cleared.status, 200);
  assert.equal((await cleared.json()).whatsappNumber, "");
});

test("public checkout registers the order and sends its details to WhatsApp", async () => {
  const elements = new Map<string, {
    dataset: Record<string, string>;
    classList: { add: (...tokens: string[]) => void; remove: (...tokens: string[]) => void; toggle: (...tokens: string[]) => void };
    innerHTML: string;
    textContent: string;
    value: string;
    disabled: boolean;
    hidden: boolean;
    onclick?: () => void | Promise<void>;
    addEventListener: () => void;
    setAttribute: () => void;
    removeAttribute: () => void;
    reportValidity: () => boolean;
  }>();
  const createElement = () => ({
    dataset: {} as Record<string, string>,
    classList: { add: (..._tokens: string[]) => undefined, remove: (..._tokens: string[]) => undefined, toggle: (..._tokens: string[]) => undefined },
    innerHTML: "",
    textContent: "",
    value: "",
    disabled: false,
    hidden: false,
    onclick: undefined as (() => void | Promise<void>) | undefined,
    addEventListener: () => undefined,
    setAttribute: () => undefined,
    removeAttribute: () => undefined,
    reportValidity: () => true,
  });
  const querySelector = (selector: string) => {
    let element = elements.get(selector);
    if (!element) {
      element = createElement();
      elements.set(selector, element);
    }
    return element;
  };
  const cart = [{
    key: "1-un",
    productId: 1,
    optionId: null,
    name: "Coxinha",
    option: "un",
    price: 6,
    quantity: 1,
  }];
  const fetchPaths: string[] = [];
  const storage = new Map<string, string>([["storefront_cart", JSON.stringify(cart)]]);
  let redirectUrl = "";
  const document = {
    querySelector,
    querySelectorAll: () => [],
    createElement,
    body: { append: () => undefined },
  };
  const window = {
    applyStoreProfile: (profile: { locale: string; currency: string }) => profile,
    matchMedia: () => ({ matches: true }),
  };
  const localStorage = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  };
  let orderPayload: string | undefined;
  const fetchCatalog = async (url: string, options?: { body?: string }) => {
    fetchPaths.push(url);
    if (url === "/api/orders") {
      orderPayload = options?.body;
      return {
        ok: true,
        status: 201,
        json: async () => ({ id: 1, orderCode: "ORD-TEST", totalCents: 1290 }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        categories: [],
        products: [],
        whatsappNumber: "5511999999999",
        defaultMenuView: "cards",
        storeProfile: { locale: "pt-BR", currency: "BRL" },
      }),
    };
  };
  querySelector("#customerName").value = "Cliente de Teste";
  querySelector("#customerPhone").value = "11999999999";
  querySelector("#orderNote").value = "Sem cebola";

  runInNewContext(fs.readFileSync(path.join(originalCwd, "public", "app.js"), "utf8"), {
    document,
    window,
    localStorage,
    fetch: fetchCatalog,
    location: { assign: (url: string) => { redirectUrl = url; } },
  });
  await new Promise<void>(resolve => setImmediate(resolve));
  await querySelector("#checkout").onclick?.();

  assert.deepEqual(fetchPaths, ["/api/catalog", "/api/orders"]);
  const payload = JSON.parse(orderPayload ?? "{}");
  assert.equal(payload.customerName, "Cliente de Teste");
  assert.equal(payload.customerPhone, "11999999999");
  assert.equal(payload.items[0].quantity, 1);
  assert.equal(new URL(redirectUrl).host, "wa.me");
  const message = new URL(redirectUrl).searchParams.get("text") ?? "";
  assert.match(message, /1x Coxinha \(un\)/);
  assert.match(message, /Nome: Cliente de Teste/);
  assert.match(message, /Telefone: 11999999999/);
  assert.match(message, /Observações: Sem cebola/);
  assert.match(message, /Total:\s*R\$\s*6,00/);
  assert.match(message, /ORD-TEST/);
  assert.equal(storage.get("storefront_cart"), "[]");
});
