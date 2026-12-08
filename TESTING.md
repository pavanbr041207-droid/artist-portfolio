# TESTING.md

## S-001 (2026-11-14) - actually executed
| Command | Result |
|---|---|
| `node --test --experimental-strip-types tests/` (first run) | FAIL: MODULE_NOT_FOUND. Root cause: Node 22 treats dir arg as module path |
| Fix: glob `"tests/*.test.ts"`; rerun | PASS 5/5 |
| `tsc --noEmit --ignoreConfig --strict` on i18n + tests only | PASS (exit 0) |
| JSON.parse of package.json, tsconfig.json | PASS |

## NOT RUN
npm install, next lint, full tsc (needs next/react types), next build, running app, browser/responsive/a11y tests, E2E, npm audit, CI workflow, reference-repo inspection.

## Untested functionality
App shell render, security headers, Tailwind pipeline, reduced-motion CSS.

## S-002a docs update (2026-11-14)
Docs-only change. `npm test` rerun: tests 5 pass 5 fail 0 . No new tests. Packaging verification: see session report.

## USER-VERIFIED on macOS (2026-11-14, MacBook Air, pasted output)
| Check | Result |
|---|---|
| npm install | worked |
| npm run lint | PASS, no ESLint warnings or errors (next lint deprecation notice) |
| npm run typecheck | PASS |
| npm test | PASS 5/5 (MODULE_TYPELESS_PACKAGE_JSON warning) |
| npm run build | PASS |
| npm run dev | page shows placeholder text |
| git ls-remote --heads origin | main 8fc1ed4; feature/s-002a-main-prompt-update 2f12550 |
| git status -sb | branch in sync with origin; package-lock.json untracked |

## S-002a, agent sandbox (2026-11-14)
| Check | Result |
|---|---|
| bash -n on all .sh | PASS |
| secret-scan on repo | PASS (after false-positive fix) |
| secret-scan negative test (tracked .env, leaked key, real-looking value in .env.example) | PASS: all three caught |
| check.sh PASS/FAIL logic (SKIP_INSTALL=1, NO_PROMPT=1) | PASS: test PASS; lint/typecheck/build/audit FAIL as expected (no node_modules, no network); summary and log file correct |
| package.sh (dogfooded, NO_PROMPT=1) | PASS: secret scan, bundle verifies, no node_modules/.next/.env in ZIP, AGENTS.md and run.sh present, Git history inside ZIP |
| run.sh menu (bad input, quit) and first-push.sh cancel path | PASS |
| run.sh, first-push.sh on macOS; real push | NOT RUN here |

## USER-VERIFIED on macOS (2026-11-15, commit b982c59, `bash run.sh` option 2)
| Step | Result |
|---|---|
| install | PASS: 355 packages added; 8 vulnerabilities reported (7 moderate, 1 high) |
| lint | PASS (next lint deprecation notice) |
| typecheck | PASS |
| test | PASS 5/5 (MODULE_TYPELESS_PACKAGE_JSON warning) |
| build | PASS: Next.js 15.5.29, 4 static pages |
| audit | FAIL (the 8 vulnerabilities). Not a script fault. |

## S-002b, agent sandbox (2026-11-15)
| Check | Result |
|---|---|
| package-lock.json inspection | lockfileVersion 3; 409 entries; all `resolved` hosts registry.npmjs.org; no credentials; nested next/postcss 8.4.31 confirmed; top-level postcss 8.5.33 |
| check.sh with stub npm: audit has issues, rest pass | PASS: WARN shown, exit 0, hint printed |
| check.sh with stub npm: lint fails | PASS: FAIL shown, exit 1 |
| check.sh with stub npm: audit clean | PASS: exit 0, no hint |
| check.sh with stub npm: install changes lock | PASS: lock NOTE printed |
| secret-scan, bash -n, npm test 5/5 | see package step in session report |
| Override effect on audit and build | NOT RUN here (network blocked). Needs the user's Mac |

## USER-VERIFIED on macOS (2026-11-15, commit 02def56, `bash run.sh` option 2)
| Step | Result |
|---|---|
| install | FAIL: `EOVERRIDE: Override for postcss@^8.4.0 conflicts with direct dependency` (agent error in package.json) |
| launcher option 3 on a fresh unzip | `next: command not found` (node_modules not installed; launcher gap) |

