import type { Metadata } from "next";
import ArtworkPage from "@/components/ArtworkPage";
import { loadContent } from "@/content/load";
import { getArtwork, paragraphs, publishedArtworks, seriesLabel } from "@/content/schema";

type Props = { params: Promise<{ slug: string }> };

// Every published artwork gets its own page, built ahead of time. Unknown names show the not-found page.
export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = publishedArtworks(loadContent()).map((a) => ({ slug: a.slug }));
  // A static export needs at least one entry. With no published works this single page shows "not found".
  return slugs.length > 0 ? slugs : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = loadContent();
  const artwork = getArtwork(publishedArtworks(content), slug);
  if (!artwork) return { title: "Not found" };
  const description = paragraphs(artwork.description)[0] ?? `${artwork.title}, ${seriesLabel(content, artwork.series)}`;
  const images = artwork.image ? [{ url: artwork.image.src, alt: artwork.image.alt }] : undefined;
  return {
    title: artwork.title,
    description,
    alternates: { canonical: `/gallery/${artwork.slug}` },
    openGraph: { type: "article", title: artwork.title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title: artwork.title, description, images: images?.map((i) => i.url) },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ArtworkPage slug={slug} />;
}
