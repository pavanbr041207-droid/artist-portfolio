import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  DEFAULT_CONTENT, IMAGE_SRC_PATTERN, LIMITS, cleanText, featuredArtworks, getArtwork, neighbours, paragraphs,
  publishedArtworks, seriesLabel, slugify, uniqueSlug, validateContent,
} from "../src/content/schema.ts";
import type { SiteContent } from "../src/content/schema.ts";
import { loadContent } from "../src/content/load.ts";

const clone = (): SiteContent => JSON.parse(JSON.stringify(DEFAULT_CONTENT));
const errorsOf = (input: unknown): string[] => {
  const r = validateContent(input);
  return r.ok ? [] : r.errors;
};

// ---- the starting content and the real file ----

test("starting content is valid and clearly placeholder", () => {
  const r = validateContent(DEFAULT_CONTENT);
  assert.equal(r.ok, true);
  assert.ok(DEFAULT_CONTENT.artworks.length >= 6);
  assert.ok(DEFAULT_CONTENT.artworks.every((a) => /placeholder/i.test(a.title)));
  assert.equal(DEFAULT_CONTENT.settings.allowSearchIndexing, false, "site must start hidden from search engines");
  assert.ok(DEFAULT_CONTENT.artworks.every((a) => a.image === null), "no real pictures in the starting content");
});

test("content/site.json (whatever the artist saved) is valid and its pictures exist", () => {
  const content = loadContent(); // throws with a clear message if the file is broken
  for (const a of content.artworks) {
    if (a.image) assert.ok(existsSync(join("public", a.image.src)), `missing file for ${a.slug}: ${a.image.src}`);
  }
  if (content.about.portrait) assert.ok(existsSync(join("public", content.about.portrait.src)), "missing portrait file");
});

// ---- validation: good input ----

test("valid edits are accepted and cleaned (spaces trimmed, line breaks unified)", () => {
  const c = clone();
  c.settings.siteName = "  Asha Rao  ";
  c.about.story = "One\r\n\r\nTwo";
  const r = validateContent(c);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.value.settings.siteName, "Asha Rao");
    assert.equal(r.value.about.story, "One\n\nTwo");
  }
});

test("a work with a real uploaded picture and alt text is accepted", () => {
  const c = clone();
  c.artworks[0].image = { src: "/uploads/0123456789abcdef.webp", alt: "A blue painting" };
  assert.equal(errorsOf(c).length, 0);
});

// ---- validation: bad input, in plain words ----

