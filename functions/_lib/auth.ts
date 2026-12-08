// Session checks that need the database.
import { getText, setText } from "./db.ts";
import { parseCookies } from "./http.ts";
import { cookieName, tokenValid } from "./session.ts";
import type { D1Database } from "./types.ts";

export async function currentEpoch(db: D1Database): Promise<string> {
  return (await getText(db, "session_epoch")) ?? "1";
}

export async function isLoggedIn(db: D1Database, secret: string, request: Request, now: number): Promise<boolean> {
  const token = parseCookies(request.headers.get("cookie"))[cookieName(request)];
  if (!token) return false;
  return tokenValid(secret, await currentEpoch(db), token, now);
}

export async function logoutEverywhere(db: D1Database): Promise<void> {
  const next = String(Number(await currentEpoch(db)) + 1);
  await setText(db, "session_epoch", next);
}
