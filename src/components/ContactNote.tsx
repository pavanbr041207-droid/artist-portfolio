import Link from "next/link";
import Section from "./Section";
import { tx } from "@/lib/i18n/translate";

// Honest placeholder: there is no working form yet, so none is shown.
export default function ContactNote() {
  return (
    <Section id="contact" title={tx("contact.title")}>
      <p className="max-w-prose rounded border border-line p-5 text-muted short:p-3 short:text-sm">
        {tx("contact.body")}
      </p>
      <p className="mt-6 short:mt-3">
        <Link href="/contact" className="inline-flex min-h-11 items-center text-accent underline">
          {tx("contact.more")}
        </Link>
      </p>
    </Section>
  );
}
