// Reads and writes the site's content file and uploaded pictures. Everything is checked before it touches the disk.
import { existsSync, mkdirSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { IMAGE_SRC_PATTERN } from "../../src/content/schema.ts";
import type { SiteContent } from "../../src/content/schema.ts";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_JSON_BYTES = 1024 * 1024;

export function contentFile(root: string): string {
  return join(root, "content", "site.json");
}

export function uploadsDir(root: string): string {
  return join(root, "public", "uploads");
}

/** Save content safely: write a temporary file, then rename it, so a crash never leaves half a file. */
export function writeContent(root: string, content: SiteContent): void {
  const file = contentFile(root);
  mkdirSync(join(root, "content"), { recursive: true });
  const temp = `${file}.tmp-${randomBytes(4).toString("hex")}`;
  writeFileSync(temp, JSON.stringify(content, null, 2) + "\n", "utf8");
  renameSync(temp, file);
}

/** Work out the real picture type from the first bytes. The file name and the browser's claim are ignored. */
export function detectImageType(bytes: Uint8Array): "webp" | "jpg" | "png" | null {
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "webp";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "png";
  return null;
}

export type SaveImageResult = { ok: true; src: string } | { ok: false; error: string };

/** Store a picture under a random name (never the uploaded name). Only WebP, JPEG and PNG, up to 2 MB. */
export function saveImage(root: string, bytes: Uint8Array): SaveImageResult {
  if (bytes.length === 0) return { ok: false, error: "The file is empty." };
  if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, error: "The picture is larger than 2 MB. Choose a smaller one." };
  const type = detectImageType(bytes);
  if (!type) return { ok: false, error: "Only WebP, JPEG and PNG pictures are allowed." };
  const dir = uploadsDir(root);
  mkdirSync(dir, { recursive: true });
  const name = `${randomBytes(8).toString("hex")}.${type}`;
  writeFileSync(join(dir, name), bytes, { flag: "wx" });
  return { ok: true, src: `/uploads/${name}` };
}

/** Every picture address used anywhere in the content. */
export function usedImages(content: SiteContent): Set<string> {
  const used = new Set<string>();
  for (const a of content.artworks) if (a.image) used.add(a.image.src);
  if (content.about.portrait) used.add(content.about.portrait.src);
  return used;
}

export function listUploads(root: string): string[] {
  const dir = uploadsDir(root);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((name) => `/uploads/${name}`)
    .filter((src) => IMAGE_SRC_PATTERN.test(src));
}

/** Pictures on disk that no work or page uses any more. */
export function unusedUploads(root: string, content: SiteContent): string[] {
  const used = usedImages(content);
  return listUploads(root).filter((src) => !used.has(src));
}

export function deleteUpload(root: string, src: string): boolean {
  if (!IMAGE_SRC_PATTERN.test(src)) return false;
  const file = join(uploadsDir(root), src.replace("/uploads/", ""));
  if (!existsSync(file)) return false;
  unlinkSync(file);
  return true;
}

/** Picture addresses in new content that point to files that are not on disk. */
export function missingUploads(root: string, content: SiteContent): string[] {
  return [...usedImages(content)].filter((src) => !existsSync(join(uploadsDir(root), src.replace("/uploads/", ""))));
}
