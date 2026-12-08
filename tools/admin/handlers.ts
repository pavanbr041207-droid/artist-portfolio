// Every request the admin tool understands. Plain Request in, plain Response out, so it can be tested without a network.
// Safety rules, in order, for EVERY request:
//   1. The Host header must be this computer (127.0.0.1 / localhost) with our port. Blocks "DNS rebinding" tricks.
//   2. Anything that changes data needs the X-Admin-Request header and a matching Origin. Blocks other websites from acting for you.
//   3. Everything except the login page and login needs a valid signed session cookie.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LoginLimiter, parseCookies, safeEqual, signSession, verifySession } from "./auth.ts";
import {
  MAX_IMAGE_BYTES, MAX_JSON_BYTES, deleteUpload, missingUploads, saveImage, unusedUploads, uploadsDir, writeContent,
} from "./store.ts";
import { IMAGE_SRC_PATTERN, validateContent } from "../../src/content/schema.ts";
import { checkLaunch } from "../../src/content/launch.ts";
import { loadContent } from "../../src/content/load.ts";

export type AdminOptions = {
  root: string; // project folder (has content/ and public/uploads/)
  uiDir: string; // folder with index.html, admin.css, admin.js
  password: string;
  secret: Buffer;
  port: number;
  limiter?: LoginLimiter;
  now?: () => number;
};

const SESSION_HOURS = 8;
const COOKIE = "admin_session";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
};
const PAGE_CSP =
  "default-src 'self'; img-src 'self' blob: data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8",
  webp: "image/webp", jpg: "image/jpeg", png: "image/png",
};

function reply(status: number, body: string | Uint8Array | null, type: string, extra: Record<string, string> = {}): Response {
  return new Response(body as BodyInit | null, { status, headers: { ...SECURITY_HEADERS, "Content-Type": type, ...extra } });
}

function json(status: number, data: unknown, extra: Record<string, string> = {}): Response {
  return reply(status, JSON.stringify(data), "application/json; charset=utf-8", extra);
}

/** Read a request body but give up as soon as it is bigger than allowed. Returns null when too big. */
async function readLimited(req: Request, max: number): Promise<Uint8Array | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  return all;
}

async function readJson(req: Request, max: number): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const bytes = await readLimited(req, max);
  if (bytes === null) return { ok: false, status: 413, error: "That request is too large." };
  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, status: 400, error: "That request was not valid JSON." };
  }
}

