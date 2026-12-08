import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import SiteShell from "@/components/SiteShell";
import { loadContent } from "@/content/load";
import { featuredArtworks } from "@/content/schema";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// A wrong NEXT_PUBLIC_SITE_URL must not stop the build: fall back to localhost (the live-check command reports it).
function baseUrl(): URL {
  try {
    return new URL(siteUrl());
  } catch {
    return new URL("http://localhost:3000");
  }
}

// Title, description, share preview and the search-engine switch all come from the admin tool (content/site.json).
export function generateMetadata(): Metadata {
  const content = loadContent();
  const { settings } = content;
  const lead = featuredArtworks(content, 1)[0];
  const description = settings.heroBody.slice(0, 160) || settings.siteName;
  const images = lead && lead.image ? [{ url: lead.image.src, alt: lead.image.alt }] : undefined;
  return {
    metadataBase: baseUrl(),
    title: { default: settings.siteName, template: `%s | ${settings.siteName}` },
    description,
    // Hidden from search engines until the artist turns "allow search engines" on. src/app/robots.ts reads the same switch.
    robots: settings.allowSearchIndexing ? { index: true, follow: true } : { index: false, follow: false },
    // What appears when the link is shared (WhatsApp, Instagram, Facebook, X).
    openGraph: { type: "website", siteName: settings.siteName, title: settings.siteName, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title: settings.siteName, description, images: images?.map((i) => i.url) },
  };
}

// viewportFit "cover" lets the page use the full screen; .safe-x keeps text clear of notches.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
