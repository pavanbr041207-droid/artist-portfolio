import Container from "./Container";
import { loadContent } from "@/content/load";
import { tx } from "@/lib/i18n/translate";

// Title block at the top of every inner page. One h1 per page lives here.
export default function PageHeader({ title, intro }: { title: string; intro?: string }) {
  const { settings } = loadContent();
  return (
    <div className="border-b border-line">
      <Container className="py-12 sm:py-16 short:py-5">
        {settings.showPlaceholderLabel ? (
          <p className="inline-block rounded border border-line px-3 py-1 text-xs uppercase tracking-widest text-muted">
            {tx("label.placeholder")}
          </p>
        ) : null}
        <h1 className="fade-up mt-4 font-display text-[clamp(2rem,5.5vw,3.5rem)] leading-tight short:mt-2 short:text-3xl">
          {title}
        </h1>
        {intro ? <p className="mt-4 max-w-prose text-muted sm:text-lg short:mt-2 short:text-sm">{intro}</p> : null}
      </Container>
    </div>
  );
}
