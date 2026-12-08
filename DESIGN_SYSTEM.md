# DESIGN_SYSTEM.md  (updated 2026-11-15, S-003)

Palette and fonts are PLACEHOLDERS. The artist has not approved them (D-006).

## Colour tokens (src/app/globals.css, CSS variables so the admin can change them later)
| Token | Value | Used for | Contrast on surface |
|---|---|---|---|
| surface | #faf7f2 | page background | - |
| ink | #26231f | body text | 14.6:1 |
| muted | #6b655b | secondary text (was #8a8378, 3.5:1, failed AA; darkened in S-003) | 5.4:1 |
| accent | #8c5a3c | buttons, links | 5.4:1 |
| line | #e4ddd2 | borders, placeholder art | - |
Rule: do not put muted text on the `line` colour (4.3:1, fails). tests/design.test.ts checks the text pairs.

## Type
System font stacks only (no download, works offline): `font-display` = serif (headings), `font-sans` = system sans (body). Title uses clamp(2.25rem, 7vw, 4.5rem).

## Screens: phones, laptops, portrait and landscape
| Name | Rule | What changes |
|---|---|---|
| default | phone portrait, under 640px wide | one column, Menu button, hero fills the screen height |
| sm | 640px and up | 2 artwork columns, bigger text |
| md | 768px and up | menu button becomes inline navigation |
| lg | 1024px and up | hero in two columns, 3 artwork columns |
| short | height 500px or less AND landscape (phones turned sideways) | compact hero in two columns, 3 artwork columns, tighter spacing, header scrolls away, no forced full-height hero |
`short` is declared last in tailwind.config.ts so it overrides sm/md/lg. Notches: `.safe-x` adds side padding from env(safe-area-inset-*); viewport uses viewportFit "cover".

## Components (src/components)
SiteHeader, MobileNav (client, open/close/Escape), Hero, Works, AboutTeaser, Services, ContactNote, SiteFooter, Section, PlaceholderArt (CSS shapes, labelled).

## Rules
- All copy is placeholder and labelled as such. No invented bio, awards, prices or reviews.
- No form is shown: it does not exist yet.
- Links are in-page anchors only (no dead links). Touch targets at least 44px. Visible focus ring, skip link, one h1.
- No opacity modifiers on token colours (Tailwind 3 cannot build them). Reduced motion respected.

## Check it yourself
Open http://localhost:3000. In Chrome: View > Developer > Developer Tools, then the phone/tablet icon (Ctrl+Shift+M or Cmd+Shift+M). Pick a phone, then use the rotate icon for landscape.

## S-004 additions (2026-11-15)
### Pages (all placeholder content)
| Address | Page | Notes |
|---|---|---|
| / | Landing | hero, 6 featured works, teasers linking to the full pages |
| /gallery | Gallery | series filter buttons (All, Series one/two/three), count line, 1/2/4 columns (3 on sideways phones) |
| /gallery/[slug] | One artwork | breadcrumb, large art, details list, Enquire button, previous/next (wraps around) |
| /about | About | portrait placeholder, story, approach |
| /achievements | Achievements | empty-state note + 3 labelled rows showing the layout. No entries invented |
| /services | Services | 3 service cards + "How a commission could work" (4 placeholder steps) |
| /contact | Contact | 5 detail rows marked Pending + note that the form is not built |
| any other address | Not found page | link back home |
### Frame and navigation
SiteShell (in layout.tsx) wraps every page: skip link, header, main, footer. Header shows inline links from 768px up and a Menu button below; the current page is highlighted (underline + accent colour, aria-current). Footer repeats the page links and notes that Kannada and Hindi arrive with approved translations.
### Motion and polish
`.fade-up` entrance (0.5s) and card lift on hover (only on devices that can hover). Reduced motion turns both off.
### Search engines
Site is hidden: layout.tsx robots noindex AND robots.ts disallow "/". sitemap.ts is ready (pages + artworks). At launch change both, in step (a test enforces that they agree).

## S-005 (2026-11-24): content comes from the admin tool
Fixed wording (menu, buttons, headings) stays in `src/lib/i18n/messages.ts`. Everything the artist writes lives in `content/site.json` and is edited in the admin tool. A work with a picture shows the real image (`ArtworkImage`); without one it shows the labelled CSS placeholder. "Placeholder" labels and the footer note appear only while the artist keeps that switch on.
