import { DEFAULT_LOCALE, type Locale } from "./config.ts";
import { MESSAGES } from "./messages.ts";

export { DEFAULT_LOCALE };

export interface Translation {
  text: string;
  /** true when the requested locale had no approved text and English was shown instead */
  isFallback: boolean;
  /** true when even English lacks the key (returns the key itself) */
  isMissing: boolean;
}

export function t(locale: Locale, key: string): Translation {
  const own = MESSAGES[locale]?.[key];
  if (own !== undefined) return { text: own, isFallback: false, isMissing: false };
  const fallback = MESSAGES[DEFAULT_LOCALE][key];
  if (fallback !== undefined) return { text: fallback, isFallback: true, isMissing: false };
  return { text: key, isFallback: false, isMissing: true };
}

/** Text in the default language (English) with the fallback rules of t(). */
export function tx(key: string): string {
  return t(DEFAULT_LOCALE, key).text;
}

/** Fill {name} slots in a message: fmt("Showing {n}", { n: 3 }) gives "Showing 3". */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}
