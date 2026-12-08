import type { ReactNode } from "react";

export default function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line">
      <div className="safe-x mx-auto max-w-6xl py-16 sm:py-20 short:py-8">
        <h2 id={`${id}-title`} className="font-display text-3xl sm:text-4xl short:text-2xl">
          {title}
        </h2>
        {intro ? <p className="mt-3 max-w-prose text-muted short:mt-2 short:text-sm">{intro}</p> : null}
        <div className="mt-8 short:mt-4">{children}</div>
      </div>
    </section>
  );
}
