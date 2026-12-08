// Pictures: the real type comes from the first bytes, never from the file name or the browser's claim.
import { sha256, toHex } from "./crypto.ts";

export const MAX_IMAGE_BYTES = 1_500_000; // D1 rows must stay under 2 MB
export type ImageExt = "webp" | "jpg" | "png";
export const MIME: Record<ImageExt, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

export function detectImageType(b: Uint8Array): ImageExt | null {
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "png";
  return null;
}

/** Name = first 16 hex characters of the picture's SHA-256, so the same picture is stored once. */
export async function imageName(bytes: Uint8Array, ext: ImageExt): Promise<string> {
  return `${toHex(await sha256(bytes)).slice(0, 16)}.${ext}`;
}

export const IMAGE_FILE = /^[a-f0-9]{16}\.(webp|jpg|png)$/;

/** D1 may hand back a BLOB as ArrayBuffer, typed array or a plain list of numbers. */
export function blobToBytes(v: unknown): Uint8Array | null {
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (ArrayBuffer.isView(v)) return new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
  if (Array.isArray(v)) return Uint8Array.from(v as number[]);
  return null;
}
