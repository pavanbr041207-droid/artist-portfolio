import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CONTENT } from "../src/content/schema.ts";
import type { SiteContent } from "../src/content/schema.ts";
import { checkLaunch } from "../src/content/launch.ts";

const clone = (): SiteContent => JSON.parse(JSON.stringify(DEFAULT_CONTENT));

/** Content that has been fully filled in by a real artist. */
function realContent(): SiteContent {
  const c = clone();
  c.settings = { siteName: "Asha Rao", heroTitle: "Paintings of water and light", heroBody: "Original paintings and commissions.", showPlaceholderLabel: false, allowSearchIndexing: true };
  c.contact = { email: "asha@example.com", whatsapp: "", instagram: "", location: "Bengaluru", hours: "" };
  c.about = { story: "I paint water and light.", approach: "Slow layers of oil.", portrait: { src: "/uploads/aaaaaaaaaaaaaaaa.webp", alt: "Asha in her studio" } };
  c.artworks = [
    { slug: "blue-hour", title: "Blue Hour", series: "series-one", year: "2025", medium: "Oil on canvas", size: "60 x 80 cm", availability: "Available", description: "Evening light.", image: { src: "/uploads/bbbbbbbbbbbbbbbb.webp", alt: "A blue evening sky over still water" }, featured: true, published: true },
  ];
  c.achievements = [{ id: "prize", year: "2024", title: "Local Art Prize", place: "Bengaluru", description: "" }];
  c.services = [{ id: "commissions", title: "Commissions", body: "Portraits from your photographs." }];
  c.steps = [{ id: "enquire", title: "Enquire", body: "Send me a message." }];
  return c;
}
const ids = (c: SiteContent) => checkLaunch(c).items.map((i) => i.id);
const level = (c: SiteContent, id: string) => checkLaunch(c).items.find((i) => i.id === id)?.level;

test("the starting placeholder content is NOT ready, and says what to fix in plain words", () => {
  const r = checkLaunch(DEFAULT_CONTENT);
  assert.equal(r.ready, false);
  assert.ok(r.blockers >= 5);
  for (const id of ["labels-on", "site-name", "placeholder-works", "no-contact", "about-story", "services-pending"]) assert.ok(ids(DEFAULT_CONTENT).includes(id), `missing blocker ${id}`);
  for (const item of r.items) assert.ok(item.message.length > 20 && item.where, "every item needs a message and a place to fix it");
});

test("fully filled-in content is ready, with no blockers", () => {
  const r = checkLaunch(realContent());
  assert.equal(r.ready, true, JSON.stringify(r.items.filter((i) => i.level === "blocker")));
  assert.equal(r.blockers, 0);
});

test("each blocker appears when its problem appears, and goes away when fixed", () => {
  const cases: [string, (c: SiteContent) => void][] = [
    ["labels-on", (c) => { c.settings.showPlaceholderLabel = true; }],
    ["site-name", (c) => { c.settings.siteName = "Artist name (placeholder)"; }],
    ["no-works", (c) => { c.artworks[0].published = false; }],
    ["placeholder-works", (c) => { c.artworks[0].title = "Placeholder artwork 9"; }],
    ["no-picture", (c) => { c.artworks[0].image = null; }],
    ["no-contact", (c) => { c.contact.email = ""; }],
    ["about-story", (c) => { c.about.story = "  "; }],
    ["no-services", (c) => { c.services = []; }],
    ["services-pending", (c) => { c.services[0].body = "Details pending."; }],
  ];
  for (const [id, break_] of cases) {
    const c = realContent();
    assert.ok(!ids(c).includes(id), `${id} present before breaking`);
    break_(c);
    assert.equal(level(c, id), "blocker", `${id} should be a blocker`);
    assert.equal(checkLaunch(c).ready, false);
  }
});

test("a hidden placeholder work is not a blocker (only published works count)", () => {
  const c = realContent();
  c.artworks.push({ ...c.artworks[0], slug: "p", title: "Placeholder artwork 1", image: null, published: false });
  assert.equal(checkLaunch(c).ready, true);
});

test("warnings do not block launch", () => {
  const c = realContent();
  c.about.portrait = null;
  c.settings.heroBody = "";
  c.settings.heroTitle = "Artist portfolio";
  c.artworks[0].image!.alt = "blue hour";
  c.artworks[0].medium = "Medium pending";
  c.artworks[0].description = "";
  c.achievements = [];
  c.steps[0].body = "Details pending.";
  const r = checkLaunch(c);
  assert.equal(r.ready, true);
  for (const id of ["no-portrait", "no-intro", "hero-default", "alt-equals-title", "details-pending", "no-description", "no-achievements", "steps-pending"]) assert.equal(level(c, id), "warning", id);
  assert.ok(r.warnings >= 8);
});

test("untitled drafts are flagged for a real title, but only once published", () => {
  const c = realContent();
  c.artworks[0].title = "Untitled work 3";
  assert.equal(level(c, "untitled"), "warning");
  c.artworks[0].published = false;
  assert.ok(!ids(c).includes("untitled"), "hidden drafts must not be nagged about");
});

test("search engines: hidden is a note, open-too-early is a warning", () => {
  const hidden = realContent();
  hidden.settings.allowSearchIndexing = false;
  assert.equal(level(hidden, "search-hidden"), "info");
  const early = clone();
  early.settings.allowSearchIndexing = true;
  assert.equal(level(early, "search-open-early"), "warning");
  assert.ok(!ids(realContent()).includes("search-open-early"));
});

test("info notes: no featured work, empty series", () => {
  const c = realContent();
  c.artworks[0].featured = false;
  assert.equal(level(c, "no-featured"), "info");
  assert.equal(level(c, "empty-series"), "info");
});
