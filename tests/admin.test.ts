import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LoginLimiter, makeSecret, parseCookies, safeEqual, signSession, verifySession } from "../tools/admin/auth.ts";
import { createAdminHandler } from "../tools/admin/handlers.ts";
import { MAX_IMAGE_BYTES, detectImageType, saveImage, unusedUploads, writeContent } from "../tools/admin/store.ts";
import { DEFAULT_CONTENT } from "../src/content/schema.ts";
import type { SiteContent } from "../src/content/schema.ts";

const PORT = 3100;
const PASSWORD = "correct-horse-battery"; // secret-scan: test value (made up, used only by these tests)
const HOST = `127.0.0.1:${PORT}`;
const clone = (): SiteContent => JSON.parse(JSON.stringify(DEFAULT_CONTENT));

// small real files (only the first bytes matter to the checks)
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 73, 72, 68, 82]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x10, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20]);

function setup() {
  const root = mkdtempSync(join(tmpdir(), "admin-test-"));
  mkdirSync(join(root, "public", "uploads"), { recursive: true });
  writeContent(root, clone());
  const handler = createAdminHandler({ root, uiDir: "tools/admin-ui", password: PASSWORD, secret: makeSecret(), port: PORT });
  return { root, handler, done: () => rmSync(root, { recursive: true, force: true }) };
}

type CallOptions = { cookie?: string; body?: string | Uint8Array; host?: string; admin?: boolean; origin?: string | null; ip?: string };
async function call(handler: (r: Request) => Promise<Response>, method: string, path: string, o: CallOptions = {}) {
  const headers = new Headers({ host: o.host ?? HOST, "x-client-ip": o.ip ?? "test" });
  if (o.admin !== false && method !== "GET") headers.set("x-admin-request", "1");
  if (o.origin !== null && method !== "GET") headers.set("origin", o.origin ?? `http://${HOST}`);
  if (o.cookie) headers.set("cookie", o.cookie);
  const init: RequestInit = { method, headers };
  if (o.body !== undefined && method !== "GET") init.body = o.body as BodyInit;
  return handler(new Request(`http://${HOST}${path}`, init)); // the URL is always valid; the Host header is what we vary
}
async function login(handler: (r: Request) => Promise<Response>): Promise<string> {
  const res = await call(handler, "POST", "/api/login", { body: JSON.stringify({ password: PASSWORD }) });
  assert.equal(res.status, 200);
  return (res.headers.get("set-cookie") ?? "").split(";")[0];
}

// ---------- login building blocks ----------

test("safeEqual, sessions: valid, tampered, expired, wrong secret, garbage", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abd"), false);
  assert.equal(safeEqual("abc", "abcd"), false);
  const secret = makeSecret();
  const token = signSession(secret, 60_000, 1_000);
  assert.equal(verifySession(secret, token, 2_000), true);
  assert.equal(verifySession(secret, token, 70_000), false, "expired");
  assert.equal(verifySession(makeSecret(), token, 2_000), false, "another secret");
  const parts = token.split(".");
  parts[1] = String(Number(parts[1]) + 999_999);
  assert.equal(verifySession(secret, parts.join("."), 2_000), false, "tampered expiry");
  for (const bad of ["", "x", "v1.1.2", "v2.1.2.3", "v1.9999999999999.abc.deadbeef", undefined]) {
    assert.equal(verifySession(secret, bad as string | undefined, 2_000), false);
  }
});

test("cookie parsing and the wrong-password limiter", () => {
  assert.deepEqual(parseCookies("a=1; admin_session=xyz; b=2"), { a: "1", admin_session: "xyz", b: "2" });
  assert.deepEqual(parseCookies(null), {});
  const l = new LoginLimiter(3, 1000);
  for (let i = 0; i < 3; i++) {
    assert.equal(l.check("k", 100).allowed, true);
    l.fail("k", 100);
  }
  assert.equal(l.check("k", 200).allowed, false);
  assert.ok(l.check("k", 200).retryAfterSec > 0);
  assert.equal(l.check("other", 200).allowed, true, "other visitors are not affected");
  assert.equal(l.check("k", 1200).allowed, true, "window passes");
  l.fail("k", 1300); l.success("k");
  assert.equal(l.check("k", 1301).allowed, true);
});

// ---------- the front door ----------

test("only this computer: any other Host header is refused, even for the login page", async () => {
  const { handler, done } = setup();
  for (const host of ["evil.example", "evil.example:3100", `127.0.0.1:${PORT + 1}`, "127.0.0.1", ""]) {
    assert.equal((await call(handler, "GET", "/", { host })).status, 403, `accepted host ${host}`);
    assert.equal((await call(handler, "GET", "/api/session", { host })).status, 403);
  }
  assert.equal((await call(handler, "GET", "/", { host: `localhost:${PORT}` })).status, 200);
  done();
});

