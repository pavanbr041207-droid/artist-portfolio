import { notFound } from "next/navigation";
import ArtworkDetail from "./ArtworkDetail";
import { loadContent } from "@/content/load";
import { getArtwork, neighbours, publishedArtworks, seriesLabel } from "@/content/schema";

// Finds one artwork by its address name and shows it. Unknown names show the not-found page.
export default function ArtworkPage({ slug }: { slug: string }) {
  const content = loadContent();
  const list = publishedArtworks(content);
  const artwork = getArtwork(list, slug);
  if (!artwork) notFound();
  const { prev, next } = neighbours(list, slug);
  return (
    <ArtworkDetail
      artwork={artwork}
      prev={prev}
      next={next}
      seriesName={seriesLabel(content, artwork.series)}
      tone={list.indexOf(artwork)}
    />
  );
}
