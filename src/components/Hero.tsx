import Link from "next/link";
import ArtworkImage from "./ArtworkImage";
import { loadContent } from "@/content/load";
import { featuredArtworks } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

export default function Hero() {
  const content = loadContent();
  const { settings } = content;
  const lead = featuredArtworks(content, 1)[0];
  return (
    <section
      aria-labelledby="hero-title"
      className="hero-min safe-x mx-auto grid max-w-6xl content-center gap-10 py-12 lg:grid-cols-2 lg:items-center lg:gap-16 short:grid-cols-2 short:items-center short:gap-6 short:py-6"
    >
      <div className="fade-up">
        {settings.showPlaceholderLabel ? (
          <p className="inline-block rounded border border-line px-3 py-1 text-xs uppercase tracking-widest text-muted">
            {tx("label.placeholder")}
          </p>
        ) : null}
        <h1
          id="hero-title"
          className="mt-5 font-display text-[clamp(2.25rem,7vw,4.5rem)] leading-[1.05] short:mt-3 short:text-3xl"
        >
          {settings.heroTitle}
        </h1>
        {settings.heroBody ? (
          <p className="mt-5 max-w-prose text-base text-muted sm:text-lg short:mt-3 short:text-sm">{settings.heroBody}</p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3 short:mt-4">
          <Link href="/gallery" className="btn btn-primary">
            {tx("hero.ctaWorks")}
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            {tx("hero.ctaContact")}
          </Link>
        </div>
      </div>
      <ArtworkImage
        image={lead ? lead.image : null}
        tone={0}
        label={tx("art.placeholder")}
        className="mx-auto max-w-sm sm:max-w-md lg:ml-auto lg:mr-0 short:max-w-[14rem]"
      />
    </section>
  );
}
