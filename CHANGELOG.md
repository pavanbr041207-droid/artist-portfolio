# CHANGELOG.md

## 0.0.1 - 2026-11-14 (S-001, unreleased, unverified build)
Added: Git repo, baseline commit; docs system; Next.js 15/React 19/Tailwind 3 shell (hand-written, not installed); CSS-variable design tokens (placeholder palette); reduced-motion CSS; basic security headers in next.config.mjs; i18n skeleton en/kn/hi with English fallback; 5 unit tests (node:test); CI workflow; .env.example (placeholders only).
Fixed during session: `npm test` script used directory arg, failed on Node 22 (MODULE_NOT_FOUND); changed to glob.
Limitations: nothing installed/built/linted; no features.

## 2026-11-14 - S-002a (branch feature/s-002a-main-prompt-update), docs only
Changed: docs/MAIN_MASTER_PROMPT.md. Added section 27.16 (branching, run scripts, end-of-session packaging, clone-vs-fork). Added cross-reference in Part B section 5 ZIP portability. Updated FINAL OPERATING DIRECTIVE end-of-session line. AGENTS.md: added delivery workflow pointer.
Not done: scripts/ folder, run.sh/run.cmd, npm run check/package (NOT implemented; need approval).

## 2026-11-14 - S-002a (branch feature/s-002a-main-prompt-update), scripts
Added: run.sh launcher; scripts/check.sh, first-push.sh, package.sh, secret-scan.sh; npm run check, npm run package; logs/ and packages/ Git-ignored. SETUP.md rewritten for macOS. AGENTS.md: command-delivery rule. Master prompt 27.16: status updated, macOS-first, command-delivery step.
Fixed during session: secret-scan flagged placeholder lines in .env.example (false positive); allowance added for that one file only, retested with a real-looking value (still caught).
Not done: package-lock.json commit (file not available in sandbox); "type":"module"; linter migration.

## 2026-11-15 - S-002b (branch feature/s-002b-dependency-security)
Added: package-lock.json (user's macOS install, reviewed). `overrides: {"postcss": "^8.5.10"}` in package.json.
Changed: scripts/check.sh: audit is WARN, not FAIL (does not block the start prompt); prints a note when package-lock.json is new or changed.
Docs: KNOWN_ISSUES, SECURITY, TESTING, TASKS, CURRENT_STATUS, DECISIONS (T-005), AI_AGENT_LOG.
Not verified: that the override clears the high vulnerability (needs npm install + audit on macOS).

## 2026-11-15 - S-002b repair (same branch)
Fixed: package.json override failed with EOVERRIDE on the user's Mac. Now devDependency postcss ^8.5.10 and overrides {"postcss": "$postcss"}. Reproduced and re-tested offline in the sandbox.
Still unverified: that npm install succeeds and the audit high is cleared (needs the user's Mac).
Known gap found: launcher option 3 on a fresh unzip. Not fixed here.

## 2026-11-15 - S-003 (branch feature/s-003-design-landing, from feature/s-002b-dependency-security)
Added: design tokens (muted darkened for AA contrast), system font stacks, `short` landscape-phone screen, safe-area padding, one-page landing (header with mobile menu, hero, 6 labelled placeholder works, about, services, contact note, footer), PlaceholderArt (CSS only), tx() text helper, 9 design tests, DESIGN_SYSTEM.md.
Changed: messages.ts (shell.* keys replaced by landing keys); tests/i18n.test.ts uses hero.title.
Not done: gallery pages, language selector, locale routing, any backend, real content.

## 2026-11-15 - S-004 (branch feature/s-004-public-pages, from feature/s-003-design-landing)
Added: pages /gallery, /gallery/[slug], /about, /achievements, /services, /contact, not-found; SiteShell frame in layout; HeaderNav, MobileNav (page links, current page marked), GalleryGrid (series filter), ArtworkCard, ArtworkDetail, PageHeader, Container; src/data/artworks.ts (8 placeholder works); sitemap.ts and robots.ts (site stays hidden); fade-in and card hover; 10 new tests (tests/pages.test.ts) and 1 changed.
Changed: landing sections link to the real pages; title template per page; messages.ts expanded.
Scripts: yes now accepted in any capitals (first-push, package, check); launcher option 3 explains when packages are missing.
Not done: contact/enquiry FORM (needs backend), language selector, real content, real photos.

## 2026-11-24 - S-005 (branch feature/s-005-admin-portal, from feature/s-004-public-pages)
Added: content layer (src/content/schema.ts, load.ts, content/site.json); local admin tool (tools/admin/*, tools/admin-ui/*) with works, series, site, about, achievements, services, contact editing and picture upload; scripts/publish.sh; launcher options 5 (admin) and 6 (publish); static-export build (`npm run build:static`, public/_headers); docs: docs/FREE_STACK.md, ADMIN_GUIDE.md, DEPLOYMENT.md rewritten; 33 new tests.
Changed: every public page reads its content from content/site.json; fixed wording moved to content; site name, hero text, About, Achievements, Services, Contact and "placeholder" labels are now editable; layout metadata and robots.txt follow the admin's search-engine switch; check.sh adds a static-export step.
Removed: src/data/artworks.ts (replaced by content).
Not done: deployment (needs the user's free Cloudflare account and approval), online admin, enquiry form, database.

## 2026-12-01 - S-006 (branch feature/s-006-launch-ready, from feature/s-005-admin-portal)
Added: launch readiness rules (src/content/launch.ts), `npm run launch-check`, `npm run live-check`, admin Launch tab, **Add many pictures**, share previews (Open Graph and Twitter cards from your content), favicon, canonical addresses on every page, launcher options 7 and 8 (9 is now Quit), POST /api/launch, go-live guide in DEPLOYMENT.md, 35 new tests.
Changed: layout metadata reads the featured picture and content; ADMIN_GUIDE, SETUP, SECURITY, TESTING updated.
Not done: deployment (needs your free Cloudflare account), enquiry form (S-007), Kannada/Hindi (S-008), online admin.

## S-007 (2026-12-08): online admin (code written, NOT tested)
- Added Cloudflare Functions backend (functions/), online admin screen (public/admin/), build sync (tools/sync-content.ts), secrets tool (npm run online:secrets), tests/online-admin.test.ts, DEPLOYMENT_ONLINE.md.
