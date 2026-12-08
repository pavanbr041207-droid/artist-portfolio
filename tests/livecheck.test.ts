import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_CONTENT } from "../src/content/schema.ts";
import type { SiteContent } from "../src/content/schema.ts";
import { inspectPage, runLiveCheck } from "../tools/live-check.ts";
import { ROUTES } from "../src/lib/site.ts";

// A small fake website, so the checker can be tested without the internet. Each option makes it wrong in one way.
type Faults = Partial<{ noTitle: boolean; twoH1: boolean; noLang: boolean; localhostCanonical: boolean; robotsWrong: boolean; sitemapLocalhost: boolean; imageMissing: boolean; notFound200: boolean; noHeaders: boolean; placeholderShown: boolean; pageDown: boolean; noindexMeta: boolean; imageHuge: boolean; htmlImage: boolean }>;

function siteContent(indexing: boolean): SiteContent {
  const c: SiteContent = JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  c.settings.showPlaceholderLabel = false;
  c.settings.allowSearchIndexing = indexing;
  c.artworks = [{ slug: "blue-hour", title: "Blue Hour", series: "series-one", year: "2025", medium: "Oil", size: "60 cm", availability: "Available", description: "Evening.", image: { src: "/uploads/bbbbbbbbbbbbbbbb.webp", alt: "Blue sky" }, featured: true, published: true }];
  c.about.portrait = { src: "/uploads/aaaaaaaaaaaaaaaa.webp", alt: "Portrait" };
  return c;
}