## S-002b repair, agent sandbox (2026-11-15)
| Check | Result |
|---|---|
| `npm install --package-lock-only --offline` with commit 02def56 package.json | Reproduced: EOVERRIDE |
| Same command after fix (devDependency ^8.5.10, override $postcss) | EOVERRIDE gone; stops at ENOTCACHED (network). Config valid; audit effect NOT verified |

## S-003 design and landing page, agent sandbox (2026-11-15)
| Check | Result |
|---|---|
| npm test | 14/14 pass (5 i18n + 9 design) |
| Mutation check: 7 deliberate breaks (misspelt text key, pale grey, dead link, opacity modifier, landscape rule, viewport, header stacking) | All caught by a failing test |
| Secret scan, esbuild compile of all 12 TSX files, partial tsc (non-JSX files) | Pass |
| Full tsc of React components | NOT RUN: @types/react unavailable in sandbox. User's Mac `typecheck` is the real test |
| Headless Chromium, 8 screens (phone portrait 390x844 and 360x640, phone landscape 844x390 and 667x375, tablet 768x1024 and 1024x768, laptop 1366x768, desktop 1440x900) | 0 issues: no sideways scroll, title on first screen, nav switches at 768px, touch targets >= 44px, no browser errors |
| Interaction run, phone portrait + phone landscape + laptop | 20/20: menu opens/closes, Escape closes, link closes menu and scrolls, skip link, one h1 and four h2, landmarks |
| Bugs found and fixed by these runs | brand link only 28px tall; menu opened UNDER the artwork on sideways phones (header lost its layer); art too tall on laptops |
| CAVEAT | Preview used the Tailwind 4 engine with the project's config; the project builds with Tailwind 3.4. Close, not identical. The user's `next build` and eyes are the authority |
| Real `next build`, lint, typecheck on macOS | NOT RUN here. Pending the user |

## S-004 public pages, agent sandbox (2026-11-15)
| Check | Result |
|---|---|
| npm test | 24/24 pass (5 i18n + 10 design + 9 pages) |
| Full crawl, headless Chromium: 8 pages x 8 screen sizes (phones portrait and landscape, tablets, laptop, desktop) | 64 combinations, 546 checks, 0 problems: no sideways scroll, no text off-screen, tap targets >= 44px, one h1 each and on the first screen, no browser errors, no stuck fade-in |
| Link crawl | 14 internal links, all open real pages, 0 dead |
| Interaction run (20 checks) | filter shows 3 of 8 and the right works; card opens artwork; previous/next and wrap-around; breadcrumb; skip link; phone menu opens, marks current page, opens About; reduced motion shows content at once |
| 404 | unknown address shows "Page not found" |
| Crawler deliberately broken 3 ways | dead menu link: caught (named). Footer links lose 44px: caught (24 problems). Grid wider than a phone: MISSED at first, then caught after fix |
| Script fixes | YES / " Yes " push to a stand-in remote; "yeah" and "no" push nothing; option 3 shows guidance with no packages and starts with them; check.sh accepts YES; package.sh accepts YES |
| Full tsc of React components | NOT RUN (React types missing here). User's Mac `typecheck` is the real test |
| CAVEAT | Preview engine is Tailwind 4; project builds with 3.4. Next's own routing is replaced by a small stand-in; the user's `next build` is the authority |
| Honest correction | The S-003 "no sideways scroll" check compared content to the browser's own viewport. On phone emulation the browser widens that viewport when content overflows, so phone-width overflow could have gone unseen. Fixed in S-004 and the landing page re-checked at all sizes: clean. S-003 looked right on the user's Mac. |
| Real next build, lint, typecheck on macOS | NOT RUN here. Pending the user |

## USER-VERIFIED on macOS: S-004 (commit 9b53106, `bash run.sh` option 2, 2026-11-17)
install PASS, lint PASS, typecheck PASS, tests 24/24, build PASS (19 static pages incl. 8 artwork pages, robots.txt, sitemap.xml), audit PASS (no high or critical; 6 moderate, dev tools only), dev server started on port 3000.

