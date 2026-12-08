# KNOWN_ISSUES.md  (updated 2026-11-24, S-005)

## Open
1. **S-005 not yet run on the user's Mac.** The new "static-export" check step (`npm run build:static`) is the first time the site is built as a static export. It may need a small fix. The sandbox could not run Next.js.
2. The admin tool needs Node 22.6 or newer and works only on the artist's laptop (not on a phone, not from another place). Online editing needs a server: see D-008.
3. Publishing needs Git and GitHub. The live site is rebuilt from the branch the host watches (main), so content committed on another branch must be merged first.
4. If every work is unpublished, the artwork route builds one hidden "not found" page (`_none`) because a static export needs at least one page. Unverified on the real build.
5. The admin password is stored in plain text in `.env.local` on the laptop (git-ignored, mode 600). Fine for a local tool; keep the laptop locked.
6. Pictures live in Git, so the repository grows with each upload (about 100 to 400 KB each after shrinking). Fine for hundreds of works.
7. No contact/enquiry form, no accounts, no reviews, no database (D-008). The Contact page says so.
8. Leftover placeholder works and text remain until the artist replaces them (seed content). Turning off the "Placeholder" labels does not remove placeholder titles.
9. `package-lock.json` on GitHub is the old one (before the postcss fix). Upload the Mac's copy to close this, or say "skip lock".
10. npm audit: 6 moderate (minimatch in ESLint tooling, dev only). `npm audit fix` (not --force) needs approval.
11. `MODULE_TYPELESS_PACKAGE_JSON` warning in `npm test`; `next lint` is deprecated (removed in Next 16). Both need approval to change.
12. Palette and fonts are placeholders (D-006). Kannada and Hindi translations missing (English fallback); no language selector.
13. Reference repos and licences not inspected (sandbox network blocked). CI workflow never seen running on GitHub.
14. Sandbox previews used Tailwind 4 and a router stand-in; full TypeScript check of React components not possible there.
15. A custom domain costs money; the free address is <name>.pages.dev.

## Resolved
- 2026-11-17 (user, macOS, commit 9b53106): S-004 all checks PASS, 19 static pages built.
- S-005: launcher option 3 on a fresh unzip; lowercase-only yes (fixed in S-004, confirmed by tests).

## S-006 additions (2026-12-01)
16. S-005 and S-006 have not been run on the user's Mac yet. First real tests: the `static-export` step, and the share-preview metadata in `next build`.
17. The live checker was tested against a mock website only. Its first real run will be on the user's live site; small adjustments are possible.
18. WhatsApp and some apps may not show WebP pictures in share previews. If your preview shows no picture there, tell me; the fix is a JPEG copy for previews.
19. Sandbox reset during S-006 wiped uncommitted work; it was rebuilt from the S-005 bundle. Public-page browser tests were not re-run (components unchanged since S-005).
