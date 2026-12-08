import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// The secret scan guards what gets packaged and uploaded, so it gets its own tests.
function scan(files: Record<string, string>): { passed: boolean; output: string } {
  const dir = mkdtempSync(join(tmpdir(), "scan-test-"));
  try {
    mkdirSync(join(dir, "scripts"));
    copyFileSync("scripts/secret-scan.sh", join(dir, "scripts", "secret-scan.sh"));
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(join(dir, name.split("/").slice(0, -1).join("/") || "."), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    const git = (...args: string[]) => execFileSync("git", ["-C", dir, ...args], { stdio: "pipe" });
    git("init", "-q");
    git("add", "-A", "-f");
    try {
      const output = execFileSync("bash", [join(dir, "scripts", "secret-scan.sh")], { stdio: "pipe" }).toString();
      return { passed: true, output };
    } catch (error) {
      const e = error as { stdout?: Buffer };
      return { passed: false, output: e.stdout ? e.stdout.toString() : "" };
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const SECRET_LINE = 'const API_KEY = "abcdef1234567890abcdef1234";'; // secret-scan: test value (made up)

test("secret scan: a clean project passes", () => {
  assert.equal(scan({ "src/a.ts": "export const a = 1;\n" }).passed, true);
});

test("secret scan: a leaked key in source is caught, and the value is not printed", () => {
  const r = scan({ "src/a.ts": SECRET_LINE + "\n" });
  assert.equal(r.passed, false);
  assert.ok(!r.output.includes("abcdef1234567890abcdef1234"), "the scan must never print the secret itself"); // secret-scan: test value (made up)
});

test("secret scan: a real .env file or private key file in Git is caught", () => {
  assert.equal(scan({ ".env": "X=1\n" }).passed, false);
  assert.equal(scan({ "keys/server.pem": "x\n" }).passed, false);
  assert.equal(scan({ ".env.example": "# nothing secret here\n" }).passed, true);
});

test("secret scan: the test-value marker works inside tests/ only, and needs the exact marker", () => {
  assert.equal(scan({ "tests/a.test.ts": SECRET_LINE + " // secret-scan: test value\n" }).passed, true);
  assert.equal(scan({ "src/a.ts": SECRET_LINE + " // secret-scan: test value\n" }).passed, false, "marker must not hide secrets in source");
  assert.equal(scan({ "tools/a.ts": SECRET_LINE + " // secret-scan: test value\n" }).passed, false);
  assert.equal(scan({ "tests/a.test.ts": SECRET_LINE + "\n" }).passed, false, "no marker, no pass");
});

test("secret scan: placeholders are allowed only in .env.example", () => {
  assert.equal(scan({ ".env.example": "# RESEND_API_KEY=server-only-secret\n" }).passed, true); // secret-scan: test value (made up)
  assert.equal(scan({ "src/a.ts": "const RESEND_API_KEY = 'server-only-secret';\n" }).passed, false); // secret-scan: test value (made up)
});
