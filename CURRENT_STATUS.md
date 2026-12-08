# CURRENT_STATUS.md  (updated 2026-12-01, session S-006)

Stage: free-for-life site built; launch tooling built. NOT deployed.

Labels: IMPLEMENTED = written. SANDBOX-TESTED = run by agent here. USER-VERIFIED = run by user on macOS. DEPLOYED = live (nothing is).

| Item | Status |
|---|---|
| S-001 to S-004 | USER-VERIFIED (S-004 on 2026-11-17) |
| S-005 content layer, local admin tool, static-export setup | SANDBOX-TESTED; user Mac run still PENDING (watch the `static-export` line) |
| S-006 launch checklist, live check, share previews, favicon, add-many-pictures | SANDBOX-TESTED (98 tests, 16/16 deliberate breaks caught, real-browser run clean) |
| `next build`, `npm run build:static`, lint, Cloudflare | NOT RUN here |
| Enquiry form, online admin, languages | NOT BUILT (S-007, D-008, S-008) |

## HANDOFF
- Branch: feature/s-006-launch-ready (not pushed by the agent). Contains all of S-005.
- Exact next task: user unzips the S-006 ZIP, runs `bash run.sh` option 2 and reports the SUMMARY (especially `static-export`), opens the admin (option 5), tries Add many pictures and the Launch tab, then option 7. Send the SUMMARY and any error text.
- Then: follow DEPLOYMENT.md to go live (separate approval, free Cloudflare account).

## S-007 online admin
Code written: login (password + optional authenticator code), save draft, publish, picture upload, rebuild hook, build sync. NOT TESTED, NOT DEPLOYED. Follow DEPLOYMENT_ONLINE.md.
