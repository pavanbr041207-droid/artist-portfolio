// Responses and the safety checks every admin request passes first.
const BASE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Strict-Transport-Security": "max-age=31536000",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export function reply(status: number, body: BodyInit | null, type: string, extra: Record<string, string> = {}): Response {
  return new Response(body, { status, headers: { ...BASE_HEADERS, "Content-Type": type, ...extra } });
}
export function json(status: number, data: unknown, extra: Record<string, string> = {}): Response {
  return reply(status, JSON.stringify(data), "application/json; charset=utf-8", extra);
}

/**
 * Anything that changes data must come from our own admin page:
 *  - the X-Admin-Request header (a plain website cannot add it without our permission), and
 *  - an Origin equal to this site. Together with SameSite=Strict cookies this blocks cross-site requests.
 */
export function sameOriginWrite(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD") return true;
  if (request.headers.get("x-admin-request") !== "1") return false;
  const origin = request.headers.get("origin");
  if (origin === null || origin !== new URL(request.url).origin) return false;
  const site = request.headers.get("sec-fetch-site");
  return site === null || site === "same-origin";
}

/** Read a body but stop as soon as it is bigger than allowed. Returns null when too big. */
export async function readLimited(request: Request, max: number): Promise<Uint8Array | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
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

export async function readJson(request: Request, max: number): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const bytes = await readLimited(request, max);
  if (bytes === null) return { ok: false, status: 413, error: "That request is too large." };
  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, status: 400, error: "That request was not valid JSON." };
  }
}

export function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const piece of header.split(";")) {
    const i = piece.indexOf("=");
    if (i < 0) continue;
    out[piece.slice(0, i).trim()] = piece.slice(i + 1).trim();
  }
  return out;
}