export function createAdminHandler(opts: AdminOptions): (req: Request) => Promise<Response> {
  const limiter = opts.limiter ?? new LoginLimiter(5, 10 * 60 * 1000);
  const now = opts.now ?? Date.now;
  const allowedHosts = [`127.0.0.1:${opts.port}`, `localhost:${opts.port}`, `[::1]:${opts.port}`];

  const staticFile = (name: string): Response => {
    const file = join(opts.uiDir, name);
    if (!existsSync(file)) return reply(404, "Not found", "text/plain; charset=utf-8");
    const ext = name.split(".").pop() ?? "";
    const extra: Record<string, string> = ext === "html" ? { "Content-Security-Policy": PAGE_CSP } : {};
    return reply(200, readFileSync(file), TYPES[ext] ?? "application/octet-stream", extra);
  };

  return async function handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const method = req.method.toUpperCase();
    const host = req.headers.get("host") ?? "";

    // 1. only this computer
    if (!allowedHosts.includes(host)) return reply(403, "Forbidden", "text/plain; charset=utf-8");

    // 2. changes must come from our own page
    if (method !== "GET" && method !== "HEAD") {
      const origin = req.headers.get("origin");
      if (req.headers.get("x-admin-request") !== "1" || (origin !== null && origin !== `http://${host}`)) {
        return json(403, { error: "Request not allowed." });
      }
    }

    // pages and pictures
    if (method === "GET" || method === "HEAD") {
      if (url.pathname === "/") return staticFile("index.html");
      if (url.pathname === "/admin.css") return staticFile("admin.css");
      if (url.pathname === "/admin.js") return staticFile("admin.js");
    }

    const sessionOk = verifySession(opts.secret, parseCookies(req.headers.get("cookie"))[COOKIE], now());

    if (method === "GET" && url.pathname === "/api/session") return json(200, { authenticated: sessionOk });

    if (method === "POST" && url.pathname === "/api/login") {
      const who = req.headers.get("x-client-ip") ?? "local";
      const gate = limiter.check(who, now());
      if (!gate.allowed) {
        return json(429, { error: `Too many wrong passwords. Try again in ${Math.ceil(gate.retryAfterSec / 60)} minute(s).` }, { "Retry-After": String(gate.retryAfterSec) });
      }
      const body = await readJson(req, 4096);
      if (!body.ok) return json(body.status, { error: body.error });
      const given = typeof (body.value as { password?: unknown })?.password === "string" ? (body.value as { password: string }).password : "";
      if (!safeEqual(given, opts.password)) {
        limiter.fail(who, now());
        return json(401, { error: "Wrong password." });
      }
      limiter.success(who);
      const token = signSession(opts.secret, SESSION_HOURS * 3600 * 1000, now());
      return json(200, { ok: true }, { "Set-Cookie": `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}` });
    }

    // 3. everything below needs a login
    if (!sessionOk) return json(401, { error: "Please log in." });

    if (method === "POST" && url.pathname === "/api/logout") {
      return json(200, { ok: true }, { "Set-Cookie": `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0` });
    }

    if (method === "GET" && url.pathname === "/api/content") {
      try {
        const content = loadContent(opts.root);
        return json(200, { content, unused: unusedUploads(opts.root, content) });
      } catch (error) {
        return json(500, { error: error instanceof Error ? error.message : "Could not read the content file." });
      }
    }

    if (method === "PUT" && url.pathname === "/api/content") {
      const body = await readJson(req, MAX_JSON_BYTES);
      if (!body.ok) return json(body.status, { errors: [body.error] });
      const result = validateContent(body.value);
      if (!result.ok) return json(400, { errors: result.errors });
      const missing = missingUploads(opts.root, result.value);
      if (missing.length > 0) return json(400, { errors: missing.map((m) => `A picture file is missing on disk: ${m}. Upload it again.`) });
      writeContent(opts.root, result.value);
      return json(200, { ok: true, content: result.value, unused: unusedUploads(opts.root, result.value) });
    }

    if (method === "PUT" && url.pathname === "/api/upload") {
      const bytes = await readLimited(req, MAX_IMAGE_BYTES);
      if (bytes === null) return json(413, { error: "The picture is larger than 2 MB. Choose a smaller one." });
      const saved = saveImage(opts.root, bytes);
      return saved.ok ? json(200, { src: saved.src }) : json(400, { error: saved.error });
    }

    // "Ready to launch?" for the working copy in the browser (nothing is saved)
    if (method === "POST" && url.pathname === "/api/launch") {
      const body = await readJson(req, MAX_JSON_BYTES);
      if (!body.ok) return json(body.status, { errors: [body.error] });
      const result = validateContent(body.value);
      if (!result.ok) return json(400, { errors: result.errors });
      return json(200, { report: checkLaunch(result.value) });
    }

    if (method === "POST" && url.pathname === "/api/unused/clean") {
      let removed = 0;
      try {
        for (const src of unusedUploads(opts.root, loadContent(opts.root))) if (deleteUpload(opts.root, src)) removed++;
      } catch (error) {
        return json(500, { error: error instanceof Error ? error.message : "Could not clean up." });
      }
      return json(200, { removed });
    }

    // thumbnails inside the admin page (only files from the uploads folder, only names we created)
    if (method === "GET" && url.pathname.startsWith("/uploads/")) {
      if (!IMAGE_SRC_PATTERN.test(url.pathname)) return reply(404, "Not found", "text/plain; charset=utf-8");
      const file = join(uploadsDir(opts.root), url.pathname.replace("/uploads/", ""));
      if (!existsSync(file)) return reply(404, "Not found", "text/plain; charset=utf-8");
      return reply(200, readFileSync(file), TYPES[url.pathname.split(".").pop() ?? ""] ?? "application/octet-stream", { "Cache-Control": "private, max-age=60" });
    }

    return json(404, { error: "Not found." });
  };
}
