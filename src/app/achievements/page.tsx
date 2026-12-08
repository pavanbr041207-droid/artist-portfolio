import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { loadContent } from "@/content/load";
import { tx } from "@/lib/i18n/translate";

export const metadata: Metadata = { title: "Achievements", alternates: { canonical: "/achievements" } };

export default function AchievementsPage() {
  const { achievements } = loadContent();
  return (
    <>
      <PageHeader title={tx("achievements.title")} intro={tx("achievements.intro")} />
      <Container className="py-10 sm:py-14 short:py-5">
        {achievements.length === 0 ? (
          <p className="max-w-prose rounded border border-line p-5 text-muted short:p-3 short:text-sm">
            {tx("achievements.empty")}
          </p>
        ) : (
          <ul>
            {achievements.map((a) => (
              <li
                key={a.id}
                className="grid gap-1 border-t border-line py-4 sm:grid-cols-[8rem_1fr_12rem] sm:gap-6 short:grid-cols-[8rem_1fr_12rem] short:py-2 short:text-sm"
              >
                <span className="text-muted">{a.year}</span>
                <span>
                  <span className="block font-display text-lg">{a.title}</span>
                  {a.description ? <span className="mt-1 block text-muted">{a.description}</span> : null}
                </span>
                <span className="text-muted">{a.place}</span>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
