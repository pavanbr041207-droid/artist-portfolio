// /api/export/*: read-only, for the site build only. The build sends EXPORT_TOKEN; nobody else can read this.
import { safeEqualText } from "../../_lib/crypto.ts";
import { ensureReady, getImage, getPublished } from "../../_lib/db.ts";
import { json, reply } from "../../_lib/http.ts";
import { IMAGE_FILE, blobToBytes } from "../../_lib/images.ts";
import type { Ctx } from "../../_lib/types.ts";

export async function onRequest(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  try {
    // not switched on -> looks like it does not exist
    if (!env.DB || !env.EXPORT_TOKEN || env.EXPORT_TOKEN.length < 32) return json(404, { error: "Not found." });
    if (request.method !== "GET") return json(405, { error: "GET only." }, { Allow: "GET" });
    const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!(await safeEqualText(given, env.EXPORT_TOKEN))) return json(401, { error: "Not allowed." });
    await ensureReady(env.DB);

    const path = new URL(request.url).pathname.replace(/^\/api\/export/, "").replace(/\/+$/, "");
    if (path === "/content") {
      const pub = await getPublished(env.DB);
      return json(200, { content: pub.content, revision: pub.rev, publishedAt: pub.updatedAt });
    }
    if (path.startsWith("/image/")) {
      const file = path.slice("/image/".length);
      if (!IMAGE_FILE.test(file)) return json(404, { error: "Not found." });
      const row = await getImage(env.DB, file.split(".")[0]);
      const bytes = row ? blobToBytes(row.data) : null;
      if (!row || !bytes) return json(404, { error: "Not found." });
      return reply(200, bytes as unknown as BodyInit, row.mime);
    }
    return json(404, { error: "Not found." });
  } catch (error) {
    console.error("export error", error instanceof Error ? error.message : String(error));
    return json(500, { error: "Server error." });
  }
}
