#!/usr/bin/env node
/**
 * Syncs central white-label configuration (`branding/brand.config.json`)
 * and brand assets (`branding/assets/*`) into `cod-client-astro` and
 * `cod-astro/theme-00`.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const BRAND_DIR = join(ROOT, "branding");
const CONFIG_PATH = join(BRAND_DIR, "brand.config.json");
const ASSETS_DIR = join(BRAND_DIR, "assets");

if (!existsSync(CONFIG_PATH)) {
  throw new Error(`Missing ${CONFIG_PATH}`);
}

const brand = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));

const ensureDir = (dir) => mkdirSync(dir, { recursive: true });
const copyIfExists = (src, dest) => {
  if (!existsSync(src)) return;
  ensureDir(resolve(dest, ".."));
  copyFileSync(src, dest);
};

// 1. Copy assets into theme-00/public and cod-client-astro/public + src/images
const targets = [
  join(ROOT, "cod-astro", "theme-00", "public"),
  join(ROOT, "cod-client-astro", "public"),
];

for (const dir of targets) {
  copyIfExists(join(ASSETS_DIR, "logo.svg"), join(dir, "logo.svg"));
  copyIfExists(join(ASSETS_DIR, "logo-dark.svg"), join(dir, "logo-dark.svg"));
  copyIfExists(join(ASSETS_DIR, "favicon.ico"), join(dir, "favicon.ico"));
}

copyIfExists(join(ASSETS_DIR, "logo.svg"), join(ROOT, "cod-client-astro", "src", "images", "logo-codflow.svg"));
copyIfExists(join(ASSETS_DIR, "logo-dark.svg"), join(ROOT, "cod-client-astro", "src", "images", "logo-codflow-light.svg"));

// 2. Write generated brand.json consumed by cod-client-astro
const clientBrandPath = join(ROOT, "cod-client-astro", "src", "brand.json");
writeFileSync(
  clientBrandPath,
  JSON.stringify(
    {
      storeName: brand.storeName,
      storeNameAr: brand.storeNameAr,
      primaryColor: brand.primaryColor,
      supportEmail: brand.supportEmail,
      supportPhone: brand.supportPhone,
      domain: brand.domain,
    },
    null,
    2,
  ) + "\n",
);

// 3. Update PWA manifest.webmanifest with merchant's brand name and color
const manifestPath = join(ROOT, "cod-client-astro", "public", "manifest.webmanifest");
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.name = brand.storeNameAr || brand.storeName;
  manifest.short_name = brand.storeName;
  manifest.description = brand.taglineAr || brand.taglineEn;
  manifest.theme_color = brand.primaryColor || "#111827";
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}

console.log(`[sync-branding] Applied "${brand.storeName}" (${brand.domain}) across storefront and dashboard.`);
