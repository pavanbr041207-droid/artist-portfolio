import Link from "next/link";
import ArtworkImage from "./ArtworkImage";
import Container from "./Container";
import type { Artwork } from "@/content/schema";
import { paragraphs } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

// The page for one artwork. One h1: the artwork title.
export default function ArtworkDetail({
  artwork,
  prev,
  next,
  seriesName,
  tone,
}: {
  artwork: Artwork;
  prev: Artwork;
  next: Artwork;
  seriesName: string;
  tone: number;
}) {
  const fields: [string, string][] = [
    ["artwork.field.series", seriesName],
    ["artwork.field.year", artwork.year],
    ["artwork.field.medium", artwork.medium],
    ["artwork.field.size", artwork.size],
    ["artwork.field.availability", artwork.availability],
  ];
  return (
    <Container className="py-8 sm:py-12 short:py-4">
      <nav aria-label={tx("artwork.breadcrumb")}>
        <ol className="flex flex-wrap items-center gap-2 text-sm">
          <li>
            <Link href="/gallery" className="inline-flex min-h-11 items-center text-accent underline">
              {tx("nav.gallery")}
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted">
            /
          </li>
          <li aria-current="page" className="text-muted">
            {artwork.title}
          </li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-14 short:grid-cols-2 short:gap-6">
        <ArtworkImage
          image={artwork.image}
          tone={tone}
          label={tx("art.placeholder")}
          className="fade-up mx-auto max-w-sm sm:max-w-md lg:ml-0 lg:mr-auto short:max-w-[14rem]"
        />
        <div>
          <h1 className="fade-up font-display text-[clamp(2rem,5vw,3rem)] leading-tight short:text-2xl">{artwork.title}</h1>
          {paragraphs(artwork.description).map((p) => (
            <p key={p} className="mt-4 max-w-prose text-muted short:mt-2 short:text-sm">
              {p}
            </p>
          ))}
          <dl className="mt-6 text-sm short:mt-3">
            {fields
              .filter(([, value]) => value)
              .map(([key, value]) => (
                <div key={key} className="flex gap-4 border-t border-line py-3 short:py-1">
                  <dt className="w-28 shrink-0 text-muted">{tx(key)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-4 short:mt-4">
            <Link href="/contact" className="btn btn-primary">
              {tx("artwork.enquire")}
            </Link>
            <p className="text-sm text-muted">{tx("artwork.enquireNote")}</p>
          </div>
        </div>
      </div>

      <nav aria-label={tx("artwork.navLabel")} className="mt-12 flex flex-wrap justify-between gap-4 border-t border-line pt-6 short:mt-6 short:pt-3">
        <Link href={`/gallery/${prev.slug}`} className="inline-flex min-h-11 items-center text-accent underline">
          <span aria-hidden="true">&larr;&nbsp;</span>
          {tx("artwork.prev")}
        </Link>
        <Link href={`/gallery/${next.slug}`} className="inline-flex min-h-11 items-center text-accent underline">
          {tx("artwork.next")}
          <span aria-hidden="true">&nbsp;&rarr;</span>
        </Link>
      </nav>
    </Container>
  );
}
