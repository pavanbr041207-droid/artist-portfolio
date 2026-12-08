// Site structure shared by the header, footer, sitemap and tests. No imports on purpose (node tests import it).

export const NAV_ITEMS = [
  { href: "/gallery", labelKey: "nav.gallery" },
  { href: "/about", labelKey: "nav.about" },
  { href: "/achievements", labelKey: "nav.achievements" },
  { href: "/services", labelKey: "nav.services" },
  { href: "/contact", labelKey: "nav.contact" },
] as const;

/** Every fixed page, including home. Artwork pages come from src/data/artworks.ts. */
export const ROUTES: string[] = ["/", ...NAV_ITEMS.map((item) => item.href)];

/** True when `href` is the current page or a page below it (/gallery is active on /gallery/some-work). */
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
