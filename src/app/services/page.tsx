import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { ServiceCards } from "@/components/Services";
import { loadContent } from "@/content/load";
import { tx } from "@/lib/i18n/translate";

export const metadata: Metadata = { title: "Services", alternates: { canonical: "/services" } };

export default function ServicesPage() {
  const { steps } = loadContent();
  return (
    <>
      <PageHeader title={tx("services.title")} intro={tx("services.page.intro")} />
      <Container className="py-10 sm:py-14 short:py-5">
        <ServiceCards />
        {steps.length > 0 ? (
          <section aria-labelledby="process-title" className="mt-14 short:mt-6">
            <h2 id="process-title" className="font-display text-2xl sm:text-3xl short:text-xl">
              {tx("services.process.title")}
            </h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 short:grid-cols-4 short:gap-3">
              {steps.map((step, i) => (
                <li key={step.id} className="rounded border border-line p-5 short:p-3">
                  <span className="text-sm text-muted">{i + 1}</span>
                  <h3 className="mt-1 font-display text-xl">{step.title}</h3>
                  {step.body ? <p className="mt-2 text-sm text-muted">{step.body}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </Container>
    </>
  );
}
