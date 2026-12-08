import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { loadContent } from "@/content/load";
import { tx } from "@/lib/i18n/translate";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

const FIELDS = [
  { field: "email", label: "contact.email" },
  { field: "whatsapp", label: "contact.whatsapp" },
  { field: "instagram", label: "contact.instagram" },
  { field: "location", label: "contact.location" },
  { field: "hours", label: "contact.hours" },
] as const;

// Details come from the admin tool. There is still no working form (needs a backend), and the page says so.
export default function ContactPage() {
  const { contact } = loadContent();
  return (
    <>
      <PageHeader title={tx("contact.title")} intro={tx("contact.page.intro")} />
      <Container className="grid gap-8 py-10 sm:py-14 lg:grid-cols-2 lg:gap-16 short:grid-cols-2 short:gap-6 short:py-5">
        <section aria-labelledby="details-title">
          <h2 id="details-title" className="font-display text-2xl sm:text-3xl short:text-xl">
            {tx("contact.details")}
          </h2>
          <dl className="mt-4 text-sm short:mt-2">
            {FIELDS.map(({ field, label }) => {
              const value = contact[field];
              return (
                <div key={field} className="flex gap-4 border-t border-line py-3 short:py-1">
                  <dt className="w-32 shrink-0 text-muted">{tx(label)}</dt>
                  <dd>
                    {!value ? (
                      tx("contact.pending")
                    ) : field === "email" ? (
                      <a href={`mailto:${value}`} className="inline-flex min-h-11 items-center text-accent underline">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
        <p className="self-start rounded border border-line p-5 text-muted short:p-3 short:text-sm">{tx("contact.body")}</p>
      </Container>
    </>
  );
}
