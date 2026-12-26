import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(_request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const uploadDirectory = path.resolve(process.cwd(), "uploads");
  const filePath = path.resolve(uploadDirectory, ...(await context.params).path);
  if (!filePath.startsWith(`${uploadDirectory}${path.sep}`) || !fs.existsSync(filePath)) {
    return new NextResponse("Não encontrado", { status: 404 });
  }
  const contentType = contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  return new NextResponse(fs.readFileSync(filePath), { headers: { "content-type": contentType } });
}
