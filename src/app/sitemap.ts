import type { MetadataRoute } from "next";
import { loadContent } from "../content/load.ts";
import { publishedArtworks } from "../content/schema.ts";
import { ROUTES, siteUrl } from "../lib/site.ts";

export const dynamic = "force-static"; // needed for the static export

// Lists every page and every published work. Search engines only see it when "allow search engines" is on.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ROUTES.map((route) => ({ url: route === "/" ? base : `${base}${route}` }));
  const works = publishedArtworks(loadContent()).map((a) => ({ url: `${base}/gallery/${a.slug}` }));
  return [...pages, ...works];
}
