import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MESSAGES } from "../src/lib/i18n/messages.ts";

// Static checks on the source files (no browser needed). They catch real mistakes early:
// missing text, dead links, unreadable colours, classes that Tailwind 3 cannot build.

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const SOURCE_FILES = walk("src").filter((f) => /\.(ts|tsx)$/.test(f));
// UI files = everything that shows text. The content layer (src/content) holds data and file names, not interface text.
const UI_FILES = SOURCE_FILES.filter((f) => !f.includes("i18n/messages.ts") && !f.includes("src/content/"));
const read = (f: string) => readFileSync(f, "utf8");

test("every text key used in the UI exists in the English messages", () => {
  const used = new Set<string>();
  for (const f of UI_FILES) {
    for (const m of read(f).matchAll(/["']([a-z]+(?:\.[A-Za-z0-9]+)+)["']/g)) used.add(m[1]);
  }
  assert.ok(used.size > 10, "expected to find text keys in the UI files");
  const missing = [...used].filter((k) => !(k in MESSAGES.en));
  assert.deepEqual(missing, [], `keys used but not defined: ${missing.join(", ")}`);
});

test("no English text is defined but unused (no dead copy)", () => {
  const code = UI_FILES.map(read).join("\n");
  const unused = Object.keys(MESSAGES.en).filter((k) => !code.includes(`"${k}"`));
  assert.deepEqual(unused, [], `unused keys: ${unused.join(", ")}`);
});

test("every in-page link (#name) points to an element with that id", () => {
  const code = UI_FILES.map(read).join("\n");
  const targets = new Set([...code.matchAll(/["']#([a-z-]+)["']/g)].map((m) => m[1]));
  const ids = new Set([...code.matchAll(/\bid="([a-z-]+)"/g)].map((m) => m[1]));
  // Section builds ids like `${id}-title`; its callers pass literal ids, so also accept id="..." props.
  const sectionIds = new Set([...code.matchAll(/<Section\s+id="([a-z-]+)"/g)].map((m) => m[1]));
  const all = new Set([...ids, ...sectionIds]);
  const dead = [...targets].filter((t) => !all.has(t));
  assert.ok(targets.size >= 1, "expected at least the skip link");
  assert.deepEqual(dead, [], `links with no target: ${dead.join(", ")}`);
});

test("images always have alt text", () => {
  for (const f of UI_FILES) {
    for (const m of read(f).matchAll(/<img\b[^>]*>/g)) {
      assert.ok(/\balt=/.test(m[0]), `${f}: <img> without alt`);
    }
  }
});

test("no opacity modifiers on token colours (Tailwind 3 cannot build them)", () => {
  const bad: string[] = [];
  for (const f of UI_FILES) {
    for (const m of read(f).matchAll(/\b(?:bg|text|border|ring|fill|stroke)-(?:surface|ink|muted|line|accent)\/\d+/g)) {
      bad.push(`${f}: ${m[0]}`);
    }
  }
  assert.deepEqual(bad, []);
});

function luminance(hex: string): number {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]);
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("text colours meet WCAG AA contrast (4.5:1)", () => {
  const css = read("src/app/globals.css");
  const token = (name: string) => {
    const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
    assert.ok(m, `token --color-${name} not found`);
    return m![1];
  };
  const pairs: [string, string, string][] = [
    ["ink", "surface", "body text"],
    ["muted", "surface", "secondary text"],
    ["accent", "surface", "links and secondary button"],
    ["surface", "accent", "primary button text"],
  ];
  for (const [fg, bg, what] of pairs) {
    const ratio = contrast(token(fg), token(bg));
    assert.ok(ratio >= 4.5, `${what}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1 (needs 4.5)`);
  }
});

test("layout supports phones in landscape and portrait, and laptops", () => {
  const cfg = read("tailwind.config.ts");
  assert.ok(/short:\s*\{\s*raw:\s*"\(max-height: 500px\) and \(orientation: landscape\)"/.test(cfg), "short landscape screen missing");
  const code = UI_FILES.map(read).join("\n");
  for (const variant of ["sm:", "md:", "lg:", "short:"]) {
    assert.ok(code.includes(variant), `no ${variant} rules used in the UI`);
  }
  const layout = read("src/app/layout.tsx");
  assert.ok(layout.includes('viewportFit: "cover"') && layout.includes('width: "device-width"'), "viewport settings missing");
});

test("touch targets: buttons and menu links are at least 44px tall", () => {
  const nav = read("src/components/MobileNav.tsx");
  assert.ok(nav.includes("min-h-11") && nav.includes("min-h-12"));
  assert.ok(read("src/app/globals.css").includes("min-height: 2.75rem"));
});

test("header keeps its stacking layer in landscape (regression: menu opened under the artwork)", () => {
  const header = read("src/components/SiteHeader.tsx");
  assert.ok(header.includes("z-20"), "header needs z-20 so the open menu sits above the page");
  assert.ok(!header.includes("short:static"), "short:static would switch z-20 off and hide the menu behind the artwork");
});
