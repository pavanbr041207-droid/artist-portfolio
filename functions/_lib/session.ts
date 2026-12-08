// Login sessions: a signed cookie. The signature covers an expiry and a "session epoch" kept in the database,
// so "log out everywhere" (epoch + 1) cancels every cookie at once. Pure functions only (database parts are in auth.ts).
import { hmacSha256Hex, randomBytes, safeEqualText, toHex } from "./crypto.ts";

export const SESSION_HOURS = 8;

export function cookieName(request: Request): string {
  return new URL(request.url).protocol === "https:" ? "__Host-admin_session" : "admin_session";
}

export async function makeToken(secret: string, epoch: string, now: number): Promise<string> {
  const payload = `v2.${now + SESSION_HOURS * 3600 * 1000}.${epoch}.${toHex(randomBytes(8))}`;
  return `${payload}.${await hmacSha256Hex(secret, payload)}`;
}

export async function tokenValid(secret: string, epoch: string, token: string | undefined, now: number): Promise<boolean> {
  if (!token || secret.length < 32) return false;
  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== "v2") return false;
  const payload = parts.slice(0, 4).join(".");
  if (!(await safeEqualText(parts[4], await hmacSha256Hex(secret, payload)))) return false;
  const expires = Number(parts[1]);
  return Number.isFinite(expires) && expires > now && parts[2] === epoch;
}

export function setCookie(request: Request, token: string): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${cookieName(request)}=${token}; HttpOnly; SameSite=Strict; Path=/${secure}; Max-Age=${SESSION_HOURS * 3600}`;
}
export function clearCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${cookieName(request)}=; HttpOnly; SameSite=Strict; Path=/${secure}; Max-Age=0`;
}
