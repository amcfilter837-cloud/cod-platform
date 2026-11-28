#!/usr/bin/env node
/**
 * One-Command White-Label Merchant Deployment CLI
 * Usage:
 *   npm run deploy:merchant -- --slug=merchant-name [--dry-run]
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const slugArg = args.find((a) => a.startsWith("--slug="))?.slice("--slug=".length);
const dryRun = args.includes("--dry-run");

if (!slugArg || !/^[a-z0-9-]+$/.test(slugArg)) {
  console.error("Usage: npm run deploy:merchant -- --slug=<lowercase-slug> [--dry-run]");
  process.exit(1);
}

const brandPath = join(ROOT, "branding", "brand.config.json");
if (!existsSync(brandPath)) {
  console.error(`Missing ${brandPath}`);
  process.exit(1);
}
const brand = JSON.parse(readFileSync(brandPath, "utf8"));

const run = (cmd, cwd = ROOT) => {
  console.log(`\n$ (${cwd}) ${cmd}`);
  if (!dryRun) {
    execSync(cmd, { cwd, stdio: "inherit" });
  }
};

console.log(`\n=== White-Label Deployment: ${brand.storeName} (${slugArg}) ===`);

// 1. Sync branding assets and config
run("node scripts/sync-branding.mjs", ROOT);

// 2. Provision isolated Cloudflare D1 & R2 resources
const dbName = `${slugArg}-db`;
const bucketName = `${slugArg}-media`;
console.log(`\n[2/4] Provisioning Cloudflare resources (${dbName}, ${bucketName})...`);
try {
  run(`npx wrangler d1 create ${dbName}`, join(ROOT, "cod-server"));
} catch {
  console.log(`[info] D1 database ${dbName} may already exist, continuing...`);
}
try {
  run(`npx wrangler r2 bucket create ${bucketName}`, join(ROOT, "cod-server"));
} catch {
  console.log(`[info] R2 bucket ${bucketName} may already exist, continuing...`);
}

// 3. Apply D1 SQL migrations & seed clean store + admin
console.log("\n[3/4] Running remote D1 migrations & clean seed...");
run("npm run db:migrate:remote", join(ROOT, "cod-server"));
run(`npx tsx scripts/seed-store.ts --remote --store-id=store-${slugArg}`, join(ROOT, "cod-server"));
run("node scripts/seed-admin.mjs --remote", join(ROOT, "cod-client-astro"));

// 4. Deploy API Server, Merchant Dashboard, and Storefront
console.log("\n[4/4] Deploying Workers to Cloudflare...");
run(`npx wrangler deploy --name ${slugArg}-api`, join(ROOT, "cod-server"));
run(`npx wrangler deploy --name ${slugArg}-admin`, join(ROOT, "cod-client-astro"));
run(`npx wrangler deploy --name ${slugArg}-store`, join(ROOT, "cod-astro", "theme-00"));

console.log(`
=== Deployment Complete for "${brand.storeName}" ===
Live Workers:
  - Storefront: https://${slugArg}-store.<your-subdomain>.workers.dev
  - Dashboard:  https://${slugArg}-admin.<your-subdomain>.workers.dev
  - API Server: https://${slugArg}-api.<your-subdomain>.workers.dev

Custom Domain DNS (CNAME) Instructions:
  1. Storefront:  ${brand.domain}       -> CNAME to ${slugArg}-store.<your-subdomain>.workers.dev
  2. Dashboard:   app.${brand.domain}   -> CNAME to ${slugArg}-admin.<your-subdomain>.workers.dev
  3. API Server:  api.${brand.domain}   -> CNAME to ${slugArg}-api.<your-subdomain>.workers.dev
`);