## S-005 admin tool and content layer, agent sandbox (2026-11-24)
| Check | Result |
|---|---|
| npm test | 58/58 pass: 5 i18n, 10 design, 9 pages, 16 content, 18 admin |
| Deliberate breaks of the admin protections (host check, CSRF header, origin check, login required, picture signature check, size limit in two layers, upload-name pattern, wrong-password lock, password compare, session expiry, HttpOnly cookie, content validation, CSP) | 13 of 13 caught. Two were missed at first (size limit hidden by a second layer; name pattern needed a real odd-named file); tests added, both now caught |
| Real admin server + real Chromium, 30 steps | login (wrong and right), edit site text, add a work with a 4.2 MB PNG (shrunk to WebP in the browser), alt text required, reorder, delete, About + portrait, achievements, services, contact, series rename, reload keeps session and data, replace picture then clean unused files, fake picture refused, CSRF refused, fake Host refused, API closed when logged out, cookie HttpOnly + Strict, page script cannot read the cookie, logout. 30/30 |
| Public pages built from what the admin saved | 21 page/screen combinations (7 pages x phone portrait, phone landscape, laptop) with real pictures: no sideways scroll, no broken image, alt text on every image, tap sizes, one h1. Plus 17 content checks: new site name, title, intro, placeholder labels gone, uploaded picture in hero and featured grid, renamed series, paragraphs, alt text, achievement shown, mailto link, deleted work has no page. All pass |
| Regression crawl on the default content (8 pages x 3 sizes, 14 links) | 0 problems |
| Launcher and scripts | publish.sh: nothing-to-publish, "no" cancels, " YES " commits and pushes to a stand-in remote, broken content stops with a clear message and no commit. run.sh options 3, 5 and bad input checked |
| Admin screen on a phone | no sideways scroll |
| Types | admin tool and content layer type-check clean under strict TypeScript. Components not type-checked here (React/Next types missing). The user's `typecheck` is the real test |
| NOT RUN here | `next build`, `npm run build:static` (static export), lint, Cloudflare. The new "static-export" step in check.sh will run them on the user's Mac |
| CAVEATS | Preview engine is Tailwind 4 and a router stand-in; the project uses Tailwind 3.4 and real Next.js |

## S-006 launch readiness, agent sandbox (2026-12-01)
| Check | Result |
|---|---|
| npm test | 98/98 pass: 5 i18n, 10 design, 14 pages, 16 content, 20 admin, 5 scripts, 8 launch rules, 20 live check |
| Deliberate breaks of the new code (6 launch rules, 9 live-check rules, launch endpoint login) | 16 of 16 caught |
| Live checker against a mock website | healthy site (hidden and open): 0 fails, 0 warnings, 40+ passes. 15 deliberate faults each reported correctly: no title, two main headings, no language, wrong canonical, robots contradicting the setting, sitemap of another site, missing picture, picture served as a page, page down (500), placeholder label still live, noindex while indexing is on, should-be-hidden but not, missing security headers, huge picture, 404 page answering 200 |
| Real admin server + real Chromium | login; **add many pictures**: 2 real pictures became hidden drafts, shrunk from about 4 MB to WebP, fake file reported and skipped; **Launch tab**: lists blockers in plain words, hidden drafts not nagged, "Go to" jumps tabs, checking changes nothing on disk, works on UNSAVED edits, marks an old result "Out of date", shows "No blockers. You can launch." for finished content while still listing warnings. 0 failures |
| Bug found by the browser run | the Launch tab kept showing an old result after edits with no warning. Fixed ("Out of date" note) and re-tested |
| A hollow check of mine | one browser assertion was `true` without testing anything. Replaced by a real one before the run |
| Types | admin tool, content layer, launch and live-check code type-check clean under strict TypeScript |
| NOT RUN here | `next build`, `npm run build:static`, lint (Next.js is not installed in the sandbox); the live checker against a real Next.js site; Cloudflare |
| Public pages in a browser | NOT re-run in S-006: the sandbox was reset and the preview tooling was lost. The public components are unchanged since S-005 (which was browser-verified); only metadata and a favicon were added, which a preview cannot show |
