#!/usr/bin/env node
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const direct = args.includes("--direct");
const msg = args.find((a) => !a.startsWith("--")) ?? "chore: ship updates";

const run = (cmd, cwd = ROOT) => {
  console.log(`\n$ (${cwd}) ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit" });
};

run("npm run typecheck");

const status = execSync("git status --short", { cwd: ROOT, encoding: "utf8" }).trim();
if (status) {
  run("git add -A");
  run(`git commit -m ${JSON.stringify(msg)}`);
  run("git push origin main");
} else {
  console.log("Working tree clean; pushing existing commits...");
  run("git push origin main");
}

if (direct) {
  run("npx wrangler d1 migrations apply DB --remote", join(ROOT, "cod-server"));
  run("npx wrangler deploy --env=\"\"", join(ROOT, "cod-server"));
  run("npm run build && npx wrangler deploy", join(ROOT, "cod-client-astro"));
  run("npm run build && npx wrangler deploy", join(ROOT, "cod-astro", "theme-00"));
}
