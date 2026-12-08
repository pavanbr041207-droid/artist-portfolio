// "Is the site ready to show the world?" Plain rules over the content. Used by the admin tool and by `npm run launch-check`.
// A BLOCKER means do not launch yet. A WARNING means launch is possible but something looks unfinished. INFO is a heads-up.
// No imports from the site except the schema type: node tests and the admin tool load this file directly.
import type { SiteContent } from "./schema.ts";

export type LaunchLevel = "blocker" | "warning" | "info";
export type LaunchItem = { id: string; level: LaunchLevel; message: string; where: "Works" | "Home & site" | "About" | "Services" | "Contact" | "Achievements" };
export type LaunchReport = { ready: boolean; blockers: number; warnings: number; items: LaunchItem[] };

const PLACEHOLDER = /placeholder/i;
const PENDING = /pending/i;

function plural(n: number, one: string, many: string): string {
  return n === 1 ? `1 ${one}` : `${n} ${many}`;
}

export function checkLaunch(content: SiteContent): LaunchReport {
  const items: LaunchItem[] = [];
  const add = (id: string, level: LaunchLevel, where: LaunchItem["where"], message: string) => items.push({ id, level, where, message });

  const published = content.artworks.filter((a) => a.published);
  const s = content.settings;

  // ---- blockers ----
  if (s.showPlaceholderLabel) add("labels-on", "blocker", "Home & site", 'The "Placeholder" labels are still switched on. Turn them off in Home & site when your real content is in.');
  if (PLACEHOLDER.test(s.siteName)) add("site-name", "blocker", "Home & site", "The site name still says placeholder. Put your name in Home & site.");
  if (published.length === 0) add("no-works", "blocker", "Works", "No work is published. Publish at least one work.");

  const placeholderWorks = published.filter((a) => PLACEHOLDER.test(a.title));
  if (placeholderWorks.length > 0) add("placeholder-works", "blocker", "Works", `${plural(placeholderWorks.length, "published work still has", "published works still have")} a placeholder title (${placeholderWorks.slice(0, 3).map((a) => a.title).join(", ")}${placeholderWorks.length > 3 ? ", ..." : ""}). Replace them, or hide them.`);

  const noPicture = published.filter((a) => !a.image && !PLACEHOLDER.test(a.title));
  if (noPicture.length > 0) add("no-picture", "blocker", "Works", `${plural(noPicture.length, "published work has", "published works have")} no picture (${noPicture.slice(0, 3).map((a) => a.title).join(", ")}${noPicture.length > 3 ? ", ..." : ""}). Add a picture or hide the work.`);

  if (!content.contact.email && !content.contact.whatsapp && !content.contact.instagram) add("no-contact", "blocker", "Contact", "No way to contact you. Fill in at least one of email, WhatsApp or Instagram.");
  if (!content.about.story.trim() || PLACEHOLDER.test(content.about.story)) add("about-story", "blocker", "About", "The About story is empty or still a placeholder.");
  const pendingServices = content.services.filter((c) => PENDING.test(c.body) || PLACEHOLDER.test(c.body));
  if (content.services.length === 0) add("no-services", "blocker", "Services", "No services are listed. Add what you offer.");
  else if (pendingServices.length > 0) add("services-pending", "blocker", "Services", `${plural(pendingServices.length, "service still says", "services still say")} "pending" (${pendingServices.slice(0, 3).map((c) => c.title).join(", ")}). Write the real details.`);

  // ---- warnings ----
  if (!content.about.portrait) add("no-portrait", "warning", "About", "No portrait picture on the About page. It makes the page feel personal.");
  if (!s.heroBody.trim()) add("no-intro", "warning", "Home & site", "The home page has no introduction text.");
  if (PLACEHOLDER.test(s.heroBody) || /design preview/i.test(s.heroBody)) add("intro-placeholder", "warning", "Home & site", "The home page introduction still looks like placeholder text.");
  if (s.heroTitle.trim().toLowerCase() === "artist portfolio") add("hero-default", "warning", "Home & site", 'The home page title is still the default "Artist portfolio".');
  const untitled = published.filter((a) => /^untitled work/i.test(a.title));
  if (untitled.length > 0) add("untitled", "warning", "Works", `${plural(untitled.length, "published work is", "published works are")} still called "Untitled work". Give each a real title.`);
  const sameAlt = published.filter((a) => a.image && a.image.alt.trim().toLowerCase() === a.title.trim().toLowerCase());
  if (sameAlt.length > 0) add("alt-equals-title", "warning", "Works", `${plural(sameAlt.length, "picture has", "pictures have")} alt text identical to the title. Describe what is in the picture instead (for people who cannot see it).`);
  const pendingDetails = published.filter((a) => !PLACEHOLDER.test(a.title) && [a.year, a.medium, a.size, a.availability].some((v) => PENDING.test(v)));
  if (pendingDetails.length > 0) add("details-pending", "warning", "Works", `${plural(pendingDetails.length, "work still says", "works still say")} "pending" for year, medium, size or availability.`);
  const emptyDesc = published.filter((a) => !PLACEHOLDER.test(a.title) && !a.description.trim());
  if (emptyDesc.length > 0) add("no-description", "warning", "Works", `${plural(emptyDesc.length, "work has", "works have")} no description.`);
  if (content.achievements.length === 0) add("no-achievements", "warning", "Achievements", "The Achievements page is empty. That is fine if you have nothing to add yet; it shows a short note.");
  const pendingSteps = content.steps.filter((c) => PENDING.test(c.body) || PLACEHOLDER.test(c.body));
  if (content.steps.length > 0 && pendingSteps.length > 0) add("steps-pending", "warning", "Services", `${plural(pendingSteps.length, "commission step still says", "commission steps still say")} "pending".`);

  // ---- info ----
  if (!s.allowSearchIndexing) add("search-hidden", "info", "Home & site", "Search engines are still blocked. That is right until you are happy with the site. Turn it on in Home & site when you launch.");
  else if (published.length > 0 && items.some((i) => i.level === "blocker")) add("search-open-early", "warning", "Home & site", "Search engines are allowed, but the site is not ready yet. Switch it off until the blockers are fixed.");
  if (published.length > 0 && !published.some((a) => a.featured)) add("no-featured", "info", "Works", "No work is marked Featured, so the home page shows the first six published works.");
  const emptySeries = content.series.filter((sr) => !published.some((a) => a.series === sr.id));
  if (emptySeries.length > 0) add("empty-series", "info", "Works", `${plural(emptySeries.length, "series has", "series have")} no published work, so ${emptySeries.length === 1 ? "it does" : "they do"} not show in the gallery filter (${emptySeries.map((x) => x.label).join(", ")}).`);

  const blockers = items.filter((i) => i.level === "blocker").length;
  const warnings = items.filter((i) => i.level === "warning").length;
  return { ready: blockers === 0, blockers, warnings, items };
}
