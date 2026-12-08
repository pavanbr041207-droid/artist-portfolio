// Makes the secrets for the online admin. Prints them on screen only; nothing is saved to disk.
// Run:  npm run online:secrets   then paste each value into Cloudflare (Settings > Variables and Secrets, type "Secret").
import { base32Encode, hashPassword, randomBytes, toB64 } from "../../functions/_lib/crypto.ts";

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    if (!stdin.isTTY) {
      stdin.setEncoding("utf8");
      stdin.once("data", (d) => resolve(String(d).split(/\r?\n/)[0]));
      return;
    }
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let buf = "";
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === "\r" || c === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(buf);
          return;
        }
        if (c === "\u0003") process.exit(130);
        if (c === "\u007f" || c === "\b") buf = buf.slice(0, -1);
        else buf += c;
      }
    };
    stdin.on("data", onData);
  });
}

function token(bytes: number): string {
  return toB64(randomBytes(bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function main(): Promise<void> {
  console.log("Choose the admin password. At least 12 characters; a few random words is good. Typing is hidden.");
  const a = await ask("Password: ");
  if (a.length < 12) {
    console.error("Too short (12 or more characters). Nothing was made.");
    process.exit(1);
  }
  const b = await ask("Again:    ");
  if (a !== b) {
    console.error("The two passwords differ. Nothing was made.");
    process.exit(1);
  }
  const totp = base32Encode(randomBytes(20));
  console.log("\n===== Paste these into Cloudflare as SECRETS (Pages project > Settings > Variables and secrets) =====\n");
  console.log(`ADMIN_PASSWORD_HASH=${await hashPassword(a)}`);
  console.log(`SESSION_SECRET=${token(48)}`);
  console.log(`EXPORT_TOKEN=${token(48)}`);
  console.log(`TOTP_SECRET=${totp}   (optional but recommended: second step with an authenticator app)`);
  console.log("\nAuthenticator app: add an account manually (time based) with the TOTP_SECRET above, or use this link on your phone:");
  console.log(`otpauth://totp/Site%20admin?secret=${totp}&issuer=Site%20admin`);
  console.log("\nAlso needed (not secret):  SYNC_URL=https://<your-project>.pages.dev  and  NODE_VERSION=22  as build variables.");
  console.log("Keep EXPORT_TOKEN identical in the Production AND build settings. Do not save this screen in a file or send it by chat.");
}

main();
