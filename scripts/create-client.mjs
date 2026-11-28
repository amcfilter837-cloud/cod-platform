#!/usr/bin/env node
import { execSync } from "node:child_process";
import { existsSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT,
  addYearsIso,
  callSubscriptionApi,
  formatHandoverMessage,
  generatePassword,
  parseArgs,
  saveClientManifest,
} from "./client-factory-lib.mjs";

const flags = parseArgs(process.argv.slice(2));
const slug = flags.slug;
const name = flags.name;
const email = flags.email;
const domain = flags.domain;
const phone = flags.phone ?? "";
const primaryColor = flags["primary-color"] ?? "#0f766e";
const years = Number(flags.years ?? 1);
const agencyWhatsapp = flags["agency-whatsapp"] ?? process.env.AGENCY_WHATSAPP ?? "";
const password = flags.password ?? generatePassword();
const dryRun = Boolean(flags.dryRun);
const rebuild = process.argv.includes("--rebuild");

if (!slug || !/^[a-z0-9-]+$/.test(slug) || !name || !email || !domain) {
  console.error(
    "Usage: npm run create:client -- --slug=<slug> --name=\"<Store Name>\" --email=<owner@domain> --domain=<clientstore.dz> [--password=<pass>] [--phone=<phone>] [--primary-color=#0f766e] [--years=1] [--dry-run]"
  );
  process.exit(1);
}

const run = (cmd, cwd = ROOT) => {
  console.log(`$ (${cwd}) ${cmd}`);
  if (dryRun) return "";
  return execSync(cmd, { cwd, encoding: "utf8", stdio: ["inherit", "pipe", "inherit"] });
};

const dbName = `cod-${slug}-db`;
const bucketName = `cod-${slug}-media`;
const apiWorker = `cod-api-${slug}`;
const adminWorker = `cod-admin-${slug}`;
const storeWorker = `cod-store-${slug}`;

let databaseId = "00000000-0000-0000-0000-000000000000";
const d1Out = run(`npx wrangler d1 create ${dbName}`, join(ROOT, "cod-server"));
const idMatch = d1Out.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
if (idMatch) databaseId = idMatch[0];

run(`npx wrangler r2 bucket create ${bucketName}`, join(ROOT, "cod-server"));

const nowIso = new Date().toISOString();
const expiresAtIso = addYearsIso(nowIso, years);
const apiUrl = `https://api.${domain}`;
const dashboardUrl = `https://admin.${domain}`;
const storefrontUrl = `https://${domain}`;

const tempWranglerPath = join(ROOT, `.wrangler.client.${slug}.toml`);
const wranglerContent = `name = "${apiWorker}"
main = "cod-server/src/index.ts"
compatibility_date = "2024-11-27"
compatibility_flags = ["nodejs_compat", "global_fetch_strictly_public"]

[[d1_databases]]
binding = "DB"
database_name = "${dbName}"
database_id = "${databaseId}"
migrations_dir = "cod-server/src/db/migrations"

[[r2_buckets]]
binding = "MEDIA_BUCKET"
bucket_name = "${bucketName}"

[vars]
ENVIRONMENT = "production"
DEMO_MODE = "false"
WORKER_URL = "${apiUrl}"
BETTER_AUTH_URL = "${apiUrl}"
DASHBOARD_URL = "${dashboardUrl}"
STOREFRONT_URL = "${storefrontUrl}"
ALLOWED_ORIGINS = "${dashboardUrl},${storefrontUrl},https://www.${domain}"
`;

const manifest = {
  slug,
  name,
  email,
  password,
  phone,
  domain,
  primaryColor,
  dbName,
  databaseId,
  bucketName,
  workers: { api: apiWorker, dashboard: adminWorker, storefront: storeWorker },
  apiUrl,
  dashboardUrl,
  storefrontUrl,
  subscriptionPlan: "annual_pro",
  subscriptionStatus: "active",
  subscriptionStartedAt: nowIso,
  subscriptionExpiresAt: expiresAtIso,
  agencyWhatsapp,
};

if (dryRun) {
  console.log(`[dry-run] Would write ${tempWranglerPath}:\n${wranglerContent}`);
  console.log(`[dry-run] Would save manifest to clients/${slug}.json`);
} else {
  writeFileSync(tempWranglerPath, wranglerContent, "utf8");
  saveClientManifest(slug, manifest);
}

try {
  const hasPrebuilt =
    existsSync(join(ROOT, "cod-client-astro", "dist")) &&
    existsSync(join(ROOT, "cod-astro", "theme-00", "dist"));
  if (!hasPrebuilt || rebuild) {
    run("npm run build:template", ROOT);
  } else {
    console.log("[fast-deploy] Reusing pre-built dist/ artifacts (pass --rebuild to force rebuild).");
  }
  run(`npx wrangler d1 migrations apply DB --remote --config "${tempWranglerPath}"`, ROOT);
  run(`npx wrangler deploy --config "${tempWranglerPath}"`, ROOT);
  run(`npx wrangler deploy --name ${adminWorker}`, join(ROOT, "cod-client-astro"));
  run(`npx wrangler deploy --name ${storeWorker}`, join(ROOT, "cod-astro", "theme-00"));

  const masterSecret = process.env.AGENCY_MASTER_SECRET ?? "";
  if (masterSecret || dryRun) {
    await callSubscriptionApi({
      apiUrl,
      masterSecret,
      dryRun,
      payload: {
        clientSlug: slug,
        storeName: name,
        customDomain: domain,
        subscriptionPlan: "annual_pro",
        subscriptionStatus: "active",
        subscriptionStartedAt: nowIso,
        subscriptionExpiresAt: expiresAtIso,
        agencyWhatsapp,
      },
    });
  }
} finally {
  if (!dryRun) {
    rmSync(tempWranglerPath, { force: true });
  }
}

console.log(formatHandoverMessage(manifest));
