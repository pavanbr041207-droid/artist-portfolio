"use client";

import { useState } from "react";
import ArtworkCard from "./ArtworkCard";
import type { Artwork, Series } from "@/content/schema";

// Filter buttons + grid. Static page, filtering happens in the browser. Labels arrive as props (already translated).
export default function GalleryGrid({
  artworks,
  series,
  allLabel,
  filterLabel,
  countTemplate,
}: {
  artworks: Artwork[];
  series: Series[]; // only series that have at least one published work
  allLabel: string;
  filterLabel: string;
  countTemplate: string; // "Showing {n} of {total} works"
}) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? artworks : artworks.filter((a) => a.series === active);
  const count = countTemplate.replace("{n}", String(shown.length)).replace("{total}", String(artworks.length));
  const options: Series[] = [{ id: "all", label: allLabel }, ...series];
  const nameOf = (id: string) => series.find((s) => s.id === id)?.label ?? "";

  return (
    <div>
      <div role="group" aria-label={filterLabel} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === active;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(o.id)}
              className={`inline-flex min-h-11 items-center rounded border px-4 text-sm tracking-wide ${
                on ? "border-accent bg-accent text-surface" : "border-line hover:border-accent"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-muted">
        {count}
      </p>
      <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 short:grid-cols-3 short:gap-4">
        {shown.map((a) => (
          <li key={a.slug} className="fade-up">
            <ArtworkCard artwork={a} seriesName={nameOf(a.series)} tone={artworks.indexOf(a)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
