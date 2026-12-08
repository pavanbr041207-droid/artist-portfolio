import Link from "next/link";
import ArtworkImage from "./ArtworkImage";
import type { Artwork } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

// One tile that opens the artwork page. Used on the landing page and in the gallery.
export default function ArtworkCard({ artwork, seriesName, tone }: { artwork: Artwork; seriesName: string; tone: number }) {
  return (
    <Link href={`/gallery/${artwork.slug}`} className="card-link">
      <figure>
        <ArtworkImage image={artwork.image} tone={tone} label={tx("art.placeholder")} decorative />
        <figcaption className="mt-3 text-sm">
          <span className="card-title block font-display text-base">{artwork.title}</span>
          <span className="text-muted">{seriesName}</span>
        </figcaption>
      </figure>
    </Link>
  );
}