test("missing required fields are reported with the work's name", () => {
  const c = clone();
  c.artworks[1].title = "   ";
  c.settings.siteName = "";
  const e = errorsOf(c).join("|");
  assert.match(e, /Work #2: title is required/);
  assert.match(e, /Site name is required/);
});

test("a picture without alt text is refused (accessibility)", () => {
  const c = clone();
  c.artworks[0].image = { src: "/uploads/0123456789abcdef.webp", alt: "  " };
  assert.match(errorsOf(c).join("|"), /alt text/);
});

test("picture addresses must be uploaded files: no web addresses, no paths, no scripts", () => {
  for (const bad of ["https://evil.example/x.webp", "/uploads/../../etc/passwd", "/uploads/short.webp", "javascript:alert(1)", "/uploads/0123456789abcdef.svg", "/uploads/0123456789ABCDEF.webp", "/uploads/0123456789abcdef.webp?x=1"]) {
    const c = clone();
    c.artworks[0].image = { src: bad, alt: "x" };
    assert.ok(errorsOf(c).length > 0, `accepted bad picture address: ${bad}`);
    assert.equal(IMAGE_SRC_PATTERN.test(bad), false);
  }
});

test("a work must belong to an existing series", () => {
  const c = clone();
  c.artworks[0].series = "nope";
  assert.match(errorsOf(c).join("|"), /choose a series/);
});

test("duplicate names get unique addresses instead of clashing", () => {
  const c = clone();
  c.artworks[1].slug = c.artworks[0].slug;
  const r = validateContent(c);
  assert.ok(r.ok);
  if (r.ok) assert.equal(new Set(r.value.artworks.map((a) => a.slug)).size, r.value.artworks.length);
});

test("bad email is refused; empty email is fine", () => {
  const c = clone();
  c.contact.email = "not-an-email";
  assert.match(errorsOf(c).join("|"), /Email/);
  c.contact.email = "";
  assert.equal(errorsOf(c).length, 0);
});

test("hostile input cannot break the content: wrong types, huge text, control characters, script tags stay plain text", () => {
  assert.ok(errorsOf(null).length > 0);
  assert.ok(errorsOf("string").length > 0);
  assert.ok(errorsOf([]).length > 0);
  const c = clone() as unknown as Record<string, unknown>;
  c.artworks = "not a list";
  assert.match(errorsOf(c).join("|"), /must be a list/);
  const d = clone();
  d.about.story = "x".repeat(LIMITS.longText + 5000);
  const r = validateContent(d);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.value.about.story.length, LIMITS.longText);
  const e = clone();
  e.settings.siteName = "A\u0000B\u0007C";
  const r2 = validateContent(e);
  assert.ok(r2.ok);
  if (r2.ok) assert.ok(!/[\u0000-\u001F]/.test(r2.value.settings.siteName));
  const f = clone();
  f.artworks[0].title = '<script>alert("x")</script>';
  const r3 = validateContent(f);
  assert.ok(r3.ok);
  if (r3.ok) assert.equal(r3.value.artworks[0].title, '<script>alert("x")</script>'); // stored as text; React shows it as text
});

test("too many entries are reported", () => {
  const c = clone();
  c.steps = Array.from({ length: LIMITS.steps + 3 }, (_, i) => ({ id: `s${i}`, title: `Step ${i}`, body: "" }));
  assert.match(errorsOf(c).join("|"), /at most/);
});

// ---- helpers ----

test("slugify and uniqueSlug", () => {
  assert.equal(slugify("Blue Hour / No. 3"), "blue-hour-no-3");
  assert.equal(slugify("Café déjà vu"), "cafe-deja-vu");
  assert.equal(slugify("!!!"), "work");
  assert.equal(slugify("ಕನ್ನಡ"), "work"); // non-Latin titles still get a safe address
  assert.ok(slugify("a".repeat(200)).length <= 60);
  assert.equal(uniqueSlug("Blue", ["blue"]), "blue-2");
  assert.equal(uniqueSlug("Blue", ["blue", "blue-2"]), "blue-3");
  assert.equal(uniqueSlug("Blue", []), "blue");
});

test("cleanText and paragraphs", () => {
  assert.equal(cleanText("  hi\tthere\n", 50), "hi there");
  assert.equal(cleanText(42, 50), "");
  assert.equal(cleanText("abcdef", 3), "abc");
  assert.deepEqual(paragraphs("One\n\nTwo\n \n\nThree"), ["One", "Two", "Three"]);
  assert.deepEqual(paragraphs(""), []);
});

test("published, featured, neighbours and series helpers", () => {
  const c = clone();
  c.artworks[0].published = false;
  assert.equal(publishedArtworks(c).length, c.artworks.length - 1);
  assert.ok(publishedArtworks(c).every((a) => a.published));
  c.artworks.forEach((a) => (a.featured = false));
  assert.equal(featuredArtworks(c).length, 6, "with none featured, the first six are used");
  c.artworks[3].featured = true;
  assert.equal(featuredArtworks(c).length, 1);
  const list = publishedArtworks(c);
  assert.equal(neighbours(list, list[0].slug).prev.slug, list[list.length - 1].slug);
  assert.equal(neighbours(list, list[list.length - 1].slug).next.slug, list[0].slug);
  assert.equal(getArtwork(list, "nope"), undefined);
  assert.equal(seriesLabel(c, "series-two"), "Series two");
  assert.equal(seriesLabel(c, "ghost"), "ghost");
});