test("the admin page is served with a strict content security policy and no caching", async () => {
  const { handler, done } = setup();
  const res = await call(handler, "GET", "/");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /text\/html/);
  const csp = res.headers.get("content-security-policy") ?? "";
  assert.match(csp, /script-src 'self'/);
  assert.ok(!/unsafe-inline|unsafe-eval/.test(csp), "no unsafe-inline / unsafe-eval");
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal((await call(handler, "GET", "/admin.js")).status, 200);
  assert.equal((await call(handler, "GET", "/admin.css")).status, 200);
  done();
});

test("everything private needs a login", async () => {
  const { handler, done } = setup();
  assert.equal((await (await call(handler, "GET", "/api/session")).json() as { authenticated: boolean }).authenticated, false);
  for (const [method, path] of [["GET", "/api/content"], ["PUT", "/api/content"], ["PUT", "/api/upload"], ["POST", "/api/unused/clean"], ["POST", "/api/logout"], ["GET", "/uploads/0123456789abcdef.webp"]]) {
    assert.equal((await call(handler, method, path, { body: method === "GET" ? undefined : "{}" })).status, 401, `${method} ${path} must need login`);
  }
  done();
});

test("login: wrong password refused; right password sets a safe cookie", async () => {
  const { handler, done } = setup();
  const bad = await call(handler, "POST", "/api/login", { body: JSON.stringify({ password: "nope" }) });
  assert.equal(bad.status, 401);
  assert.equal(bad.headers.get("set-cookie"), null);
  const empty = await call(handler, "POST", "/api/login", { body: JSON.stringify({}) });
  assert.equal(empty.status, 401);
  const notJson = await call(handler, "POST", "/api/login", { body: "{{{" });
  assert.equal(notJson.status, 400);
  const good = await call(handler, "POST", "/api/login", { body: JSON.stringify({ password: PASSWORD }) });
  assert.equal(good.status, 200);
  const cookie = good.headers.get("set-cookie") ?? "";
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Path=\//);
  const c = cookie.split(";")[0];
  assert.equal((await (await call(handler, "GET", "/api/session", { cookie: c })).json() as { authenticated: boolean }).authenticated, true);
  done();
});

test("five wrong passwords lock the login, even for the right password", async () => {
  const { handler, done } = setup();
  for (let i = 0; i < 5; i++) assert.equal((await call(handler, "POST", "/api/login", { body: JSON.stringify({ password: `wrong${i}` }) })).status, 401);
  const locked = await call(handler, "POST", "/api/login", { body: JSON.stringify({ password: PASSWORD }) });
  assert.equal(locked.status, 429);
  assert.ok(Number(locked.headers.get("retry-after")) > 0);
  done();
});

test("a session from a different server run is not accepted", async () => {
  const a = setup(), b = setup();
  const cookie = await login(a.handler);
  assert.equal((await call(b.handler, "GET", "/api/content", { cookie })).status, 401);
  a.done(); b.done();
});

test("logout ends the session cookie", async () => {
  const { handler, done } = setup();
  const cookie = await login(handler);
  const out = await call(handler, "POST", "/api/logout", { cookie });
  assert.equal(out.status, 200);
  assert.match(out.headers.get("set-cookie") ?? "", /Max-Age=0/);
  done();
});

// ---------- changes must come from our own page ----------

test("changes without the admin header, or from another origin, are refused (CSRF)", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const body = JSON.stringify(clone());
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body, admin: false })).status, 403);
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body, origin: "http://evil.example" })).status, 403);
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body, origin: `http://localhost:${PORT + 5}` })).status, 403);
  assert.equal((await call(handler, "PUT", "/api/upload", { cookie, body: PNG, admin: false })).status, 403);
  assert.deepEqual(readdirSync(join(root, "public", "uploads")), [], "nothing was written");
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body })).status, 200);
  done();
});

// ---------- content ----------

test("content: read, save a valid change, file on disk matches, no temp files left", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const got = await (await call(handler, "GET", "/api/content", { cookie })).json() as { content: SiteContent };
  assert.equal(got.content.settings.siteName, DEFAULT_CONTENT.settings.siteName);
  got.content.settings.siteName = "  Asha Rao  ";
  got.content.artworks[0].title = "Blue Hour";
  const res = await call(handler, "PUT", "/api/content", { cookie, body: JSON.stringify(got.content) });
  assert.equal(res.status, 200);
  const saved = JSON.parse(readFileSync(join(root, "content", "site.json"), "utf8")) as SiteContent;
  assert.equal(saved.settings.siteName, "Asha Rao");
  assert.equal(saved.artworks[0].title, "Blue Hour");
  assert.deepEqual(readdirSync(join(root, "content")), ["site.json"], "no temporary files left behind");
  done();
});

