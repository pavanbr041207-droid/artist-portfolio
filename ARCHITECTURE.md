# ARCHITECTURE.md  (current = S-001 reality)

## Implemented
- Next.js App Router shell: `src/app/layout.tsx`, `page.tsx`, `globals.css`.
- Tokens: CSS variables in `globals.css`, mapped in `tailwind.config.ts`.
- i18n core (pure TS, no deps): `src/lib/i18n/{config,messages,translate}.ts`.
- Security headers: `next.config.mjs`.

## Planned, NOT built
Locale routing (`/[locale]`), Supabase (Postgres, auth, RLS), Cloudinary storage, Resend email, `/admin`, commission APIs, caching/revalidation, deployment (Vercel or other). All need approval (D-002).

## Auth / storage / deploy
None exist yet.

## S-004 (2026-11-15)
- Routes: `/`, `/gallery`, `/gallery/[slug]` (built ahead of time for every slug, unknown slugs 404), `/about`, `/achievements`, `/services`, `/contact`, `not-found`, `sitemap.xml`, `robots.txt`.
- `src/data/artworks.ts`: placeholder artwork list in the shape the database will have (S-006). Pages read it through `getArtwork`, `artworkSlugs`, `neighbours`.
- `src/lib/site.ts`: menu items, route list, `isActive`, `siteUrl()` (from NEXT_PUBLIC_SITE_URL).
- Client components (need JavaScript): HeaderNav, MobileNav, GalleryGrid. Everything else is server-rendered.
- Still no backend: no database, no login, no form.

## S-005 (2026-11-24): content in Git, local admin, static export
- `content/site.json` + `public/uploads/*`: all editable content. Read at build time by `src/content/load.ts` (validated by `src/content/schema.ts`; an invalid file stops the build with a clear message).
- Public site: Next.js static export (`npm run build:static`, env STATIC_EXPORT=1) into `out/`. Hosting: Cloudflare Pages (free). Security headers: `public/_headers`.
- Admin tool: `tools/admin/*` (Node, no packages; run with type-stripping) + `tools/admin-ui/*` (plain JavaScript screen). Local only. Edits the same two content paths.
- Publish: `scripts/publish.sh` (commit + push); the host rebuilds.
- Not built: database, online admin, working enquiry form (see docs/FREE_STACK.md, D-008).
