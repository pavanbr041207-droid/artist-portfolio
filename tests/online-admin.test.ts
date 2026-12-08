// Pure-function tests for the online admin (no network, no database).
import { test } from "node:test";
import assert from "node:assert/strict";
import { base32Decode, base32Encode, hashPassword, totpCode, verifyPassword, verifyTotp } from "../functions/_lib/crypto.ts";
import { detectImageType, IMAGE_FILE } from "../functions/_lib/images.ts";
import { sameOriginWrite } from "../functions/_lib/http.ts";
import { makeToken, tokenValid } from "../functions/_lib/session.ts";

test("password hash: right password passes, wrong fails, junk hash fails", async () => {
  const h = await hashPassword("correct horse battery", 2000);
  assert.ok(await verifyPassword("correct horse battery", h));
  assert.equal(await verifyPassword("correct horse batterY", h), false);
  assert.equal(await verifyPassword("x", "not-a-hash"), false);
  assert.equal(await verifyPassword("x", undefined), false);
});

test("one-time code matches the RFC 6238 test value", async () => {
  const secret = new TextEncoder().encode("12345678901234567890");
  assert.equal(await totpCode(secret, 1), "287082"); // time 59 s
  const b32 = base32Encode(secret);
  assert.deepEqual([...(base32Decode(b32) as Uint8Array)], [...secret]);
  assert.equal(await verifyTotp(b32, "287082", 59_000), 1);
  assert.equal(await verifyTotp(b32, "000000", 59_000), null);
  assert.equal(await verifyTotp(b32, "abc", 59_000), null);
});

test("session token: valid, expired, wrong epoch, tampered", async () => {
  const secret = "s".repeat(40);
  const now = 1_000_000;
  const t = await makeToken(secret, "3", now);
  assert.ok(await tokenValid(secret, "3", t, now + 1000));
  assert.equal(await tokenValid(secret, "4", t, now + 1000), false);
  assert.equal(await tokenValid(secret, "3", t, now + 9 * 3600 * 1000), false);
  assert.equal(await tokenValid(secret, "3", t.slice(0, -1) + (t.endsWith("a") ? "b" : "a"), now + 1000), false);
  assert.equal(await tokenValid("other".repeat(10), "3", t, now + 1000), false);
  assert.equal(await tokenValid(secret, "3", undefined, now), false);
});

test("picture type comes from the bytes", () => {
  assert.equal(detectImageType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), "jpg");
  assert.equal(detectImageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ")), "webp");
  assert.equal(detectImageType(new TextEncoder().encode("<svg onload=alert(1)>")), null);
  assert.ok(IMAGE_FILE.test("0123456789abcdef.webp"));
  assert.equal(IMAGE_FILE.test("../0123456789abcdef.webp"), false);
});

test("writes must come from our own page", () => {
  const mk = (method: string, headers: Record<string, string>) => new Request("https://site.example/api/admin/content", { method, headers });
  assert.ok(sameOriginWrite(mk("GET", {})));
  assert.equal(sameOriginWrite(mk("PUT", {})), false);
  assert.equal(sameOriginWrite(mk("PUT", { "x-admin-request": "1" })), false); // no Origin
  assert.equal(sameOriginWrite(mk("PUT", { "x-admin-request": "1", origin: "https://evil.example" })), false);
  assert.ok(sameOriginWrite(mk("PUT", { "x-admin-request": "1", origin: "https://site.example" })));
  assert.equal(sameOriginWrite(mk("PUT", { "x-admin-request": "1", origin: "https://site.example", "sec-fetch-site": "cross-site" })), false);
});
