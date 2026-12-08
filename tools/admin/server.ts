// Starts the admin tool on THIS computer only (127.0.0.1). Run it with:  npm run admin
// It is not part of the website. It is never uploaded or deployed. It edits content/site.json and public/uploads/.
import { appendFileSync, chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { makeSecret } from "./auth.ts";
import { createAdminHandler } from "./handlers.ts";

const root = process.env.ADMIN_ROOT ?? fileURLToPath(new URL("../../", import.meta.url));
const port = Number(process.env.ADMIN_PORT ?? "3100");
const envFile = join(root, ".env.local");

function readPasswordFromFile(): string | null {
  if (!existsSync(envFile)) return null;
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*ADMIN_PASSWORD\s*=\s*(.+?)\s*$/);
    if (m) return m[1].replace(/^["']|["']$/g, "");
  }
  return null;
}

let password = process.env.ADMIN_PASSWORD ?? readPasswordFromFile();
let created = false;
if (!password) {
  password = randomBytes(15).toString("base64url"); // 20 characters
  const line = `ADMIN_PASSWORD=${password}\n`;
  if (existsSync(envFile)) appendFileSync(envFile, (readFileSync(envFile, "utf8").endsWith("\n") ? "" : "\n") + line);
  else writeFileSync(envFile, line);
  try {
    chmodSync(envFile, 0o600);
  } catch {
    // not critical
  }
  created = true;
}
if (password.length < 10) {
  console.error("ADMIN_PASSWORD must be at least 10 characters. Edit it in .env.local, then run again.");
  process.exit(1);
}

const handler = createAdminHandler({
  root,
  uiDir: join(root, "tools", "admin-ui"),
  password,
  secret: makeSecret(), // new every start: logging in is needed again after a restart
  port,
});

const server = createServer(async (nodeReq, nodeRes) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(nodeReq.headers)) {
      if (typeof value === "string") headers.set(key, value);
      else if (Array.isArray(value)) headers.set(key, value.join(", "));
    }
    headers.set("x-client-ip", nodeReq.socket.remoteAddress ?? "unknown"); // set here, so a visitor cannot fake it
    const method = nodeReq.method ?? "GET";
    const hasBody = method !== "GET" && method !== "HEAD";
    const request = new Request(`http://${nodeReq.headers.host ?? "invalid"}${nodeReq.url ?? "/"}`, {
      method,
      headers,
      body: hasBody ? (Readable.toWeb(nodeReq) as unknown as ReadableStream) : undefined,
      duplex: "half",
    } as RequestInit);
    const response = await handler(request);
    const out: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      out[key] = value;
    });
    nodeRes.writeHead(response.status, out);
    nodeRes.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    nodeRes.writeHead(400, { "Content-Type": "text/plain" });
    nodeRes.end("Bad request");
  }
});

server.on("error", (error: NodeJS.ErrnoException) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is busy. Close the other admin window, or run with ADMIN_PORT=3101.` : String(error));
  process.exit(1);
});

server.listen(port, "127.0.0.1", () => {
  console.log("");
  console.log("  Admin tool is running (only on this computer).");
  console.log(`  Open:      http://127.0.0.1:${port}`);
  if (created) console.log(`  Password:  ${password}   (saved in .env.local, shown only this once)`);
  else console.log("  Password:  the ADMIN_PASSWORD line in .env.local");
  console.log("  Stop:      press Ctrl + C");
  console.log("");
});
