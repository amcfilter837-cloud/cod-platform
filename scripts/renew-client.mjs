#!/usr/bin/env node
import {
  addYearsIso,
  callSubscriptionApi,
  loadClientManifest,
  parseArgs,
  saveClientManifest,
} from "./client-factory-lib.mjs";

const flags = parseArgs(process.argv.slice(2));
const slug = flags.slug;
const years = Number(flags.years ?? 1);
const dryRun = Boolean(flags.dryRun);

if (!slug) {
  console.error("Usage: npm run renew:client -- --slug=<slug> [--years=1] [--dry-run]");
  process.exit(1);
}

const manifest = loadClientManifest(slug);
const baseDate =
  manifest.subscriptionExpiresAt && Date.parse(manifest.subscriptionExpiresAt) > Date.now()
    ? manifest.subscriptionExpiresAt
    : new Date().toISOString();
const nextExpiry = addYearsIso(baseDate, years);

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
    subscriptionStatus: "active",
    subscriptionExpiresAt: nextExpiry,
  },
});

if (!dryRun) {
  manifest.subscriptionStatus = "active";
  manifest.subscriptionExpiresAt = nextExpiry;
  saveClientManifest(slug, manifest);
}

console.log(`Renewed "${slug}" until ${nextExpiry.slice(0, 10)}.`);