test("content: invalid changes are refused in plain words and the file stays as it was", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const before = readFileSync(join(root, "content", "site.json"), "utf8");
  const bad = clone();
  bad.artworks[0].title = "";
  bad.settings.siteName = "";
  const res = await call(handler, "PUT", "/api/content", { cookie, body: JSON.stringify(bad) });
  assert.equal(res.status, 400);
  const { errors } = await res.json() as { errors: string[] };
  assert.ok(errors.some((e) => /title is required/.test(e)) && errors.some((e) => /Site name/.test(e)));
  assert.equal(readFileSync(join(root, "content", "site.json"), "utf8"), before);
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body: "{{{" })).status, 400);
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body: "x".repeat(1024 * 1024 + 10) })).status, 413);
  assert.equal(readFileSync(join(root, "content", "site.json"), "utf8"), before);
  done();
});

test("content: a work that points to a picture file that does not exist is refused", async () => {
  const { handler, done } = setup();
  const cookie = await login(handler);
  const c = clone();
  c.artworks[0].image = { src: "/uploads/aaaaaaaaaaaaaaaa.webp", alt: "x" };
  const res = await call(handler, "PUT", "/api/content", { cookie, body: JSON.stringify(c) });
  assert.equal(res.status, 400);
  assert.match(JSON.stringify(await res.json()), /missing on disk/);
  done();
});

test("a damaged content file is reported clearly and never overwritten by a read", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  writeFileSync(join(root, "content", "site.json"), "{ not json");
  const res = await call(handler, "GET", "/api/content", { cookie });
  assert.equal(res.status, 500);
  assert.match(JSON.stringify(await res.json()), /not valid JSON/);
  assert.equal(readFileSync(join(root, "content", "site.json"), "utf8"), "{ not json");
  done();
});

// ---------- pictures ----------

test("picture type comes from the real bytes, not the name or the header", () => {
  assert.equal(detectImageType(PNG), "png");
  assert.equal(detectImageType(JPG), "jpg");
  assert.equal(detectImageType(WEBP), "webp");
  assert.equal(detectImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>")), null);
  assert.equal(detectImageType(new TextEncoder().encode("GIF89a....")), null);
  assert.equal(detectImageType(new TextEncoder().encode("<?php echo 1;")), null);
  assert.equal(detectImageType(new Uint8Array([])), null);
  assert.equal(detectImageType(new Uint8Array([0xff, 0xd8])), null, "too short to be a JPEG");
});

test("upload: real pictures accepted under random names; fakes, SVG, empty and oversized refused", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const up = async (body: Uint8Array) => call(handler, "PUT", "/api/upload", { cookie, body });
  const names: string[] = [];
  for (const [bytes, ext] of [[PNG, "png"], [JPG, "jpg"], [WEBP, "webp"]] as const) {
    const res = await up(bytes);
    assert.equal(res.status, 200);
    const { src } = await res.json() as { src: string };
    assert.match(src, new RegExp(`^/uploads/[a-f0-9]{16}\\.${ext}$`));
    assert.ok(existsSync(join(root, "public", src)));
    names.push(src);
  }
  assert.equal(new Set(names).size, 3, "names are random and unique");
  const fake = await up(new TextEncoder().encode("this is not a picture, even if it is called photo.png"));
  assert.equal(fake.status, 400);
  assert.equal((await up(new TextEncoder().encode("<svg><script>alert(1)</script></svg>"))).status, 400);
  assert.equal((await up(new Uint8Array(0))).status, 400);
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
  big.set(PNG);
  assert.equal((await up(big)).status, 413);
  assert.equal(readdirSync(join(root, "public", "uploads")).length, 3, "refused files were not stored");
  done();
});

test("the file store enforces the size limit and the type check by itself (not only the request layer)", () => {
  const { root, done } = setup();
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
  big.set(PNG);
  const r1 = saveImage(root, big);
  assert.equal(r1.ok, false);
  assert.equal(saveImage(root, new TextEncoder().encode("not a picture")).ok, false);
  assert.equal(saveImage(root, new Uint8Array(0)).ok, false);
  assert.equal(readdirSync(join(root, "public", "uploads")).length, 0);
  done();
});

