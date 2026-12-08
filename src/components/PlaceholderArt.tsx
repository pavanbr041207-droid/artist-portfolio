// A labelled placeholder for artwork, drawn with CSS only (no image files, nothing to license).
// decorative = true when a visible caption or link name already describes it (hides it from screen readers).
const PRESETS = [
  { bg: "var(--color-line)", a: "var(--color-accent)", b: "var(--color-ink)" },
  { bg: "var(--color-ink)", a: "var(--color-line)", b: "var(--color-accent)" },
  { bg: "var(--color-accent)", a: "var(--color-surface)", b: "var(--color-ink)" },
  { bg: "var(--color-surface)", a: "var(--color-ink)", b: "var(--color-accent)" },
  { bg: "var(--color-muted)", a: "var(--color-surface)", b: "var(--color-line)" },
  { bg: "var(--color-line)", a: "var(--color-ink)", b: "var(--color-muted)" },
];

export default function PlaceholderArt({
  label,
  variant = 0,
  className = "",
  decorative = false,
}: {
  label: string;
  variant?: number;
  className?: string;
  decorative?: boolean;
}) {
  const p = PRESETS[variant % PRESETS.length];
  const flip = variant % 2 === 1;
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label };
  return (
    <div
      {...a11y}
      className={`relative aspect-[4/5] w-full overflow-hidden rounded border border-line ${className}`}
      style={{ background: p.bg }}
    >
      <div
        className="absolute rounded-full"
        style={{
          background: p.a,
          width: "52%",
          aspectRatio: "1 / 1",
          top: "12%",
          left: flip ? "36%" : "10%",
        }}
      />
      <div
        className="absolute"
        style={{
          background: p.b,
          width: "38%",
          height: "30%",
          bottom: "10%",
          right: flip ? "52%" : "10%",
        }}
      />
      <div
        className="absolute"
        style={{ background: p.a, height: "2px", width: "70%", bottom: "6%", left: "15%" }}
      />
    </div>
  );
}
