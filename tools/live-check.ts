// Checks your LIVE website from the outside, like a visitor or a search engine would.
// Run:  npm run live-check -- https://your-name.pages.dev
import { pathToFileURL } from "node:url";
import { loadContent } from "../src/content/load.ts";
import { publishedArtworks } from "../src/content/schema.ts";
import { ROUTES } from "../src/lib/site.ts";

export type Result = { level: "pass" | "warn" | "fail"; name: string; detail?: string };

function tag(html: string, kind: "property" | "name", key: string): string | null {
  const re = new RegExp(`<meta[^>]*\\b${kind}=["']${key}["'][^>]*>`, "i");
  const m = html.match(re);
  if (!m) return null;
  const c = m[0].match(/\bcontent=["']([^"']*)["']/i);
  return c ? c[1] : "";
}

function canonical(html: string): string | null {
  const m = html.match(/<link[^>]*\brel=["']canonical["'][^>]*>/i);
  if (!m) return null;
  const h = m[0].match(/\bhref=["']([^"']*)["']/i);
  return h ? h[1] : null;
}

function isLocalOrigin(origin: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(origin);
}

/** Checks one page's HTML. Pure, so it can be tested without a network. */
export function inspectPage(html: string, origin: string, path: string, expectHidden: boolean): Result[] {
  const r: Result[] = [];
  const originIsLocal = isLocalOrigin(origin);
  const at = path === "/" ? "home page" : path;
  const add = (level: Result["level"], name: string, detail?: string) => r.push({ level, name: `${at}: ${name}`, detail });

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  title ? add("pass", "has a title") : add("fail", "has no title");
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  h1 === 1 ? add("pass", "exactly one main heading") : add("fail", `has ${h1} main headings (needs exactly 1)`);
  /<html[^>]*\blang=["'][a-z-]+["']/i.test(html) ? add("pass", "page language is set") : add("fail", "page language is missing");
  const desc = tag(html, "name", "description");
  desc ? add("pass", "has a description") : add("warn", "has no description (search results look worse)");
  tag(html, "property", "og:title") ? add("pass", "share preview title is set") : add("warn", "no share preview title (og:title)");
  tag(html, "property", "og:description") ? add("pass", "share preview description is set") : add("warn", "no share preview description");
  const canon = canonical(html);
  if (!canon) add("warn", "has no canonical address");
  else if (!originIsLocal && /localhost|127\.0\.0\.1/.test(canon)) add("fail", "canonical address points to your own computer", `${canon}. Set NEXT_PUBLIC_SITE_URL on the host and rebuild.`);
  else if (!canon.startsWith(origin)) add("fail", "canonical address is for a different website", canon);
  else add("pass", "canonical address is correct");
  const ogImage = tag(html, "property", "og:image");
  if (ogImage && !originIsLocal && /localhost|127\.0\.0\.1/.test(ogImage)) add("fail", "share preview picture points to your own computer", ogImage);
  else if (ogImage && !ogImage.startsWith(origin) && /^https?:\/\//.test(ogImage)) add("fail", "share preview picture is for a different website", ogImage);
  const robots = (tag(html, "name", "robots") ?? "").toLowerCase();
  if (expectHidden) robots.includes("noindex") ? add("pass", "hidden from search engines, as you chose") : add("fail", "should be hidden from search engines but is not");
  else robots.includes("noindex") ? add("fail", "search engines are told to ignore this page, but you turned indexing on") : add("pass", "search engines are allowed");
  return r;
}

type Fetched = { status: number; type: string; text: string; headers: Headers; bytes: number };

async function get(url: string, fetcher: typeof fetch): Promise<Fetched | null> {
  try {
    const res = await fetcher(url, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    const buf = new Uint8Array(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    return { status: res.status, type, text: type.startsWith("image/") ? "" : new TextDecoder().decode(buf), headers: res.headers, bytes: buf.length };
  } catch {
    return null;
  }
}

export async function runLiveCheck(originInput: string, root: string = process.cwd(), fetcher: typeof fetch = fetch): Promise<Result[]> {
  const out: Result[] = [];
  const origin = originInput.replace(/\/+$/, "");
  const local = isLocalOrigin(origin);
  if (!/^https?:\/\//.test(origin)) return [{ level: "fail", name: "address must start with https://", detail: originInput }];
  if (origin.startsWith("http://") && !local) out.push({ level: "fail", name: "the live address must use https://", detail: origin });
  else out.push({ level: "pass", name: local ? "address is a local test address" : "address uses https" });

  const content = loadContent(root);
  const works = publishedArtworks(content);
  const expectHidden = !content.settings.allowSearchIndexing;
  const paths = [...ROUTES, ...works.map((w) => `/gallery/${w.slug}`)];

  for (const path of paths) {
    const page = await get(origin + path, fetcher);
    if (!page) { out.push({ level: "fail", name: `${path}: could not be reached`, detail: "no answer, or it took longer than 20 seconds" }); continue; }
    if (page.status !== 200) { out.push({ level: "fail", name: `${path}: answered ${page.status} (expected 200)` }); continue; }
    if (!page.type.includes("text/html")) { out.push({ level: "fail", name: `${path}: is not a web page (${page.type})` }); continue; }
    out.push({ level: "pass", name: `${path}: opens (200)` });
    out.push(...inspectPage(page.text, origin, path, expectHidden));
    if (path === "/") {
      page.headers.get("x-content-type-options")?.toLowerCase() === "nosniff" ? out.push({ level: "pass", name: "security header nosniff is on" }) : out.push({ level: "warn", name: "security header nosniff is missing (check public/_headers was deployed)" });
      page.headers.get("x-frame-options") ? out.push({ level: "pass", name: "security header X-Frame-Options is on" }) : out.push({ level: "warn", name: "security header X-Frame-Options is missing" });
      if (!content.settings.showPlaceholderLabel && /content pending artist approval/i.test(page.text)) out.push({ level: "fail", name: "the Placeholder label still shows on the live site", detail: "Publish again and wait for the rebuild." });
    }
  }

  const robots = await get(origin + "/robots.txt", fetcher);
  if (!robots || robots.status !== 200) out.push({ level: "fail", name: "robots.txt is missing" });
  else {
    const blocksAll = /^Disallow:\s*\/\s*$/im.test(robots.text);
    expectHidden === blocksAll ? out.push({ level: "pass", name: `robots.txt matches your choice (${blocksAll ? "hidden" : "allowed"})` }) : out.push({ level: "fail", name: `robots.txt says ${blocksAll ? "hidden" : "allowed"} but your setting says ${expectHidden ? "hidden" : "allowed"}` });
  }

  const sitemap = await get(origin + "/sitemap.xml", fetcher);
  if (!sitemap || sitemap.status !== 200) out.push({ level: "fail", name: "sitemap.xml is missing" });
  else {
    const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    locs.length === paths.length ? out.push({ level: "pass", name: `sitemap lists all ${paths.length} pages` }) : out.push({ level: "warn", name: `sitemap lists ${locs.length} pages but the site has ${paths.length}` });
    if (!local && locs.some((l) => /localhost|127\.0\.0\.1/.test(l))) out.push({ level: "fail", name: "sitemap points to your own computer", detail: "Set NEXT_PUBLIC_SITE_URL on the host and rebuild." });
    else if (locs.some((l) => !l.startsWith(origin))) out.push({ level: "fail", name: "sitemap lists addresses of a different website", detail: locs.find((l) => !l.startsWith(origin)) });
    else out.push({ level: "pass", name: "sitemap addresses match your website" });
  }

  const pictures = [...works.filter((w) => w.image).map((w) => w.image!.src), ...(content.about.portrait ? [content.about.portrait.src] : [])];
  for (const src of [...new Set(pictures)]) {
    const img = await get(origin + src, fetcher);
    if (!img || img.status !== 200) out.push({ level: "fail", name: `picture ${src} does not load${img ? ` (${img.status})` : ""}`, detail: "Did you publish the picture file? Run the Publish step again." });
    else if (!img.type.startsWith("image/")) out.push({ level: "fail", name: `picture ${src} is not served as an image (${img.type})` });
    else if (img.bytes > 800 * 1024) out.push({ level: "warn", name: `picture ${src} is large (${Math.round(img.bytes / 1024)} KB), the page may load slowly` });
    else out.push({ level: "pass", name: `picture ${src} loads (${Math.round(img.bytes / 1024)} KB)` });
  }

  const missing = await get(`${origin}/this-page-does-not-exist-${Date.now()}`, fetcher);
  missing && missing.status === 404 ? out.push({ level: "pass", name: "unknown addresses show a proper 'not found' (404)" }) : out.push({ level: "warn", name: `unknown addresses answered ${missing ? missing.status : "nothing"} instead of 404` });
  return out;
}

const MARK = { pass: "PASS ", warn: "WARN ", fail: "FAIL " } as const;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const target = process.argv[2];
  if (!target) {
    console.error("Give the live address, for example:\n  npm run live-check -- https://your-name.pages.dev");
    process.exit(2);
  }
  runLiveCheck(target)
    .then((results) => {
      for (const r of results) console.log(`${MARK[r.level]} ${r.name}${r.detail ? `\n       ${r.detail}` : ""}`);
      const fails = results.filter((r) => r.level === "fail").length;
      const warns = results.filter((r) => r.level === "warn").length;
      console.log(`\n${results.length - fails - warns} passed, ${warns} warning(s), ${fails} failed.`);
      process.exit(fails > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error("PROBLEM: " + (error instanceof Error ? error.message : String(error)));
      process.exit(2);
    });
}