test("pictures can be served to the admin page; path tricks and odd names get nothing", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const saved = saveImage(root, WEBP);
  assert.ok(saved.ok);
  const src = saved.ok ? saved.src : "";
  // odd files that really exist in the uploads folder must still not be served
  for (const odd of [".gitkeep", "notes.txt", "evil.svg", "0123456789abcdef.svg", "UPPERCASE00000000.webp"]) writeFileSync(join(root, "public", "uploads", odd), "secret");
  for (const odd of [".gitkeep", "notes.txt", "evil.svg", "0123456789abcdef.svg", "UPPERCASE00000000.webp"]) {
    assert.equal((await call(handler, "GET", `/uploads/${odd}`, { cookie })).status, 404, `${odd} was served`);
  }
  const ok = await call(handler, "GET", src, { cookie });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("content-type"), "image/webp");
  assert.equal(ok.headers.get("x-content-type-options"), "nosniff");
  for (const bad of ["/uploads/../../package.json", "/uploads/..%2F..%2Fpackage.json", "/uploads/%2e%2e/%2e%2e/package.json", "/uploads/.gitkeep", "/uploads/UPPERCASE00000000.webp", "/uploads/0123456789abcdef.svg", "/uploads/0123456789abcdef.webp/", "/uploads//etc/passwd"]) {
    const res = await call(handler, "GET", bad, { cookie });
    assert.ok(res.status === 404, `${bad} gave ${res.status}`);
  }
  done();
});

test("unused pictures are found and removed; used ones stay", async () => {
  const { handler, root, done } = setup();
  const cookie = await login(handler);
  const a = saveImage(root, WEBP), b = saveImage(root, PNG);
  assert.ok(a.ok && b.ok);
  const content = clone();
  content.artworks[0].image = { src: a.ok ? a.src : "", alt: "kept" };
  assert.equal((await call(handler, "PUT", "/api/content", { cookie, body: JSON.stringify(content) })).status, 200);
  assert.deepEqual(unusedUploads(root, content), [b.ok ? b.src : ""]);
  const res = await call(handler, "POST", "/api/unused/clean", { cookie, body: "{}" });
  assert.deepEqual(await res.json(), { removed: 1 });
  assert.equal(readdirSync(join(root, "public", "uploads")).length, 1);
  assert.ok(existsSync(join(root, "public", a.ok ? a.src : "")));
  done();
});

test("unknown routes and wrong methods get 404, not a crash", async () => {
  const { handler, done } = setup();
  const cookie = await login(handler);
  for (const [m, p] of [["GET", "/api/nothing"], ["DELETE", "/api/content"], ["POST", "/api/content"], ["GET", "/.env.local"], ["GET", "/tools/admin/auth.ts"], ["GET", "/content/site.json"]]) {
    const res = await call(handler, m, p, { cookie, body: m === "GET" ? undefined : "{}" });
    assert.ok(res.status === 404, `${m} ${p} gave ${res.status}`);
  }
  done();
});

test("the password file and secrets are never committed", () => {
  const ignore = readFileSync(".gitignore", "utf8");
  assert.match(ignore, /^\.env\.\*/m);
  assert.ok(!readFileSync(".env.example", "utf8").match(/ADMIN_PASSWORD\s*=\s*\S{10,}/), ".env.example must not hold a real password");
});

// ---------- launch checklist endpoint ----------

test("launch checklist: needs a login and the admin header; reports on the working copy without saving", async () => {
  const { handler, root, done } = setup();
  assert.equal((await call(handler, "POST", "/api/launch", { body: JSON.stringify(clone()) })).status, 401);
  const cookie = await login(handler);
  assert.equal((await call(handler, "POST", "/api/launch", { cookie, body: JSON.stringify(clone()), admin: false })).status, 403);
  const before = readFileSync(join(root, "content", "site.json"), "utf8");
  const res = await call(handler, "POST", "/api/launch", { cookie, body: JSON.stringify(clone()) });
  assert.equal(res.status, 200);
  const { report } = await res.json() as { report: { ready: boolean; blockers: number; items: { id: string }[] } };
  assert.equal(report.ready, false);
  assert.ok(report.blockers >= 5 && report.items.some((i) => i.id === "labels-on"));
  assert.equal(readFileSync(join(root, "content", "site.json"), "utf8"), before, "checking must never change the file");
  const bad = clone();
  bad.settings.siteName = "";
  const refused = await call(handler, "POST", "/api/launch", { cookie, body: JSON.stringify(bad) });
  assert.equal(refused.status, 400);
  assert.equal((await call(handler, "POST", "/api/launch", { cookie, body: "{{" })).status, 400);
  done();
});
