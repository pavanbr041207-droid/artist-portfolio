import Link from "next/link";
import ArtworkCard from "./ArtworkCard";
import Section from "./Section";
import { loadContent } from "@/content/load";
import { featuredArtworks, publishedArtworks, seriesLabel } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

export default function Works() {
  const content = loadContent();
  const all = publishedArtworks(content);
  const shown = featuredArtworks(content);
  return (
    <Section id="works" title={tx("works.title")} intro={tx("works.intro")}>
      {shown.length === 0 ? (
        <p className="text-muted">{tx("works.empty")}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 short:grid-cols-3 short:gap-4">
          {shown.map((artwork) => (
            <li key={artwork.slug}>
              <ArtworkCard artwork={artwork} seriesName={seriesLabel(content, artwork.series)} tone={all.indexOf(artwork)} />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 short:mt-4">
        <Link href="/gallery" className="btn btn-secondary">
          {tx("works.viewAll")}
        </Link>
      </p>
    </Section>
  );
}
