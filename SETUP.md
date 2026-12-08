# SETUP.md  (macOS, MacBook Air)

Needs: Git, Node 22 or higher (npm included).

## Quick way (launcher)
```
bash run.sh
```
Menu: 1) push current branch (asks yes), 2) install and run all checks, 3) start site, 4) make ZIP + Git bundle, 5) quit.

## Or one command at a time
```
npm install
```
```
npm run check
```
```
npm run dev
```
Open http://localhost:3000. Stop with Ctrl + C.

## Scripts
- `scripts/check.sh` installs, then runs lint, typecheck, test, build, audit. PASS/FAIL summary. Full log in `logs/` (Git-ignored). Options: `SKIP_INSTALL=1`, `NO_PROMPT=1`.
- `scripts/first-push.sh` pushes the CURRENT branch only. Asks you to type yes. Never force-pushes.
- `scripts/package.sh` (`npm run package`) makes ZIP + Git bundle of the last commit into `packages/`. Runs the secret scan first.
- `scripts/secret-scan.sh` scans Git-tracked files for secret-like content.

## Rules
Unzip into a NEW folder. Keep the hidden `.git` folder. Never put real secrets in files that Git tracks. `.env.example` holds placeholders only.

## Admin tool and publishing (S-005)
```
bash run.sh
```
Option 5 starts the admin tool (http://127.0.0.1:3100, this computer only). Option 6 publishes your content changes. Full guide: ADMIN_GUIDE.md. Free hosting plan: docs/FREE_STACK.md and DEPLOYMENT.md.
The site's text and works now live in `content/site.json`; pictures in `public/uploads/`. Edit them with the admin tool, not by hand.

## Launcher options (2026-12-01)
1 push branch, 2 install and check, 3 start site, 4 make ZIP, 5 admin tool, 6 publish content, 7 launch checklist, 8 live check of your real address, 9 quit.
