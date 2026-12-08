// Minimal shapes of the Cloudflare pieces we use, so the project type-checks without extra packages.
export interface D1Meta { changes?: number }
export interface D1Result<T = unknown> { results?: T[]; success: boolean; meta?: D1Meta }
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = unknown>(): Promise<D1Result<T>>;
}
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

/** Settings the host gives the functions. Secrets are set in the Cloudflare dashboard, never in Git. */
export type Env = {
  DB: D1Database;
  ADMIN_PASSWORD_HASH: string; // made by `npm run online:secrets`
  SESSION_SECRET: string; // random, at least 32 characters
  TOTP_SECRET?: string; // optional second step (authenticator app), base32
  EXPORT_TOKEN?: string; // lets the site build read the published content
  DEPLOY_HOOK_URL?: string; // Cloudflare Pages deploy hook, used by the Publish button
};

export type Ctx = { request: Request; env: Env };
