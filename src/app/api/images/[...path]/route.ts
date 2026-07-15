import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs";
import { localImagePath } from "@/lib/images";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const relPath = segments.join("/");
  const abs = localImagePath(relPath);

  if (!fs.existsSync(abs)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = path.extname(abs).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";

  const buf = fs.readFileSync(abs);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
