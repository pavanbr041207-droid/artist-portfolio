# DECISIONS.md  (technical decisions; product/business decisions live in PRODUCT_DECISIONS.md)

## T-001 Test runner for S-001: Node built-in `node:test` with `--experimental-strip-types`
Why: npm registry blocked, so Vitest/Playwright could not be installed; needed real executable tests now.
Alternatives: Vitest (planned in proposal), Jest. Consequence: deviates from S-001 proposal wording ("Vitest/Playwright"). Vitest/Playwright (E2E) deferred. Revisit when network available. Requires Node >= 22.6.

## T-002 Tailwind 3.4 (not 4) for S-001
Why: classic `tailwind.config.ts` + CSS variable tokens, simpler. Unverified until installed.

## T-003 Next.js stack retained as PREFERENCE only
Stack not yet approved by user (D-002). Shell contains no Supabase/Cloudinary/Resend code.

## T-004 Fallback instead of invented translations
Kannada/Hindi message maps empty; `t()` returns English + `isFallback` flag. Matches 27.1 rule.

## T-005 postcss override instead of upgrading Next (S-002b)
Why: audit's own fix path (`npm audit fix --force`) jumps Next to a new major version (breaking). Next pins PostCSS 8.4.31 inside itself; an npm override to `^8.5.10` stays in the same major.
Alternatives: wait for a Next release with patched PostCSS; upgrade Next major; accept the finding.
Consequence: override is a workaround; remove when Next ships a patched PostCSS. Unverified until audited on macOS.

## T-006 audit is WARN in check.sh (S-002b)
Why: a dependency advisory should not hide that build, lint and tests passed, nor block starting the dev site. Deploy and CI gates must still block on high/critical.

## T-005 correction (2026-11-15)
The first override (`postcss: ^8.5.10` while the direct dependency stayed `^8.4.0`) failed on the user's Mac: `npm error code EOVERRIDE ... conflicts with direct dependency`. Reproduced in the sandbox with `npm install --package-lock-only --offline`. Corrected: direct devDependency `^8.5.10` and override `$postcss` (a reference to the direct dependency). Lesson: reproduce npm config errors in the sandbox before shipping.

## T-007 Landscape phones get their own screen rule (S-003)
Tailwind's width breakpoints cannot tell a sideways phone (wide, 360px tall) from a small laptop. A custom raw screen `short` = (max-height: 500px) and (orientation: landscape) handles it. Alternative: only use width breakpoints (hero would overflow on sideways phones).

## T-008 One-page landing with in-page anchors only (S-003)
No links to pages that do not exist yet, so no 404s. Real pages come in S-004 and S-005.

## T-009 Placeholder artwork drawn in CSS (S-003)
No image files, so no licensing question and no invented artwork. Replace with real artworks from the artist.

## T-010 Gallery filter lives in the page, not the address bar (S-004)
Buttons filter in the browser, so the page stays static. Trade-off: a filtered view cannot be shared as a link. Can move to `?series=` later when the database arrives.

## T-011 Header, footer and skip link live in layout.tsx via SiteShell (S-004)
One frame for every page, so no page can forget it. The sandbox preview imports SiteShell directly.

## T-012 Site stays hidden from search engines (S-004)
robots.ts disallows all and the layout says noindex; a test keeps the two in step. Sitemap exists but is not announced. Flip both at launch.

## T-013 Content is files in Git (S-005, 2026-11-24)
`content/site.json` and `public/uploads/` are the source of truth. Git history = free backup. No database to pause, expire or pay for. Rejected: Supabase now (pauses after 7 idle days, no backups on free), Decap CMS (needs a separate login proxy), Vercel/Netlify (commercial-use rule / credits).

## T-014 Admin is a separate local tool, not part of the website (S-005)
A Node program on 127.0.0.1 with a plain-JavaScript screen. It can never be reached from the internet, so "admin not for everyone" holds by design. Rejected: admin pages inside Next.js (would ship in the public build and break a static export).

## T-015 Public site is a static export on Cloudflare Pages (S-005)
`STATIC_EXPORT=1` switches Next.js to `output: export`. Normal `npm run build` stays as before. Unverified on macOS until the new "static-export" check step runs.

## T-016 TypeScript tools run with Node's type stripping (S-005)
No extra packages, no lock-file change. Needs Node 22.6 or newer (the project already requires 22+). Only erasable TypeScript is used.

## T-017 Pictures are shrunk in the browser and verified on the server (S-005)
Browser: max 1600 px, WebP. Server: checks the real file signature, 2 MB cap, random names.

## T-018 Launch readiness is a list of plain rules, not a score (2026-12-01)
Blockers, warnings and notes with a place to fix each. Rationale: the artist is not technical; a list with "Go to Works" beats a percentage. Hidden works are never checked (drafts are allowed to be unfinished).

## T-019 The live checker accepts localhost only when you check localhost (2026-12-01)
A localhost address in a page is a mistake on a public site and normal on your own computer. Found by the first test run.

## T-020 WIP backups to the outputs folder (2026-12-01)
A sandbox reset wiped uncommitted S-006 work. Rule from now on: commit after each chunk and save a bundle to /mnt/user-data/outputs/wip/ (deleted at the end of the session).
