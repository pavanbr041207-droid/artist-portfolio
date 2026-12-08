# DEPLOYMENT.md  (updated 2026-12-01, S-006): going live for free

Status: NOT deployed. Nothing below has been done. Creating the account and the first deploy are yours (I cannot log in for you) and need your approval. Background and costs: docs/FREE_STACK.md.

## Step 0: be ready
1. `bash run.sh`, option 2. Every line in the SUMMARY must say PASS, **including `static-export`**. If it fails, send me the error text and stop here.
2. `bash run.sh`, option 5 (admin tool). Replace the placeholder works with real ones. Tip: use **Add many pictures** to drop in all your photos at once, then open each draft, give it a title, describe the picture, and tick Published.
3. In the admin tool, open the **Launch** tab and press **Check now**. Fix every item under "Fix before launch". The same list is available in the Terminal: `bash run.sh`, option 7.
4. Save, then publish: `bash run.sh`, option 6.

## Step 1: free Cloudflare account (once)
Create a free Cloudflare account. No card is needed for static hosting. Verify your email.

## Step 2: connect your repository (once)
1. Workers & Pages, Create, Pages, **Connect to Git**, choose `artist-webplaform`.
2. Production branch: `main`. (Merge your feature branch into `main` on GitHub first, with a Pull Request.)
3. Build command: `npm run build:static`    Build output directory: `out`
4. Environment variables (Production): `NODE_VERSION` = `22`  and  `NEXT_PUBLIC_SITE_URL` = `https://<your-project-name>.pages.dev` (you see the exact name on the project page; if unsure, deploy once, read the address, set the variable, then deploy again).
5. Save and Deploy. The first build takes a few minutes.

## Step 3: check the live site (every time you publish)
```
bash run.sh
```
Option 8, then paste your `https://<name>.pages.dev` address. It reads your live site like a visitor and a search engine would and tells you in plain words if something is wrong (missing title, wrong share preview, picture not loading, robots.txt contradicting your setting, localhost addresses, missing security headers). Fix every FAIL.

## Step 4: tell the world
Only when Launch says "No blockers" and the live check has no FAIL:
1. In the admin tool, Home & site: switch ON "Let search engines find the site". Save, publish.
2. Share your link. Try it in WhatsApp first: you should see your picture and title in the preview.

## Day to day
Admin tool (option 5) → Save → Publish (option 6) → wait about a minute → live check (option 8) if you changed something big.

## If something goes wrong
- **Build fails on Cloudflare:** open the failed deployment, copy the last 20 lines of the log, send them to me.
- **Wrong content went live:** `git revert` the last content commit and push, or in the Cloudflare dashboard switch back to an earlier deployment (check that button exists on your project).
- **Share preview shows localhost or no picture:** `NEXT_PUBLIC_SITE_URL` is missing or wrong. Fix the variable, redeploy, run the live check.
- **Custom domain:** costs money. Not needed. The free `.pages.dev` address works for life of the project.

## Security headers
`public/_headers` is deployed with the site (nosniff, no framing, strict referrer policy).
