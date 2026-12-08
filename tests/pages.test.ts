import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { loadContent } from "../src/content/load.ts";
import { publishedArtworks } from "../src/content/schema.ts";
import { NAV_ITEMS, ROUTES, isActive } from "../src/lib/site.ts";
import sitemap from "../src/app/sitemap.ts";
import robots from "../src/app/robots.ts";
import { fmt } from "../src/lib/i18n/translate.ts";

const read = (f: string) => readFileSync(f, "utf8");
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const UI_FILES = walk("src").filter((f) => /\.(ts|tsx)$/.test(f));

// ---- pages exist ----------------------------------------------------------

function routeExists(path: string): boolean {
  if (path === "/") return existsSync("src/app/page.tsx");
  const clean = path.replace(/^\//, "").replace(/\/$/, "");
  if (existsSync(join("src/app", clean, "page.tsx"))) return true;
  // dynamic artwork pages: /gallery/<slug> for every slug in the data
  const m = clean.match(/^gallery\/([a-z0-9-]+)$/);
  return !!m && existsSync("src/app/gallery/[slug]/page.tsx") && publishedArtworks(loadContent()).some((a) => a.slug === m[1]);
}

test("every menu and footer page has a page file", () => {
  for (const route of ROUTES) assert.ok(routeExists(route), `no page file for ${route}`);
  assert.equal(NAV_ITEMS.length, 5);
});

test("every fixed link written in the source goes to a page that exists", () => {
  const found = new Set<string>();
  for (const f of UI_FILES) {
    for (const m of read(f).matchAll(/\bhref(?:=|:\s*)\{?["'](\/[a-z0-9\-/]*)["']/g)) found.add(m[1]);
  }
  assert.ok(found.size >= 5, "expected to find page links");
  const dead = [...found].filter((p) => !routeExists(p));
  assert.deepEqual(dead, [], `links to missing pages: ${dead.join(", ")}`);
});

test("artwork pages are built for every artwork and unknown addresses 404", () => {
  const page = read("src/app/gallery/[slug]/page.tsx");
  assert.ok(page.includes("generateStaticParams") && page.includes("publishedArtworks"));
  assert.ok(page.includes("dynamicParams = false"));
  assert.ok(read("src/components/ArtworkPage.tsx").includes("notFound()"), "unknown artwork names must show not-found");
  assert.ok(existsSync("src/app/not-found.tsx"));
});

// ---- navigation -----------------------------------------------------------

test("isActive marks the current page and its children only", () => {
  assert.equal(isActive("/", "/"), true);
  assert.equal(isActive("/gallery", "/"), false);
  assert.equal(isActive("/gallery", "/gallery"), true);
  assert.equal(isActive("/gallery/placeholder-artwork-1", "/gallery"), true);
  assert.equal(isActive("/galleryx", "/gallery"), false);
  assert.equal(isActive("/about", "/gallery"), false);
});

// ---- sitemap and robots ---------------------------------------------------

test("sitemap lists every page and every published work once, with full addresses", () => {
  const works = publishedArtworks(loadContent());
  const urls = sitemap().map((e) => e.url);
  assert.equal(new Set(urls).size, urls.length, "duplicate sitemap entries");
  assert.equal(urls.length, ROUTES.length + works.length);
  assert.ok(urls.every((u) => /^https?:\/\//.test(u)));
  for (const a of works) assert.ok(urls.some((u) => u.endsWith(`/gallery/${a.slug}`)), `missing ${a.slug}`);
  for (const r of ROUTES.filter((x) => x !== "/")) assert.ok(urls.some((u) => u.endsWith(r)), `missing ${r}`);
});

test("robots.ts and the layout use the same switch (allowSearchIndexing in content/site.json)", () => {
  assert.ok(read("src/app/layout.tsx").includes("allowSearchIndexing"));
  assert.ok(read("src/app/robots.ts").includes("allowSearchIndexing"));
  const hidden = loadContent().settings.allowSearchIndexing === false;
  const rules = robots().rules as { disallow?: string; allow?: string };
  assert.equal(rules.disallow === "/", hidden, "robots.txt must block everything while the site is hidden");
});

// ---- text helper ----------------------------------------------------------

test("fmt fills {slots} and leaves unknown ones alone", () => {
  assert.equal(fmt("Showing {n} of {total} works", { n: 3, total: 8 }), "Showing 3 of 8 works");
  assert.equal(fmt("Hi {name}", {}), "Hi {name}");
});

test("every page sets a title and keeps one h1 source", () => {
  for (const dir of ["gallery", "about", "achievements", "services", "contact"]) {
    assert.ok(/export const metadata/.test(read(`src/app/${dir}/page.tsx`)), `${dir}: no metadata title`);
  }
  const header = read("src/components/PageHeader.tsx");
  assert.equal((header.match(/<h1\b/g) ?? []).length, 1);
});

// ---- S-006: share previews, favicon, canonical addresses, launcher, scripts ----

test("share preview: layout sets metadataBase, Open Graph and Twitter cards from the content", () => {
  const layout = read("src/app/layout.tsx");
  for (const needle of ["metadataBase", "openGraph", "twitter", "summary_large_image", "siteUrl()"]) assert.ok(layout.includes(needle), `layout missing ${needle}`);
  assert.ok(layout.includes("catch"), "a bad NEXT_PUBLIC_SITE_URL must not stop the build");
});

test("every fixed page names its own canonical address, and artwork pages do too", () => {
  for (const [dir, route] of [["gallery", "/gallery"], ["about", "/about"], ["achievements", "/achievements"], ["services", "/services"], ["contact", "/contact"]]) {
    assert.ok(read(`src/app/${dir}/page.tsx`).includes(`canonical: "${route}"`), `${dir}: canonical should be ${route}`);
  }
  assert.ok(read("src/app/page.tsx").includes('canonical: "/"'));
  const art = read("src/app/gallery/[slug]/page.tsx");
  assert.ok(art.includes("canonical: `/gallery/${artwork.slug}`") && art.includes("openGraph"));
});

test("favicon exists and is a plain, safe SVG", () => {
  const svg = read("src/app/icon.svg");
  assert.ok(svg.trimStart().startsWith("<svg"));
  assert.ok(!/<script|onload|javascript:/i.test(svg));
});

test("launcher offers all nine options and the scripts exist", () => {
  const run = read("run.sh");
  for (let n = 1; n <= 9; n++) assert.ok(new RegExp(`${n}\\) `).test(run), `launcher option ${n} missing`);
  for (const f of ["scripts/check.sh", "scripts/first-push.sh", "scripts/package.sh", "scripts/publish.sh", "scripts/secret-scan.sh", "tools/launch-check.ts", "tools/live-check.ts", "tools/admin/server.ts"]) assert.ok(existsSync(f), `${f} missing`);
  const scripts = (JSON.parse(read("package.json")) as { scripts: Record<string, string> }).scripts;
  for (const name of ["admin", "launch-check", "live-check", "build:static", "typecheck", "test"]) assert.ok(scripts[name], `npm script ${name} missing`);
});

test("security headers for the live site are in public/_headers", () => {
  const h = read("public/_headers");
  for (const line of ["X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy", "Permissions-Policy"]) assert.ok(h.includes(line), `${line} missing`);
});