async function withSite(indexing: boolean, faults: Faults, run: (origin: string, root: string) => Promise<void>) {
  const root = mkdtempSync(join(tmpdir(), "live-test-"));
  mkdirSync(join(root, "content"));
  writeFileSync(join(root, "content", "site.json"), JSON.stringify(siteContent(indexing)));
  const paths = [...ROUTES, "/gallery/blue-hour"];
  let origin = "";
  const server: Server = createServer((req, res) => {
    const url = req.url ?? "/";
    const base = faults.localhostCanonical ? "http://localhost:3000" : origin;
    if (url === "/robots.txt") { res.writeHead(200, { "content-type": "text/plain" }); return res.end((faults.robotsWrong ? !indexing : indexing) ? "User-agent: *\nAllow: /\n" : "User-agent: *\nDisallow: /\n"); }
    if (url === "/sitemap.xml") { const root2 = faults.sitemapLocalhost ? "http://localhost:3000" : origin; res.writeHead(200, { "content-type": "application/xml" }); return res.end(`<urlset>${paths.map((p) => `<url><loc>${root2}${p === "/" ? "" : p}</loc></url>`).join("")}</urlset>`); }
    if (url.startsWith("/uploads/")) {
      if (faults.imageMissing) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "content-type": faults.htmlImage ? "text/html" : "image/webp" });
      return res.end(Buffer.alloc(faults.imageHuge ? 900 * 1024 : 20 * 1024, 1));
    }
    if (paths.includes(url)) {
      if (faults.pageDown && url === "/gallery") { res.writeHead(500); return res.end("error"); }
      const headers: Record<string, string> = { "content-type": "text/html; charset=utf-8" };
      if (!faults.noHeaders) { headers["x-content-type-options"] = "nosniff"; headers["x-frame-options"] = "DENY"; }
      const robots = indexing && !faults.noindexMeta ? "index, follow" : "noindex, nofollow";
      const hidden = faults.robotsWrong ? (indexing ? "noindex, nofollow" : "index, follow") : robots;
      const html = `<!doctype html><html${faults.noLang ? "" : ' lang="en"'}><head>${faults.noTitle ? "" : "<title>Blue | Site</title>"}<meta name="description" content="d"/><meta name="robots" content="${hidden}"/><meta property="og:title" content="t"/><meta property="og:description" content="d"/><link rel="canonical" href="${base}${url === "/" ? "" : url}"/></head><body><h1>Hi</h1>${faults.twoH1 ? "<h1>Again</h1>" : ""}${faults.placeholderShown && url === "/" ? "<p>Placeholder - content pending artist approval</p>" : ""}</body></html>`;
      res.writeHead(200, headers);
      return res.end(html);
    }
    if (faults.notFound200) { res.writeHead(200, { "content-type": "text/html" }); return res.end("<html><body>oops</body></html>"); }
    res.writeHead(404, { "content-type": "text/html" });
    res.end("not found");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  origin = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}`;
  try {
    await run(origin, root);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    rmSync(root, { recursive: true, force: true });
  }
}

const fails = (r: { level: string; name: string; detail?: string }[]) => r.filter((x) => x.level === "fail").map((x) => x.name + " " + (x.detail ?? ""));
const warns = (r: { level: string; name: string }[]) => r.filter((x) => x.level === "warn").map((x) => x.name);

test("a healthy website passes every check (hidden from search engines, as the setting says)", async () => {
  await withSite(false, {}, async (origin, root) => {
    const r = await runLiveCheck(origin, root);
    assert.deepEqual(fails(r), []);
    assert.deepEqual(warns(r), []);
    assert.ok(r.filter((x) => x.level === "pass").length >= 40, "expected many passing checks");
  });
});

test("a healthy website passes when search engines are allowed", async () => {
  await withSite(true, {}, async (origin, root) => {
    const r = await runLiveCheck(origin, root);
    assert.deepEqual(fails(r), []);
  });
});

const BREAKS: [string, Faults, boolean, RegExp, "fail" | "warn"][] = [
  ["a page without a title", { noTitle: true }, false, /has no title/, "fail"],
  ["a page with two main headings", { twoH1: true }, false, /2 main headings/, "fail"],
  ["a page with no language", { noLang: true }, false, /language is missing/, "fail"],
  ["canonical addresses pointing to another website", { localhostCanonical: true }, false, /different website/, "fail"],
  ["robots.txt that contradicts the setting", { robotsWrong: true }, false, /robots\.txt says/, "fail"],
  ["a sitemap listing another website", { sitemapLocalhost: true }, false, /sitemap lists addresses of a different website/, "fail"],
  ["a picture that does not load", { imageMissing: true }, false, /does not load/, "fail"],
  ["a picture served as a web page", { htmlImage: true }, false, /not served as an image/, "fail"],
  ["a page that is down", { pageDown: true }, false, /answered 500/, "fail"],
  ["the Placeholder label still live", { placeholderShown: true }, false, /Placeholder label still shows/, "fail"],
  ["pages that say noindex while indexing is on", { noindexMeta: true }, true, /search engines are told to ignore/, "fail"],
  ["pages that should be hidden but are not", { robotsWrong: true }, false, /should be hidden/, "fail"],
  ["missing security headers", { noHeaders: true }, false, /nosniff is missing/, "warn"],
  ["a huge picture", { imageHuge: true }, false, /is large/, "warn"],
  ["unknown addresses that answer 200", { notFound200: true }, false, /instead of 404/, "warn"],
];
for (const [label, faults, indexing, pattern, kind] of BREAKS) {
  test(`the live check catches: ${label}`, async () => {
    await withSite(indexing, faults, async (origin, root) => {
      const r = await runLiveCheck(origin, root);
      const found = (kind === "fail" ? fails(r) : warns(r)).some((m) => pattern.test(m));
      assert.ok(found, `expected a ${kind} matching ${pattern}; got fails=${JSON.stringify(fails(r)).slice(0, 300)}`);
    });
  });
}

test("the live check refuses a plain http address on the internet and a bad address", async () => {
  const r1 = await runLiveCheck("http://example.org", mkdtempSync(join(tmpdir(), "x-")));
  assert.ok(fails(r1).some((m) => /must use https/.test(m)));
  const r2 = await runLiveCheck("not-a-url");
  assert.ok(fails(r2).some((m) => /must start with https/.test(m)));
});

test("a site that cannot be reached is reported, not crashed on", async () => {
  const root = mkdtempSync(join(tmpdir(), "live-test-"));
  mkdirSync(join(root, "content"));
  writeFileSync(join(root, "content", "site.json"), JSON.stringify(siteContent(false)));
  const r = await runLiveCheck("http://127.0.0.1:9", root);
  assert.ok(fails(r).some((m) => /could not be reached/.test(m)));
  rmSync(root, { recursive: true, force: true });
});

test("on a PUBLIC address, localhost in a page, its share picture or its sitemap is a failure with the fix named", () => {
  const page = (canon: string, og: string) => `<html lang="en"><head><title>t</title><meta name="description" content="d"/><meta name="robots" content="noindex"/><meta property="og:title" content="t"/><meta property="og:description" content="d"/><meta property="og:image" content="${og}"/><link rel="canonical" href="${canon}"/></head><body><h1>x</h1></body></html>`;
  const r1 = inspectPage(page("http://localhost:3000/about", "https://a.pages.dev/uploads/x.webp"), "https://a.pages.dev", "/about", true);
  assert.ok(r1.some((r) => r.level === "fail" && /points to your own computer/.test(r.name) && /NEXT_PUBLIC_SITE_URL/.test(r.detail ?? "")));
  const r2 = inspectPage(page("https://a.pages.dev/about", "http://localhost:3000/uploads/x.webp"), "https://a.pages.dev", "/about", true);
  assert.ok(r2.some((r) => r.level === "fail" && /share preview picture points to your own computer/.test(r.name)));
  const ok = inspectPage(page("https://a.pages.dev/about", "https://a.pages.dev/uploads/x.webp"), "https://a.pages.dev", "/about", true);
  assert.deepEqual(ok.filter((r) => r.level === "fail"), []);
});

test("inspectPage is strict about a missing or wrong canonical address", () => {
  const good = '<html lang="en"><head><title>t</title><meta name="description" content="d"/><meta name="robots" content="noindex"/><meta property="og:title" content="t"/><meta property="og:description" content="d"/><link rel="canonical" href="https://a.pages.dev/about"/></head><body><h1>x</h1></body></html>';
  assert.deepEqual(inspectPage(good, "https://a.pages.dev", "/about", true).filter((r) => r.level === "fail"), []);
  assert.ok(inspectPage(good, "https://other.example", "/about", true).some((r) => r.level === "fail" && /different website/.test(r.name)));
  assert.ok(inspectPage(good.replace(/<link[^>]*canonical[^>]*>/, ""), "https://a.pages.dev", "/about", true).some((r) => /no canonical/.test(r.name)));
});
