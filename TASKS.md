# TASKS.md
| ID | Task | Status | Depends |
|---|---|---|---|
| T1 | Git repo + baseline | DONE | - |
| T2 | Docs system | DONE (placeholders flagged) | - |
| T3 | Next/Tailwind shell | WRITTEN, UNVERIFIED | network |
| T4 | Lint/typecheck/test tooling | PARTIAL (tests ok; lint/tsc full unrun) | network |
| T5 | i18n skeleton | DONE + tested | - |
| T6 | CI workflow | WRITTEN, UNRUN | GitHub remote |
| T7 | Inspect reference repos + licences | BLOCKED (network) | network |
| T8 | User approvals D-001..D-005 | AWAITING USER | - |
| T9 | Verify build on networked machine | PENDING | network |
| T10 | Main prompt: add section 27.16 workflow | DONE (docs) | - |
| T11 | Implement scripts/, run.sh, run.cmd, npm run check/package | AWAITING USER APPROVAL (S-002a scripts) | T8 |
| T12 | Mac scripts + launcher (S-002a) | DONE in sandbox; awaiting user macOS run | T11 |
| T13 | Commit package-lock.json | DONE (S-002b); must be refreshed after override install | - |
| T14 | Decide "type":"module" and next-lint migration | AWAITING APPROVAL | - |
| T15 | postcss override clears high vulnerability | UNVERIFIED: user runs npm install + audit on macOS | T13 |
| T16 | Upload regenerated package-lock.json and commit | AWAITING USER FILE | T15 |
| T17 | Design system and first real page (was S-002b, now S-003) | AWAITING D-002, D-006 | - |
| T17 | Design system and landing page (S-003) | DONE in sandbox; user Mac check pending | D-006 placeholder |
| T18 | Gallery and artwork detail pages | NOT STARTED | S-004 approval |
| T18b | Gallery, artwork pages, About, Achievements, Services, Contact (S-004) | DONE in sandbox; user Mac check pending | - |
| T19 | Backend: database, storage, admin login (S-006+) | AWAITING D-002 and the user's accounts | D-002 |
| T20 | Real artist content, photos, fonts, final colours | AWAITING the artist | D-006, checklist |
| T21 | Content layer + local admin tool (S-005) | DONE in sandbox; user Mac run pending | - |
| T22 | Verify static export on the user's Mac | PENDING (check.sh step) | T21 |
| T23 | Deploy to Cloudflare Pages (free) | AWAITING USER APPROVAL + free account | T22 |
| T24 | Replace placeholder content with the artist's real content | AWAITING THE ARTIST (use ADMIN_GUIDE.md) | T21 |
| T25 | Decide enquiry form / online admin (D-008) | AWAITING USER after the site is live | T23 |
| T26 | Launch checklist, live check, share previews, bulk add (S-006) | DONE in sandbox; user Mac run pending | T21 |
| T27 | Go live on Cloudflare Pages (follow DEPLOYMENT.md) | AWAITING USER: free account + approval | T22, T26 |
| T28 | Enquiry form, option A (S-007) | AWAITING: S-006 verified + free Web3Forms key + privacy wording | T27 |
| T29 | English, Kannada, Hindi (S-008) | AWAITING: translations from the user | - |

- [ ] S-007 online admin: user tests, deploys per DEPLOYMENT_ONLINE.md, reports errors. Next: enquiry form, languages.
