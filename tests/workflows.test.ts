import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextRequest, type NextResponse } from "next/server";
import { createSessionToken } from "../src/auth/session";

const originalCwd = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "menck-json-tests-"));
let routeModule: typeof import("../src/app/api/[...path]/route");

before(async () => {
  fs.mkdirSync(path.join(tempRoot, "src", "data"), { recursive: true });
  for (const fileName of ["catalog.json", "settings.json", "orders.json"]) {
    fs.copyFileSync(path.join(originalCwd, "src", "data", fileName), path.join(tempRoot, "src", "data", fileName));
  }
  process.chdir(tempRoot);
  Object.assign(process.env, {
    ADMIN_INITIAL_NAME: "Administradora de Teste",
    ADMIN_INITIAL_USERNAME: "admin",
    ADMIN_INITIAL_PASSWORD: "admin",
    SESSION_SECRET: "integration-test-session-secret-32-characters",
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
  if (cookie) headers.set("cookie", `menck_session=${cookie}`);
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
  return response.cookies.get("menck_session")?.value;
}

test("public catalog is loaded from JSON", async () => {
  const response = await call("GET", "api/catalog");
  assert.equal(response.status, 200);
  const data = await response.json() as { categories: unknown[]; products: unknown[]; defaultMenuView: string };
  assert.equal(data.categories.length, 5);
  assert.equal(data.products.length, 47);
  assert.equal(data.defaultMenuView, "cards");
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
  const beforeReport = await call("GET", "api/admin/reports", undefined, cookie);
  assert.equal(beforeReport.status, 200);
  const baselinePaidOrdersCount = (await beforeReport.json()).paidOrdersCount as number;
  const paid = await call("PATCH", `api/admin/orders/${first.id}/status`, { status: "pago" }, cookie);
  assert.equal(paid.status, 200);
  const report = await call("GET", "api/admin/reports", undefined, cookie);
  assert.equal(report.status, 200);
  assert.equal((await report.json()).paidOrdersCount, baselinePaidOrdersCount + 1);
});

test("Vercel writes fail explicitly instead of pretending to persist", async () => {
  process.env.VERCEL = "1";
  const response = await call("POST", "api/orders", {
    checkoutToken: "22222222-2222-4222-8222-222222222222",
    customerName: "Cliente Vercel",
    customerPhone: "11999999999",
    items: [{ productId: 1, quantity: 1 }],
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /armazenamento externo/i);
  delete process.env.VERCEL;
});
