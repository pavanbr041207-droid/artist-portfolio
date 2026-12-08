# DEPLOYMENT_ONLINE.md: online admin on Cloudflare, free, no card

Status: CODE WRITTEN, NOT TESTED, NOT DEPLOYED (S-007).

## How it works (short)
- Public site = plain static files (fast, safe, free).
- `/admin` = private screen. Log in, edit works / pictures / about / achievements / services / contact. **Save** keeps a private draft in a Cloudflare D1 database. **Publish to the website** copies the draft to the "published" slot and asks Cloudflare to rebuild. The build (`npm run build:cloudflare`) pulls the published content and pictures, then builds the static site.
- Visitors can never reach the draft, the admin API or any secret. `/api/export` needs a secret token and exists only for the build.

## Security built in
Password stored as PBKDF2 hash only (never plain). Optional authenticator-app code (TOTP, one use each). 5 wrong tries per visitor / 10 min, 40 total. Signed HttpOnly + Secure + SameSite=Strict session cookie, 8 h, "Log out everywhere" button. Writes need our own page (custom header + same Origin). Strict CSP on the admin page. Pictures checked by real bytes (WebP/JPEG/PNG only, 1.5 MB max). Two-tab overwrite is blocked (revision check). Admin and API are `noindex`. No secrets in Git.

## Steps (all free)
1. Push this project to GitHub (run.sh option 1 / 6). Merge to `main`.
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git. Build command `npm run build:cloudflare`, output `out`. Variables (Production): `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://<project>.pages.dev`. Do NOT set `SYNC_URL` yet. Deploy once (static content from Git).
3. Storage & Databases > D1 > Create database, name `artist-portfolio`. (Tables are created automatically on first request.)
4. Pages project > Settings > Bindings > Add > D1 database. Variable name **`DB`**, choose `artist-portfolio`. Apply to Production.
5. On your laptop: `npm run online:secrets`. Paste each line into Pages > Settings > Variables and secrets as type **Secret** (Production): `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `EXPORT_TOKEN`, `TOTP_SECRET`. Add the TOTP secret to an authenticator app.
6. Pages > Settings > Builds > Deploy hooks > Add hook (branch `main`). Copy the URL. Add as Secret `DEPLOY_HOOK_URL`.
7. Add variable `SYNC_URL=https://<project>.pages.dev` (Production; also in Preview if you use it). `EXPORT_TOKEN` must be available to the build: add it as a normal "Variable" too if the build log says it is missing (secrets may not reach builds).
8. Redeploy (Deployments > Retry). Open `https://<project>.pages.dev/admin`, log in.
9. Edit, Save, Publish. After 1 to 3 minutes the public site changes. Run `bash run.sh` option 8 (live check).

## Local try-out (optional)
`npx wrangler d1 create artist-portfolio` is NOT needed locally. Create `.dev.vars` (gitignored by `.env.*`? add it to .gitignore yourself) with the same names as step 5, then `npm run online:dev`.

## Troubleshooting
- Admin says "not set up": a secret is missing, or `SESSION_SECRET` < 32 chars, or D1 binding name is not exactly `DB`.
- Build stops with `sync-content: ...`: SYNC_URL / EXPORT_TOKEN wrong or function not deployed yet. Live site stays on its last good version.
- Publish says rebuild not started: `DEPLOY_HOOK_URL` missing or not a Cloudflare Pages hook URL.
- Locked out (too many tries): wait 10 minutes. Lost password: run `npm run online:secrets` again, replace `ADMIN_PASSWORD_HASH`, then (in D1 Console) `UPDATE site_state SET value='99' WHERE key='session_epoch';` to end old sessions.

## Free limits to know
D1 5 GB, 5 M reads/day. Pages builds 500/month (Publish has a 60 s cooldown). Functions 100 k requests/day. Pictures live in D1 (about 1.5 MB max each, usually 100 to 400 KB).
