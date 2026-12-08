import type { Metadata } from "next";
import ArtworkImage from "@/components/ArtworkImage";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { loadContent } from "@/content/load";
import { paragraphs } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default function AboutPage() {
  const { about } = loadContent();
  const story = paragraphs(about.story);
  const approach = paragraphs(about.approach);
  return (
    <>
      <PageHeader title={tx("about.title")} intro={tx("about.page.intro")} />
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_2fr] lg:gap-16 short:grid-cols-[1fr_2fr] short:gap-6 short:py-5">
        <ArtworkImage
          image={about.portrait}
          tone={3}
          label={tx("about.portrait")}
          className="mx-auto max-w-xs lg:max-w-none short:max-w-[10rem]"
        />
        <div className="space-y-10 short:space-y-4">
          {story.length > 0 ? (
            <section aria-labelledby="story-title">
              <h2 id="story-title" className="font-display text-2xl sm:text-3xl short:text-xl">
                {tx("about.story.title")}
              </h2>
              {story.map((p) => (
                <p key={p} className="mt-3 max-w-prose text-muted short:text-sm">
                  {p}
                </p>
              ))}
            </section>
          ) : null}
          {approach.length > 0 ? (
            <section aria-labelledby="approach-title">
              <h2 id="approach-title" className="font-display text-2xl sm:text-3xl short:text-xl">
                {tx("about.approach.title")}
              </h2>
              {approach.map((p) => (
                <p key={p} className="mt-3 max-w-prose text-muted short:text-sm">
                  {p}
                </p>
              ))}
            </section>
          ) : null}
        </div>
      </Container>
    </>
  );
}
