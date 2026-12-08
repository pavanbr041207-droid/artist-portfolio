// Login for the admin tool: password check, signed session cookie, and a limit on wrong guesses.
// Uses only Node's built-in crypto. No imports from the site, so tests can load it directly.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Compare two strings in constant time (the time taken does not reveal how many characters matched). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function makeSecret(): Buffer {
  return randomBytes(32);
}

/** A session value looks like v1.<expiry ms>.<random>.<signature>. Only this program can sign it. */
export function signSession(secret: Buffer, ttlMs: number, now: number = Date.now()): string {
  const payload = `v1.${now + ttlMs}.${randomBytes(8).toString("hex")}`;
  const mac = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${mac}`;
}

export function verifySession(secret: Buffer, token: string | undefined, now: number = Date.now()): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const payload = parts.slice(0, 3).join(".");
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  if (!safeEqual(parts[3], expected)) return false;
  const expires = Number(parts[1]);
  return Number.isFinite(expires) && expires > now;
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

/** Allows a few wrong passwords, then locks that visitor out for a while. */
export class LoginLimiter {
  max: number;
  windowMs: number;
  fails: Map<string, number[]>;

  constructor(max: number, windowMs: number) {
    this.max = max;
    this.windowMs = windowMs;
    this.fails = new Map();
  }

  private recent(key: string, now: number): number[] {
    const list = (this.fails.get(key) ?? []).filter((t) => now - t < this.windowMs);
    this.fails.set(key, list);
    return list;
  }

  check(key: string, now: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const list = this.recent(key, now);
    if (list.length < this.max) return { allowed: true, retryAfterSec: 0 };
    return { allowed: false, retryAfterSec: Math.ceil((list[0] + this.windowMs - now) / 1000) };
  }

  fail(key: string, now: number = Date.now()): void {
    this.recent(key, now).push(now);
  }

  success(key: string): void {
    this.fails.delete(key);
  }
}
