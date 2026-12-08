# SECURITY.md
## Current (S-001)
- No secrets in repo; `.env*` ignored except `.env.example`.
- Basic headers in next.config.mjs (written, unverified). X-Powered-By off.
- Site marked noindex until content approved.
## Not yet implemented
Auth/RBAC, RLS, rate limiting, upload validation, CSRF, CSP, audit log, tracking-token lifecycle, incident playbook (27.12), dependency audit.
## Review checklist (each future session)
Secrets scan, server-side authz, input validation, upload limits, private storage, safe errors, `npm audit`.

## Dependency security (2026-11-15, S-002b)
- npm audit on the user's Mac: 8 vulnerabilities (1 high, 7 moderate). See KNOWN_ISSUES.md item 1.
- Cause of the high: Next.js bundles its own PostCSS 8.4.31. Advisory GHSA-qx2v-qp2m-jg93 (XSS via unescaped `</style>` in CSS output) is fixed from PostCSS 8.5.10; the user's audit shows a related high range up to 8.5.22, so the override targets the newest 8.x (direct devDependency postcss ^8.5.10, override `$postcss`).
- Fix applied (unverified): npm `overrides` `{"postcss": "$postcss"}` with direct devDependency `^8.5.10` (same major, non-breaking). npm requires an override to match the direct dependency, so a different range fails with EOVERRIDE. Lock shows top-level PostCSS 8.5.33 already.
- Practical risk today (agent's reading, not an exploit test): low. The site builds only its own CSS; no visitor CSS is processed.
- Rules: never run `npm audit fix --force` without approval. package-lock.json reviewed: all 408 downloads from registry.npmjs.org, no credentials.
- check.sh shows audit as WARN. A deploy gate must block on high/critical before any launch.

## Admin tool (S-005, 2026-11-24)
Where it runs: your own laptop only. It is NOT part of the website and is never deployed, so it has no internet attack surface. The public site is static files: no login, no database, no server code.
Protections (each has a test that fails if it is removed; 13 deliberate breaks were all caught):
- Listens on 127.0.0.1 only; refuses any Host header that is not this computer and our port (blocks DNS-rebinding).
- Password from `.env.local` (created randomly on first run, file mode 600, git-ignored); constant-time comparison; 5 wrong tries lock the login for 10 minutes.
- Signed session cookie: HttpOnly, SameSite=Strict, 8 hours, new secret at every start.
- Every change needs the `X-Admin-Request` header and a matching Origin (blocks other websites acting for you).
- Strict Content-Security-Policy (no inline or external scripts), no framing, no caching of data.
- Uploads: only WebP, JPEG and PNG by real file signature, max 2 MB, random file names, never the uploaded name; SVG and everything else refused. Pictures are shrunk in the browser first.
- Content is validated and cleaned before it is saved (length limits, control characters removed, picture addresses must be our own uploads, alt text required). Text is always shown as text by React, never as HTML.
- File writes are atomic (temp file then rename).
Not protected against: someone who already controls your laptop, or who reads `.env.local`. Keep the laptop locked and updated.

## S-006 (2026-12-01)
- The live checker (`npm run live-check`) only READS your public website (GET requests) and never sends passwords or changes anything.
- The launch endpoint (`POST /api/launch`) needs the login and the admin header like every other change request; it validates the content and writes nothing.
- Share previews use only content you already publish. The favicon is a plain SVG without scripts (tested).
- A wrong `NEXT_PUBLIC_SITE_URL` cannot break the build; the live check reports it.
