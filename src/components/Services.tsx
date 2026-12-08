import Link from "next/link";
import Section from "./Section";
import { loadContent } from "@/content/load";
import { tx } from "@/lib/i18n/translate";

export function ServiceCards() {
  const { services } = loadContent();
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 short:gap-3">
      {services.map((item) => (
        <li key={item.id} className="rounded border border-line p-5 short:p-3">
          <h3 className="font-display text-xl">{item.title}</h3>
          {item.body ? <p className="mt-2 text-sm text-muted">{item.body}</p> : null}
        </li>
      ))}
    </ul>
  );
}

export default function Services() {
  return (
    <Section id="services" title={tx("services.title")} intro={tx("services.intro")}>
      <ServiceCards />
      <p className="mt-6 short:mt-3">
        <Link href="/services" className="inline-flex min-h-11 items-center text-accent underline">
          {tx("services.more")}
        </Link>
      </p>
    </Section>
  );
}
