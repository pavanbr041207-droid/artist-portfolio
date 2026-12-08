// All database work. Three tables: site_state (draft + published content), images, login_attempts.
import { DEFAULT_CONTENT, validateContent } from "../../src/content/schema.ts";
import type { SiteContent } from "../../src/content/schema.ts";
import seedJson from "../../content/site.json";
import type { D1Database } from "./types.ts";

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS site_state (key TEXT PRIMARY KEY, value TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes INTEGER NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts (ip, at)",
];

export const MAX_IMAGES = 1000;

let ready: Promise<void> | null = null;

/** Creates the tables on first use and puts the content from content/site.json in as the starting draft and published copy. */
export function ensureReady(db: D1Database): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await db.batch(SCHEMA.map((q) => db.prepare(q)));
      const checked = validateContent(seedJson);
      const seed = JSON.stringify(checked.ok ? checked.value : DEFAULT_CONTENT);
      const now = Date.now();
      await db.batch([
        db.prepare("INSERT OR IGNORE INTO site_state (key, value, rev, updated_at) VALUES ('draft', ?1, 1, ?2)").bind(seed, now),
        db.prepare("INSERT OR IGNORE INTO site_state (key, value, rev, updated_at) VALUES ('published', ?1, 1, ?2)").bind(seed, now),
        db.prepare("INSERT OR IGNORE INTO site_state (key, value, rev, updated_at) VALUES ('session_epoch', '1', 0, ?1)").bind(now),
      ]);
    })().catch((e) => {
      ready = null; // try again next request
      throw e;
    });
  }
  return ready;
}

type Row = { value: string; rev: number; updated_at: number };

export async function getRow(db: D1Database, key: string): Promise<Row | null> {
  return db.prepare("SELECT value, rev, updated_at FROM site_state WHERE key = ?1").bind(key).first<Row>();
}

export async function getText(db: D1Database, key: string): Promise<string | null> {
  return (await getRow(db, key))?.value ?? null;
}

export async function setText(db: D1Database, key: string, value: string): Promise<void> {
  await db.prepare("INSERT INTO site_state (key, value, rev, updated_at) VALUES (?1, ?2, 0, ?3) ON CONFLICT(key) DO UPDATE SET value = ?2, updated_at = ?3").bind(key, value, Date.now()).run();
}

export type Stored = { content: SiteContent; rev: number; updatedAt: number };

function parseStored(row: Row | null): Stored {
  if (!row) throw new Error("Content is missing in the database.");
  const checked = validateContent(JSON.parse(row.value));
  if (!checked.ok) throw new Error("Stored content is not valid: " + checked.errors.join("; "));
  return { content: checked.value, rev: row.rev, updatedAt: row.updated_at };
}

export async function getDraft(db: D1Database): Promise<Stored> {
  return parseStored(await getRow(db, "draft"));
}
export async function getPublished(db: D1Database): Promise<Stored> {
  return parseStored(await getRow(db, "published"));
}

/** Save only if nobody saved in between (compare-and-set on the revision). Returns the new revision, or null on conflict. */
export async function saveDraft(db: D1Database, content: SiteContent, baseRev: number): Promise<number | null> {
  const res = await db
    .prepare("UPDATE site_state SET value = ?1, rev = rev + 1, updated_at = ?2 WHERE key = 'draft' AND rev = ?3")
    .bind(JSON.stringify(content), Date.now(), baseRev)
    .run();
  if ((res.meta?.changes ?? 0) !== 1) return null;
  return baseRev + 1;
}

export async function markPublished(db: D1Database, content: SiteContent, rev: number): Promise<void> {
  await db
    .prepare("UPDATE site_state SET value = ?1, rev = ?2, updated_at = ?3 WHERE key = 'published'")
    .bind(JSON.stringify(content), rev, Date.now())
    .run();
}

// ---------- pictures ----------
export async function imageCount(db: D1Database): Promise<number> {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM images").first<{ n: number }>();
  return r?.n ?? 0;
}
export async function putImage(db: D1Database, name: string, mime: string, bytes: Uint8Array): Promise<void> {
  const id = name.split(".")[0];
  const copy = bytes.slice().buffer; // exact bytes, no shared buffer
  await db.prepare("INSERT OR IGNORE INTO images (id, mime, bytes, data, created_at) VALUES (?1, ?2, ?3, ?4, ?5)").bind(id, mime, bytes.length, copy, Date.now()).run();
}
export async function getImage(db: D1Database, id: string): Promise<{ mime: string; data: unknown } | null> {
  return db.prepare("SELECT mime, data FROM images WHERE id = ?1").bind(id).first<{ mime: string; data: unknown }>();
}
export async function allImageNames(db: D1Database): Promise<string[]> {
  const r = await db.prepare("SELECT id, mime FROM images").all<{ id: string; mime: string }>();
  const ext: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
  return (r.results ?? []).map((x) => `${x.id}.${ext[x.mime] ?? "webp"}`);
}
export async function deleteImage(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM images WHERE id = ?1").bind(id).run();
}

// ---------- login attempts ----------
const WINDOW_MS = 10 * 60 * 1000;
export const MAX_FAILS_PER_IP = 5;
export const MAX_FAILS_ALL = 40;

export async function loginAllowed(db: D1Database, ip: string, now: number): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const since = now - WINDOW_MS;
  const mine = await db.prepare("SELECT COUNT(*) AS n, MIN(at) AS oldest FROM login_attempts WHERE ip = ?1 AND at > ?2").bind(ip, since).first<{ n: number; oldest: number | null }>();
  if ((mine?.n ?? 0) >= MAX_FAILS_PER_IP) return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(((mine?.oldest ?? now) + WINDOW_MS - now) / 1000)) };
  const all = await db.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE at > ?1").bind(since).first<{ n: number }>();
  if ((all?.n ?? 0) >= MAX_FAILS_ALL) return { allowed: false, retryAfterSec: 60 };
  return { allowed: true, retryAfterSec: 0 };
}
export async function recordFail(db: D1Database, ip: string, now: number): Promise<void> {
  await db.batch([
    db.prepare("INSERT INTO login_attempts (ip, at) VALUES (?1, ?2)").bind(ip, now),
    db.prepare("DELETE FROM login_attempts WHERE at < ?1").bind(now - 24 * 3600 * 1000),
  ]);
}
export async function clearFails(db: D1Database, ip: string): Promise<void> {
  await db.prepare("DELETE FROM login_attempts WHERE ip = ?1").bind(ip).run();
}
