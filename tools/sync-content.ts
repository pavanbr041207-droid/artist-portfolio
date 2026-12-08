// Runs in the Cloudflare build BEFORE the site is built: pulls the published content and pictures from the admin's database
// into content/site.json and public/uploads/, so the public site stays plain fast static files.
//   SYNC_URL      = https://<your-project>.pages.dev   (not set -> keep the content committed in Git; used for the very first deploy)
//   EXPORT_TOKEN  = secret shared with the functions   (set in Cloudflare, never in Git)
// Any problem stops the build with a message. The live site then keeps showing the last good version.
import { existsSync, mkdirSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { IMAGE_SRC_PATTERN, validateContent } from "../src/content/schema.ts";
import type { SiteContent } from "../src/content/schema.ts";
import { IMAGE_FILE, detectImageType } from "../functions/_lib/images.ts";

const root = process.cwd();
const base = (process.env.SYNC_URL ?? "").trim().replace(/\/+$/, "");
const token = (process.env.EXPORT_TOKEN ?? "").trim();

function fail(message: string): never {
  console.error(`\nsync-content: ${message}\nThe build was stopped on purpose so the live site keeps its last good version.`);
  process.exit(1);
}

async function get(path: string): Promise<Response> {
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
      if (res.ok) return res;
      lastError = `HTTP ${res.status}`;
      if (res.status === 401 || res.status === 404) break; // retrying will not help
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((r) => setTimeout(r, attempt * 1500));
  }
  return fail(`could not read ${path} (${lastError}). Check SYNC_URL and EXPORT_TOKEN in the Cloudflare settings.`);
}

function usedNames(content: SiteContent): string[] {
  const names = new Set<string>();
  for (const a of content.artworks) if (a.image) names.add(a.image.src.replace("/uploads/", ""));
  if (content.about.portrait) names.add(content.about.portrait.src.replace("/uploads/", ""));
  return [...names];
}

async function main(): Promise<void> {
  if (!base) {
    console.log("sync-content: SYNC_URL is not set, using the content committed in Git (content/site.json).");
    return;
  }
  if (!/^https:\/\//.test(base) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) fail("SYNC_URL must start with https://");
  if (token.length < 32) fail("EXPORT_TOKEN is missing or too short (needs 32+ characters).");

  const data = (await (await get("/api/export/content")).json()) as { content?: unknown };
  const checked = validateContent(data.content);
  if (!checked.ok) fail("the published content is not valid:\n- " + checked.errors.join("\n- "));
  const content = checked.value;

  const uploads = join(root, "public", "uploads");
  mkdirSync(uploads, { recursive: true });
  const names = usedNames(content);
  for (const name of names) {
    if (!IMAGE_FILE.test(name) || !IMAGE_SRC_PATTERN.test(`/uploads/${name}`)) fail(`unexpected picture name ${name}`);
    const target = join(uploads, name);
    if (existsSync(target)) continue; // names come from the picture's own hash, so the same name is the same picture
    const bytes = new Uint8Array(await (await get(`/api/export/image/${name}`)).arrayBuffer());
    if (detectImageType(bytes) !== name.split(".")[1]) fail(`picture ${name} is not the type its name says`);
    const temp = `${target}.tmp`;
    writeFileSync(temp, bytes);
    renameSync(temp, target);
  }

  // On Cloudflare's build machine only: drop pictures the site no longer uses (keeps the deploy small).
  if (process.env.CF_PAGES === "1") {
    const keep = new Set(names);
    for (const file of readdirSync(uploads)) if (IMAGE_FILE.test(file) && !keep.has(file)) unlinkSync(join(uploads, file));
  }

  mkdirSync(join(root, "content"), { recursive: true });
  const file = join(root, "content", "site.json");
  writeFileSync(`${file}.tmp`, JSON.stringify(content, null, 2) + "\n", "utf8");
  renameSync(`${file}.tmp`, file);
  console.log(`sync-content: OK. ${content.artworks.filter((a) => a.published).length} published works, ${names.length} picture(s).`);
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
