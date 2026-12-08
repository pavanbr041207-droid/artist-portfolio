// The online admin API: /api/admin/*. One catch-all function with its own small router.
// Safety rules, in order, for EVERY request:
//   1. Not set up (missing secrets)            -> 503, nothing else runs.
//   2. Changes need X-Admin-Request + same Origin (blocks other websites acting for the artist).
//   3. Everything except login/session needs a valid signed session cookie.
import { checkLaunch } from "../../../src/content/launch.ts";
import { IMAGE_SRC_PATTERN, validateContent } from "../../../src/content/schema.ts";
import type { SiteContent } from "../../../src/content/schema.ts";
import { verifyPassword, verifyTotp } from "../../_lib/crypto.ts";
import {
  MAX_IMAGES, allImageNames, clearFails, deleteImage, ensureReady, getDraft, getImage, getPublished, getRow,
  getText, imageCount, loginAllowed, markPublished, putImage, recordFail, saveDraft, setText,
} from "../../_lib/db.ts";
import { json, readJson, readLimited, reply, sameOriginWrite } from "../../_lib/http.ts";
import { IMAGE_FILE, MAX_IMAGE_BYTES, MIME, blobToBytes, detectImageType, imageName } from "../../_lib/images.ts";
import { currentEpoch, isLoggedIn, logoutEverywhere } from "../../_lib/auth.ts";
import { clearCookie, makeToken, setCookie } from "../../_lib/session.ts";
import type { Ctx, Env } from "../../_lib/types.ts";

const MAX_JSON = 1024 * 1024;
const DEPLOY_COOLDOWN_MS = 60 * 1000;
const HOOK = /^https:\/\/api\.cloudflare\.com\/client\/v4\/pages\/webhooks\/deploy_hooks\/[A-Za-z0-9-]+$/;

export async function onRequest(ctx: Ctx): Promise<Response> {
  try {
    return await route(ctx.request, ctx.env);
  } catch (error) {
    console.error("admin api error", error instanceof Error ? error.message : String(error));
    return json(500, { error: "Something went wrong on the server. Try again; if it repeats, check the Cloudflare logs." });
  }
}

/** Picture file names (abc123...def.webp) used by the content. */
function usedNames(content: SiteContent): Set<string> {
  const used = new Set<string>();
  for (const a of content.artworks) if (a.image) used.add(a.image.src.replace("/uploads/", ""));
  if (content.about.portrait) used.add(content.about.portrait.src.replace("/uploads/", ""));
  return used;
}

async function missingImages(env: Env, content: SiteContent): Promise<string[]> {
  const have = new Set(await allImageNames(env.DB));
  return [...usedNames(content)].filter((n) => !have.has(n));
}

/** Pictures stored but used by neither the draft nor the published copy. */
async function unusedImages(env: Env, draft: SiteContent): Promise<string[]> {
  const keep = usedNames(draft);
  for (const n of usedNames((await getPublished(env.DB)).content)) keep.add(n);
  return (await allImageNames(env.DB)).filter((n) => !keep.has(n)).map((n) => `/uploads/${n}`);
}

async function statusOf(env: Env, draftRev: number) {
  const pub = await getRow(env.DB, "published");
  const deployAt = Number((await getText(env.DB, "deploy_requested_at")) ?? "0");
  return {
    revision: draftRev,
    publishedRevision: pub?.rev ?? 0,
    hasUnpublished: (pub?.rev ?? 0) !== draftRev,
    publishedAt: pub?.updated_at ?? 0,
    deployRequestedAt: deployAt,
    deployConfigured: HOOK.test(env.DEPLOY_HOOK_URL ?? ""),
  };
}

