// Prints the launch checklist for the content saved on this computer.  Run:  npm run launch-check
import { loadContent } from "../src/content/load.ts";
import { checkLaunch } from "../src/content/launch.ts";

const MARK = { blocker: "STOP   ", warning: "CHECK  ", info: "NOTE   " } as const;

try {
  const report = checkLaunch(loadContent());
  console.log("");
  console.log("Is the site ready to launch?");
  console.log("");
  for (const level of ["blocker", "warning", "info"] as const) {
    for (const item of report.items.filter((i) => i.level === level)) {
      console.log(`  ${MARK[level]}[${item.where}] ${item.message}`);
    }
  }
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) console.log("  NOTE   NEXT_PUBLIC_SITE_URL is not set here. On Cloudflare Pages set it to your https://<name>.pages.dev address (see DEPLOYMENT.md), or share previews will point to localhost.");
  console.log("");
  console.log(report.ready ? "READY: no blockers." : `NOT READY: ${report.blockers} blocker(s) to fix (${report.warnings} warning(s)).`);
  process.exit(report.ready ? 0 : 1);
} catch (error) {
  console.error("PROBLEM: " + (error instanceof Error ? error.message : String(error)));
  process.exit(2);
}
