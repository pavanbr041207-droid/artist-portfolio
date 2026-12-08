import type { MetadataRoute } from "next";
import { loadContent } from "../content/load.ts";

export const dynamic = "force-static"; // needed for the static export

// Same switch as layout.tsx: content/site.json settings.allowSearchIndexing (set in the admin tool).
export default function robots(): MetadataRoute.Robots {
  const open = loadContent().settings.allowSearchIndexing;
  return open ? { rules: { userAgent: "*", allow: "/" } } : { rules: { userAgent: "*", disallow: "/" } };
}
