import { createHmac, timingSafeEqual } from "node:crypto";

const sessionDurationMs = 15 * 60 * 1000;

function secret() {
  return process.env.SESSION_SECRET || "menck-development-secret";
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(userId: number) {
  const payload = Buffer.from(JSON.stringify({ userId, expiresAt: Date.now() + sessionDurationMs })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token?: string): number | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: number; expiresAt?: number };
    if (!Number.isSafeInteger(session.userId) || !session.expiresAt || session.expiresAt < Date.now()) return null;
    return session.userId!;
  } catch {
    return null;
  }
}
