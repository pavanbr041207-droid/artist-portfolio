// The shape of everything the artist can edit, plus the rules it must follow.
// Used by BOTH the public site (to read content) and the admin tool (to check what is saved).
// No imports on purpose: node tests and the admin tool import this file directly.

export type ImageRef = { src: string; alt: string };
export type Series = { id: string; label: string };
export type Artwork = {
  slug: string;
  title: string;
  series: string; // id from the series list
  year: string;
  medium: string;
  size: string;
  availability: string;
  description: string;
  image: ImageRef | null;
  featured: boolean;
  published: boolean;
};
export type Achievement = { id: string; year: string; title: string; place: string; description: string };
export type TextCard = { id: string; title: string; body: string };
export type SiteContent = {
  version: 1;
  settings: {
    siteName: string;
    heroTitle: string;
    heroBody: string;
    showPlaceholderLabel: boolean;
    allowSearchIndexing: boolean;
  };
  contact: { email: string; whatsapp: string; instagram: string; location: string; hours: string };
  about: { story: string; approach: string; portrait: ImageRef | null };
  series: Series[];
  artworks: Artwork[];
  achievements: Achievement[];
  services: TextCard[];
  steps: TextCard[];
};

export const LIMITS = {
  siteName: 60,
  heroTitle: 100,
  heroBody: 400,
  contactField: 200,
  longText: 6000,
  title: 120,
  shortField: 80,
  description: 2000,
  alt: 200,
  seriesLabel: 40,
  artworks: 500,
  achievements: 200,
  services: 30,
  steps: 12,
  series: 20,
};

export const IMAGE_SRC_PATTERN = /^\/uploads\/[a-f0-9]{16}\.(webp|jpg|png)$/;
export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// ---------- starting content (all placeholder; the artist replaces it in the admin tool) ----------

function placeholderArtworks(): Artwork[] {
  return [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
    slug: `placeholder-artwork-${n}`,
    title: `Placeholder artwork ${n}`,
    series: ["series-one", "series-two", "series-three"][(n - 1) % 3],
    year: "Year pending",
    medium: "Medium pending",
    size: "Size pending",
    availability: "Availability pending",
    description: "Placeholder description. The artist writes the story of this work.",
    image: null,
    featured: n <= 6,
    published: true,
  }));
}

export const DEFAULT_CONTENT: SiteContent = {
  version: 1,
  settings: {
    siteName: "Artist name (placeholder)",
    heroTitle: "Artist portfolio",
    heroBody:
      "Design preview. The real artist name, story and artworks replace this text once the artist approves them.",
    showPlaceholderLabel: true,
    allowSearchIndexing: false,
  },
  contact: { email: "", whatsapp: "", instagram: "", location: "", hours: "" },
  about: {
    story:
      "Placeholder. The artist's own words about their path and work go here.\n\nNo biography, awards or exhibitions are shown until the artist supplies and approves them.",
    approach: "Placeholder. Materials, process and influences go here once the artist supplies them.",
    portrait: null,
  },
  series: [
    { id: "series-one", label: "Series one" },
    { id: "series-two", label: "Series two" },
    { id: "series-three", label: "Series three" },
  ],
  artworks: placeholderArtworks(),
  achievements: [],
  services: [
    { id: "original-artworks", title: "Original artworks", body: "Details pending." },
    { id: "commissions", title: "Commissions", body: "Process, pricing and timing pending." },
    { id: "enquiries", title: "Enquiries", body: "Contact details pending." },
  ],
  steps: [
    { id: "enquire", title: "Enquire", body: "Details pending." },
    { id: "quote", title: "Quote", body: "Details pending." },
    { id: "create", title: "Create", body: "Details pending." },
    { id: "deliver", title: "Deliver", body: "Details pending." },
  ],
};

// ---------- small helpers ----------

/** "Blue Hour / No. 3" becomes "blue-hour-no-3". */
export function slugify(text: string): string {
  const s = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return s || "work";
}

