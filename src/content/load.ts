// Reads the site content from content/site.json (server side only: uses the file system).
// Invalid content stops the build with a clear message instead of publishing something broken.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_CONTENT, validateContent } from "./schema.ts";
import type { SiteContent } from "./schema.ts";

export function contentFile(root: string = process.cwd()): string {
  return join(root, "content", "site.json");
}

export function loadContent(root: string = process.cwd()): SiteContent {
  const file = contentFile(root);
  if (!existsSync(file)) return DEFAULT_CONTENT;
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`content/site.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
  const result = validateContent(raw);
  if (!result.ok) throw new Error("content/site.json has problems:\n- " + result.errors.join("\n- "));
  return result.value;
}
