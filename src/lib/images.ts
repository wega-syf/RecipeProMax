import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

const IMAGES_DIR = process.env.IMAGES_DIR || "./data/images";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function ensureImagesDir() {
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
  }
}

function shortId() {
  return crypto.randomBytes(8).toString("hex");
}

/** Resolve a relative image path to an absolute filesystem path. */
export function localImagePath(relPath: string): string {
  return path.join(IMAGES_DIR, relPath);
}

/** Download an image from a URL and store it locally. Returns the relative path. */
export async function saveImageFromUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "RecipeProMax/1.0" },
      redirect: "follow",
    });
    if (!res.ok) return null;

    const contentType = res.headers.get("content-type") || "";
    if (!ALLOWED_TYPES.includes(contentType)) return null;

    const contentLength = parseInt(res.headers.get("content-length") || "0", 10);
    if (contentLength > MAX_BYTES) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) return null;

    const ext = EXT_BY_TYPE[contentType] || "jpg";
    const filename = `${shortId()}.${ext}`;
    ensureImagesDir();
    fs.writeFileSync(path.join(IMAGES_DIR, filename), buf);
    return filename;
  } catch {
    return null;
  }
}

/** Save an uploaded image Buffer. Returns the relative path. */
export function saveImageBuffer(buf: Buffer, contentType: string): string | null {
  if (!ALLOWED_TYPES.includes(contentType)) return null;
  if (buf.length > MAX_BYTES) return null;

  const ext = EXT_BY_TYPE[contentType] || "jpg";
  const filename = `${shortId()}.${ext}`;
  ensureImagesDir();
  fs.writeFileSync(path.join(IMAGES_DIR, filename), buf);
  return filename;
}

/** Delete a locally stored image. Silently ignores missing files. */
export function deleteImage(relPath: string | null): void {
  if (!relPath) return;
  try {
    const abs = localImagePath(relPath);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
  } catch {
    // ignore
  }
}