/** First free slug: base, base-2, base-3 ... */
export function uniqueSlug(base: string, taken: string[]): string {
  const root = slugify(base);
  if (!taken.includes(root)) return root;
  for (let n = 2; n < 10000; n++) {
    const candidate = `${root}-${n}`;
    if (!taken.includes(candidate)) return candidate;
  }
  return `${root}-${Date.now()}`;
}

/** Trim, remove control characters, unify line breaks, cut to max length. */
export function cleanText(value: unknown, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let s = value.replace(/\r\n?/g, "\n");
  s = multiline
    ? s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : s.replace(/[\u0000-\u001F\u007F]/g, " ");
  s = s.trim();
  return s.length > max ? s.slice(0, max) : s;
}

/** Split text on blank lines into paragraphs. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export function publishedArtworks(content: SiteContent): Artwork[] {
  return content.artworks.filter((a) => a.published);
}

export function getArtwork(list: Artwork[], slug: string): Artwork | undefined {
  return list.find((a) => a.slug === slug);
}

/** Previous and next work in the list (wraps around). */
export function neighbours(list: Artwork[], slug: string): { prev: Artwork; next: Artwork } {
  const i = Math.max(0, list.findIndex((a) => a.slug === slug));
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

export function seriesLabel(content: SiteContent, id: string): string {
  return content.series.find((s) => s.id === id)?.label ?? id;
}

/** Works to show on the landing page: the featured ones, or the first six when none is featured. */
export function featuredArtworks(content: SiteContent, max = 6): Artwork[] {
  const list = publishedArtworks(content);
  const featured = list.filter((a) => a.featured);
  return (featured.length > 0 ? featured : list).slice(0, max);
}

// ---------- validation ----------

export type ValidationResult = { ok: true; value: SiteContent } | { ok: false; errors: string[] };

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function image(v: unknown, label: string, errors: string[]): ImageRef | null {
  if (v === null || v === undefined) return null;
  if (!isObject(v)) {
    errors.push(`${label}: image is not valid`);
    return null;
  }
  const src = typeof v.src === "string" ? v.src : "";
  if (!IMAGE_SRC_PATTERN.test(src)) {
    errors.push(`${label}: image address is not an uploaded image`);
    return null;
  }
  const alt = cleanText(v.alt, LIMITS.alt);
  if (!alt) errors.push(`${label}: describe the image in the alt text field (needed for screen readers)`);
  return { src, alt };
}

function list(v: unknown, max: number, label: string, errors: string[]): unknown[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) {
    errors.push(`${label}: must be a list`);
    return [];
  }
  if (v.length > max) errors.push(`${label}: at most ${max} entries`);
  return v.slice(0, max);
}

function cards(v: unknown, max: number, label: string, errors: string[]): TextCard[] {
  const seen: string[] = [];
  return list(v, max, label, errors).map((raw, i) => {
    const where = `${label} #${i + 1}`;
    const o = isObject(raw) ? raw : {};
    const title = cleanText(o.title, LIMITS.title);
    if (!title) errors.push(`${where}: title is required`);
    let id = typeof o.id === "string" && ID_PATTERN.test(o.id) ? o.id : slugify(title || `item-${i + 1}`);
    if (seen.includes(id)) id = uniqueSlug(id, seen);
    seen.push(id);
    return { id, title, body: cleanText(o.body, LIMITS.description, true) };
  });
}

