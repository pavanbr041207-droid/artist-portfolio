import Link from "next/link";
import Section from "./Section";
import { loadContent } from "@/content/load";
import { paragraphs } from "@/content/schema";
import { tx } from "@/lib/i18n/translate";

export default function AboutTeaser() {
  const [first, second] = paragraphs(loadContent().about.story);
  return (
    <Section id="about" title={tx("about.title")}>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-12 short:grid-cols-2 short:gap-6">
        {first ? <p className="max-w-prose text-lg short:text-base">{first}</p> : null}
        {second ? <p className="max-w-prose text-muted short:text-sm">{second}</p> : null}
      </div>
      <p className="mt-6 short:mt-3">
        <Link href="/about" className="inline-flex min-h-11 items-center text-accent underline">
          {tx("about.more")}
        </Link>
      </p>
    </Section>
  );
}