async function route(request: Request, env: Env): Promise<Response> {
  // 1. set up?
  if (!env.DB || !env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    return json(503, { error: "The admin is not set up yet. Follow DEPLOYMENT_ONLINE.md (database and secrets)." });
  }
  await ensureReady(env.DB);

  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const path = url.pathname.replace(/^\/api\/admin/, "").replace(/\/+$/, "") || "/";
  const now = Date.now();

  // 2. changes must come from our own page
  if (!sameOriginWrite(request)) return json(403, { error: "Request not allowed." });

  const loggedIn = await isLoggedIn(env.DB, env.SESSION_SECRET, request, now);

  if (method === "GET" && path === "/session") return json(200, { authenticated: loggedIn, totpRequired: !!env.TOTP_SECRET });

  if (method === "POST" && path === "/login") {
    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    const gate = await loginAllowed(env.DB, ip, now);
    if (!gate.allowed) {
      return json(429, { error: `Too many wrong attempts. Try again in ${Math.max(1, Math.ceil(gate.retryAfterSec / 60))} minute(s).` }, { "Retry-After": String(gate.retryAfterSec) });
    }
    const body = await readJson(request, 4096);
    if (!body.ok) return json(body.status, { error: body.error });
    const b = (body.value ?? {}) as { password?: unknown; code?: unknown };
    const password = typeof b.password === "string" ? b.password.slice(0, 256) : "";
    const code = typeof b.code === "string" ? b.code.replace(/\s/g, "") : "";
    // Always do both checks so the time taken does not show which one was wrong.
    const passwordOk = await verifyPassword(password, env.ADMIN_PASSWORD_HASH);
    let codeOk = true;
    let step: number | null = null;
    if (env.TOTP_SECRET) {
      step = await verifyTotp(env.TOTP_SECRET, code, now);
      const last = Number((await getText(env.DB, "totp_last")) ?? "0");
      codeOk = step !== null && step > last; // a code works once
    }
    if (!passwordOk || !codeOk) {
      await recordFail(env.DB, ip, now);
      return json(401, { error: env.TOTP_SECRET ? "Wrong password or code." : "Wrong password." });
    }
    if (step !== null) await setText(env.DB, "totp_last", String(step));
    await clearFails(env.DB, ip);
    const token = await makeToken(env.SESSION_SECRET, await currentEpoch(env.DB), now);
    return json(200, { ok: true }, { "Set-Cookie": setCookie(request, token) });
  }

  // 3. everything below needs a login
  if (!loggedIn) return json(401, { error: "Please log in." });

  if (method === "POST" && path === "/logout") return json(200, { ok: true }, { "Set-Cookie": clearCookie(request) });
  if (method === "POST" && path === "/logout-all") {
    await logoutEverywhere(env.DB);
    return json(200, { ok: true }, { "Set-Cookie": clearCookie(request) });
  }

  if (method === "GET" && path === "/content") {
    const draft = await getDraft(env.DB);
    return json(200, { content: draft.content, revision: draft.rev, unused: await unusedImages(env, draft.content), status: await statusOf(env, draft.rev) });
  }

  if (method === "PUT" && path === "/content") {
    const body = await readJson(request, MAX_JSON);
    if (!body.ok) return json(body.status, { errors: [body.error] });
    const b = (body.value ?? {}) as { baseRevision?: unknown; content?: unknown };
    if (typeof b.baseRevision !== "number" || !Number.isInteger(b.baseRevision)) return json(400, { errors: ["Reload the page and try again (missing revision)."] });
    const result = validateContent(b.content);
    if (!result.ok) return json(400, { errors: result.errors });
    const missing = await missingImages(env, result.value);
    if (missing.length > 0) return json(400, { errors: missing.map((m) => `A picture is missing on the server: ${m}. Upload it again.`) });
    const rev = await saveDraft(env.DB, result.value, b.baseRevision);
    if (rev === null) return json(409, { conflict: true, errors: ["This content was changed somewhere else (another tab or device). Reload the page to see the latest, then make your change again."] });
    return json(200, { ok: true, content: result.value, revision: rev, unused: await unusedImages(env, result.value), status: await statusOf(env, rev) });
  }

  if (method === "PUT" && path === "/upload") {
    if ((await imageCount(env.DB)) >= MAX_IMAGES) return json(400, { error: `The picture store is full (${MAX_IMAGES} pictures). Delete unused pictures first.` });
    const bytes = await readLimited(request, MAX_IMAGE_BYTES);
    if (bytes === null) return json(413, { error: "The picture is larger than 1.5 MB. Choose a smaller one." });
    if (bytes.length === 0) return json(400, { error: "The file is empty." });
    const ext = detectImageType(bytes);
    if (!ext) return json(400, { error: "Only WebP, JPEG and PNG pictures are allowed." });
    const name = await imageName(bytes, ext);
    await putImage(env.DB, name, MIME[ext], bytes);
    return json(200, { src: `/uploads/${name}` });
  }

  // thumbnails inside the admin page (cookie needed; the public site gets its copy at build time)
  if (method === "GET" && path.startsWith("/image/")) {
    const file = path.slice("/image/".length);
    if (!IMAGE_FILE.test(file)) return json(404, { error: "Not found." });
    const row = await getImage(env.DB, file.split(".")[0]);
    const bytes = row ? blobToBytes(row.data) : null;
    if (!row || !bytes) return json(404, { error: "Not found." });
    return reply(200, bytes as unknown as BodyInit, row.mime, { "Cache-Control": "private, max-age=300", "Content-Security-Policy": "default-src 'none'; sandbox" });
  }

  if (method === "POST" && path === "/launch") {
    const body = await readJson(request, MAX_JSON);
    if (!body.ok) return json(body.status, { errors: [body.error] });
    const result = validateContent(body.value);
    if (!result.ok) return json(400, { errors: result.errors });
    return json(200, { report: checkLaunch(result.value) });
  }

  if (method === "POST" && path === "/unused/clean") {
    const draft = await getDraft(env.DB);
    let removed = 0;
    for (const src of await unusedImages(env, draft.content)) {
      if (!IMAGE_SRC_PATTERN.test(src)) continue;
      await deleteImage(env.DB, src.replace("/uploads/", "").split(".")[0]);
      removed++;
    }
    return json(200, { removed });
  }

  // Publish = copy the saved draft to the "published" slot, then ask Cloudflare to rebuild the public site from it.
  if (method === "POST" && path === "/publish") {
    const body = await readJson(request, 4096);
    const force = body.ok && (body.value as { force?: unknown } | null)?.force === true;
    const draft = await getDraft(env.DB);
    const missing = await missingImages(env, draft.content);
    if (missing.length > 0) return json(400, { error: `A picture is missing on the server (${missing[0]}). Upload it again, save, then publish.` });
    const report = checkLaunch(draft.content);
    if (report.blockers > 0 && !force) return json(409, { needsConfirm: true, report });

    const hook = HOOK.test(env.DEPLOY_HOOK_URL ?? "") ? (env.DEPLOY_HOOK_URL as string) : null;
    const last = Number((await getText(env.DB, "deploy_requested_at")) ?? "0");
    if (hook && now - last < DEPLOY_COOLDOWN_MS) return json(429, { error: "A rebuild was started less than a minute ago. Wait a moment, then publish again." });

    await markPublished(env.DB, draft.content, draft.rev);
    if (!hook) {
      return json(200, { ok: true, deployTriggered: false, message: "Saved as the published copy, but the automatic rebuild is not set up (DEPLOY_HOOK_URL). In Cloudflare, open your Pages project and press Retry/Create deployment.", status: await statusOf(env, draft.rev) });
    }
    try {
      const res = await fetch(hook, { method: "POST", signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`hook answered ${res.status}`);
    } catch (error) {
      console.error("deploy hook failed", error instanceof Error ? error.message : String(error));
      return json(502, { error: "Your content is saved as the published copy, but Cloudflare could not be asked to rebuild. Press Publish again in a minute.", status: await statusOf(env, draft.rev) });
    }
    await setText(env.DB, "deploy_requested_at", String(Date.now()));
    return json(200, { ok: true, deployTriggered: true, status: await statusOf(env, draft.rev) });
  }

  return json(404, { error: "Not found." });
}