/** Check and clean content from any source. Never throws; returns errors in plain words. */
export function validateContent(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isObject(input)) return { ok: false, errors: ["Content must be an object"] };

  const s = isObject(input.settings) ? input.settings : {};
  const settings = {
    siteName: cleanText(s.siteName, LIMITS.siteName),
    heroTitle: cleanText(s.heroTitle, LIMITS.heroTitle),
    heroBody: cleanText(s.heroBody, LIMITS.heroBody, true),
    showPlaceholderLabel: s.showPlaceholderLabel === true,
    allowSearchIndexing: s.allowSearchIndexing === true,
  };
  if (!settings.siteName) errors.push("Site name is required");
  if (!settings.heroTitle) errors.push("Home page title is required");

  const c = isObject(input.contact) ? input.contact : {};
  const contact = {
    email: cleanText(c.email, LIMITS.contactField),
    whatsapp: cleanText(c.whatsapp, LIMITS.contactField),
    instagram: cleanText(c.instagram, LIMITS.contactField),
    location: cleanText(c.location, LIMITS.contactField),
    hours: cleanText(c.hours, LIMITS.contactField),
  };
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) errors.push("Email does not look like an email address");

  const a = isObject(input.about) ? input.about : {};
  const about = {
    story: cleanText(a.story, LIMITS.longText, true),
    approach: cleanText(a.approach, LIMITS.longText, true),
    portrait: image(a.portrait, "About portrait", errors),
  };

  const seriesSeen: string[] = [];
  const series: Series[] = list(input.series, LIMITS.series, "Series", errors).map((raw, i) => {
    const o = isObject(raw) ? raw : {};
    const label = cleanText(o.label, LIMITS.seriesLabel);
    if (!label) errors.push(`Series #${i + 1}: name is required`);
    let id = typeof o.id === "string" && ID_PATTERN.test(o.id) ? o.id : slugify(label || `series-${i + 1}`);
    if (seriesSeen.includes(id)) id = uniqueSlug(id, seriesSeen);
    seriesSeen.push(id);
    return { id, label };
  });

  const slugsSeen: string[] = [];
  const artworks: Artwork[] = list(input.artworks, LIMITS.artworks, "Works", errors).map((raw, i) => {
    const where = `Work #${i + 1}`;
    const o = isObject(raw) ? raw : {};
    const title = cleanText(o.title, LIMITS.title);
    if (!title) errors.push(`${where}: title is required`);
    let slug = typeof o.slug === "string" && ID_PATTERN.test(o.slug) ? o.slug : slugify(title || `work-${i + 1}`);
    if (slugsSeen.includes(slug)) slug = uniqueSlug(slug, slugsSeen);
    slugsSeen.push(slug);
    const seriesId = typeof o.series === "string" ? o.series : "";
    if (!seriesSeen.includes(seriesId)) errors.push(`${where} (${title || "untitled"}): choose a series`);
    return {
      slug,
      title,
      series: seriesId,
      year: cleanText(o.year, LIMITS.shortField),
      medium: cleanText(o.medium, LIMITS.shortField),
      size: cleanText(o.size, LIMITS.shortField),
      availability: cleanText(o.availability, LIMITS.shortField),
      description: cleanText(o.description, LIMITS.description, true),
      image: image(o.image, `${where} (${title || "untitled"})`, errors),
      featured: o.featured === true,
      published: o.published === true,
    };
  });

  const achSeen: string[] = [];
  const achievements: Achievement[] = list(input.achievements, LIMITS.achievements, "Achievements", errors).map((raw, i) => {
    const o = isObject(raw) ? raw : {};
    const title = cleanText(o.title, LIMITS.title);
    if (!title) errors.push(`Achievement #${i + 1}: title is required`);
    let id = typeof o.id === "string" && ID_PATTERN.test(o.id) ? o.id : slugify(title || `achievement-${i + 1}`);
    if (achSeen.includes(id)) id = uniqueSlug(id, achSeen);
    achSeen.push(id);
    return {
      id,
      year: cleanText(o.year, LIMITS.shortField),
      title,
      place: cleanText(o.place, LIMITS.title),
      description: cleanText(o.description, LIMITS.description, true),
    };
  });

  const services = cards(input.services, LIMITS.services, "Service", errors);
  const steps = cards(input.steps, LIMITS.steps, "Step", errors);

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { version: 1, settings, contact, about, series, artworks, achievements, services, steps } };
}
