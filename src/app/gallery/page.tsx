import type { Metadata } from "next";
import Container from "@/components/Container";
import GalleryGrid from "@/components/GalleryGrid";
import PageHeader from "@/components/PageHeader";
import { loadContent } from "@/content/load";
import { publishedArtworks } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

export const metadata: Metadata = { title: "Gallery", alternates: { canonical: "/gallery" } };

export default function GalleryPage() {
  const content = loadContent();
  const works = publishedArtworks(content);
  const series = content.series.filter((s) => works.some((a) => a.series === s.id));
  return (
    <>
      <PageHeader title={tx("gallery.title")} intro={tx("gallery.intro")} />
      <Container className="py-10 sm:py-14 short:py-5">
        {works.length === 0 ? (
          <p className="text-muted">{tx("gallery.empty")}</p>
        ) : (
          <GalleryGrid
            artworks={works}
            series={series}
            allLabel={tx("gallery.all")}
            filterLabel={tx("gallery.filter")}
            countTemplate={tx("gallery.count")}
          />
        )}
      </Container>
    </>
  );
}
