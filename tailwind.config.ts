import type { Config } from "tailwindcss";

// Colours reference CSS variables (globals.css) so the admin theme editor can change them later.
// NOTE: do not use opacity modifiers on these colours (e.g. bg-surface/95): Tailwind 3 cannot apply them to CSS variables.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "var(--color-surface)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        line: "var(--color-line)",
        accent: "var(--color-accent)",
      },
      fontFamily: {
        // System font stacks: no download, works offline, builds anywhere. Final fonts pending D-006.
        display: ["ui-serif", "Georgia", '"Times New Roman"', "serif"],
        sans: ["ui-sans-serif", "system-ui", "-apple-system", '"Segoe UI"', "Roboto", '"Helvetica Neue"', "Arial", "sans-serif"],
      },
      screens: {
        // Phones turned sideways: wide but very short. Declared last so it overrides sm/md/lg rules.
        short: { raw: "(max-height: 500px) and (orientation: landscape)" },
      },
    },
  },
  plugins: [],
};

export default config;
