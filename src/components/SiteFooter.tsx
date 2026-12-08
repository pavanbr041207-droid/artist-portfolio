import Link from "next/link";
import Container from "./Container";
import { loadContent } from "@/content/load";
import { NAV_ITEMS } from "@/lib/site";
import { tx } from "@/lib/i18n/translate";

export default function SiteFooter() {
  const { settings } = loadContent();
  return (
    <footer className="border-t border-line">
      <Container className="py-8 text-sm short:py-4">
        <nav aria-label={tx("footer.label")}>
          <ul className="flex flex-wrap gap-x-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center text-accent underline">
                  {tx(item.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {settings.showPlaceholderLabel ? <p className="mt-4 text-muted short:mt-1">{tx("footer.note")}</p> : null}
        <p className="mt-1 text-muted">{tx("footer.language")}</p>
      </Container>
    </footer>
  );
}
