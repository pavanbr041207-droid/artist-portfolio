import PlaceholderArt from "./PlaceholderArt";
import type { ImageRef } from "@/content/schema";

// A real uploaded picture when there is one, otherwise the labelled CSS placeholder.
// Plain image tag: the site is a static export, so there is no image optimiser. The admin tool already shrinks pictures.
export default function ArtworkImage({
  image,
  tone,
  label,
  className = "",
  decorative = false,
}: {
  image: ImageRef | null;
  tone: number;
  label: string;
  className?: string;
  decorative?: boolean;
}) {
  if (!image) return <PlaceholderArt label={label} variant={tone} className={className} decorative={decorative} />;
  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden rounded border border-line bg-line ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={decorative ? "" : image.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}
