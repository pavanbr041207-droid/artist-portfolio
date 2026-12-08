import { test } from "node:test";
import assert from "node:assert/strict";
import { t } from "../src/lib/i18n/translate.ts";
import { isLocale, LOCALES } from "../src/lib/i18n/config.ts";

test("V1 locales are en, kn, hi", () => {
  assert.deepEqual([...LOCALES], ["en", "kn", "hi"]);
});

test("isLocale accepts supported and rejects unsupported", () => {
  assert.equal(isLocale("kn"), true);
  assert.equal(isLocale("fr"), false);
  assert.equal(isLocale(""), false);
});

test("English returns own text, not fallback", () => {
  const r = t("en", "nav.gallery");
  assert.equal(r.isFallback, false);
  assert.equal(r.isMissing, false);
  assert.ok(r.text.length > 0);
});

test("Kannada/Hindi fall back to English and are flagged (no invented translation)", () => {
  for (const loc of ["kn", "hi"] as const) {
    const r = t(loc, "nav.gallery");
    assert.equal(r.isFallback, true);
    assert.equal(r.text, t("en", "nav.gallery").text);
  }
});

test("unknown key is flagged missing, returns key", () => {
  const r = t("en", "does.not.exist");
  assert.equal(r.isMissing, true);
  assert.equal(r.text, "does.not.exist");
});
