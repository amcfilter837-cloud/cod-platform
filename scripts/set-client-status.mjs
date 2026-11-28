#!/usr/bin/env node
import {
  callSubscriptionApi,
  loadClientManifest,
  parseArgs,
  saveClientManifest,
} from "./client-factory-lib.mjs";

const flags = parseArgs(process.argv.slice(2));
const slug = flags.slug;
const status = flags.status;
const dryRun = Boolean(flags.dryRun);

if (!slug || (status !== "active" && status !== "suspended")) {
  console.error("Usage: node scripts/set-client-status.mjs --slug=<slug> --status=<active|suspended> [--dry-run]");
  process.exit(1);
}

const manifest = loadClientManifest(slug);
const masterSecret = process.env.AGENCY_MASTER_SECRET ?? "";
if (!masterSecret && !dryRun) {
  console.error("Missing AGENCY_MASTER_SECRET environment variable.");
  process.exit(1);
}

await callSubscriptionApi({
  apiUrl: manifest.apiUrl,
  masterSecret,
  dryRun,
  payload: {
    clientSlug: slug,
    subscriptionStatus: status,
  },
});

if (!dryRun) {
  manifest.subscriptionStatus = status;
  saveClientManifest(slug, manifest);
}

console.log(`Updated "${slug}" status to "${status}".`);
