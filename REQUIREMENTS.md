# REQUIREMENTS.md  (V1 traceability; status = evidence only)
V1 scope itself is AWAITING USER APPROVAL (D-001). Rows are PROPOSED, not approved.

| ID | Requirement | Decision | Module | Evidence | Status |
|---|---|---|---|---|---|
| R-I18N-01 | EN/KN/HI support with visible selector, fallback not invention | D-001 | src/lib/i18n | tests/i18n.test.ts (5 pass); selector NOT built | PARTIAL, PROPOSED |
| R-A11Y-01 | Reduced-motion support | D-001 | globals.css | CSS written, not browser-tested | UNVERIFIED |
| R-SEC-01 | Secure headers | D-001 | next.config.mjs | written, not run | UNVERIFIED |
| R-PUB-01..n | Landing, gallery, detail, about, achievements, services, contact, SEO | D-001 | - | none | NOT STARTED |
| R-ADM-01..n | Admin auth + modules | D-001, D-002 | - | none | NOT STARTED |
| R-COM-01..n | Commission form, uploads, token tracking, quotes | D-001, D-004 | - | none | NOT STARTED |
| R-RESP-01 | Works on laptop and phone, portrait and landscape | D-001 | globals.css, tailwind.config.ts, components | 8 screen sizes checked in headless Chromium (sandbox, Tailwind 4 preview); Mac check pending | SANDBOX-TESTED |
| R-A11Y-02 | Text contrast AA 4.5:1 | D-001 | globals.css | tests/design.test.ts (user's Mac run pending) | TESTED (agent) |
| R-A11Y-03 | Keyboard: skip link, focus, menu Escape | D-001 | page.tsx, MobileNav.tsx | Chromium interaction run: 20 checks pass | SANDBOX-TESTED |
| R-PUB-01 | Landing page (placeholder content only) | D-001 | src/app, src/components | screenshots reviewed by agent; user review pending | PARTIAL |
| R-PUB-02 | Gallery with series filter | D-001 | gallery/page.tsx, GalleryGrid.tsx | crawler: filter counts and pressed states, 8 sizes | SANDBOX-TESTED |
| R-PUB-03 | Artwork page, previous/next, 404 for unknown | D-001 | gallery/[slug], ArtworkDetail.tsx | crawler + tests/pages.test.ts | SANDBOX-TESTED |
| R-PUB-04 | About, Achievements, Services, Contact pages (placeholders) | D-001 | src/app/* | crawler 8 pages x 8 sizes | SANDBOX-TESTED; contact FORM not built (needs backend) |
| R-NAV-01 | Menu, footer, current-page marker, no dead links | D-001 | HeaderNav, MobileNav, SiteFooter | 14 internal links crawled, 0 dead; tests/pages.test.ts | SANDBOX-TESTED |
| R-SEO-01 | Sitemap + robots (hidden until launch) | D-001 | sitemap.ts, robots.ts | tests/pages.test.ts | TESTED (agent) |
| R-ADM-01 | Artist edits works, pictures, About, Achievements, Services, Contact and site text without code | D-001, D-002 | tools/admin, tools/admin-ui | real-browser run: 30 checks; saved content shown on the public pages (21 checks) | SANDBOX-TESTED; user Mac run pending |
| R-ADM-02 | Admin not available to everyone | D-002 | tools/admin | 58 tests incl. 13 deliberate breaks all caught; runs only on 127.0.0.1 | SANDBOX-TESTED |
| R-CMS-01 | Every page reads its content from one validated file | D-002 | src/content | tests/content.test.ts (16) | SANDBOX-TESTED |
| R-DEPLOY-01 | Free static deployment | D-002, D-003 | next.config.mjs, public/_headers, build:static | check.sh "static-export" step | UNVERIFIED (needs the user's Mac) |
| R-LAUNCH-01 | Cannot launch by accident with placeholder content | D-001 | launch.ts, admin Launch tab | 8 rule tests + 6 breaks caught + browser run | SANDBOX-TESTED |
| R-LAUNCH-02 | Live site can be checked from outside | D-002 | tools/live-check.ts | 20 tests incl. 15 faults + 9 breaks caught | SANDBOX-TESTED (mock site only) |
| R-SEO-02 | Share previews, canonical addresses, favicon | D-001 | layout.tsx, pages, icon.svg | static tests; live check inspects them | UNVERIFIED in a real build |
| R-ADM-03 | Add many pictures at once | D-002 | admin.js | browser run | SANDBOX-TESTED |
