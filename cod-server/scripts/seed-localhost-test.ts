#!/usr/bin/env -S npx tsx
import { join, resolve } from "node:path";
import { getPlatformProxy } from "wrangler";
import { getDb } from "@/db";
import * as schema from "../../cod-shared/db/schema";
import { SECTORS_16 } from "../../cod-shared/templates/sectors-16";
import { storeDefaultsSql } from "../../cod-shared/starter";
import type { Env } from "@/types/env";

const cwd = join(__dirname, "..");
const CONFIG = resolve(cwd, "wrangler.toml");
const NOW = new Date().toISOString();

async function main() {
  const proxy = await getPlatformProxy<Env>({
    configPath: CONFIG,
    persist: { path: resolve(cwd, "../.wrangler-shared", "v3") },
  });

  try {
    const db = getDb(proxy.env.DB);
    const storeId = "store-local-dev";

    // Ensure base store & defaults exist
    const existingStore = await db.select().from(schema.stores).get();
    if (!existingStore) {
      await db
        .insert(schema.stores)
        .values({
          id: storeId,
          name: "Wocart Local Showcase",
          handle: "wocart-local",
          lang: "ar",
          currency: "DZD",
          currencySymbol: "دج",
          theme: "theme-00",
          createdAt: NOW,
          updatedAt: NOW,
        })
        .onConflictDoNothing()
        .run();
      for (const stmt of storeDefaultsSql({ storeId, lang: "ar" })) {
        await proxy.env.DB.prepare(stmt).run();
      }
    }

    const activeStoreId = existingStore?.id ?? storeId;

    // 1. Brand Showcase Marquee Settings
    await db
      .insert(schema.storeBrandShowcaseSettings)
      .values({
        storeId: activeStoreId,
        marqueeItemsJson: JSON.stringify([
          "تخفيضات حصرية لفترة محدودة",
          "كمية محدودة",
          "توصيل سريع خلال 24–72 ساعة لـ 69 ولاية",
          "الدفع عند الاستلام بعد المعاينة",
        ]),
        cardQuickOrderMode: "instant_modal",
        updatedAt: NOW,
      })
      .onConflictDoUpdate({
        target: schema.storeBrandShowcaseSettings.storeId,
        set: {
          marqueeItemsJson: JSON.stringify([
            "تخفيضات حصرية لفترة محدودة",
            "كمية محدودة",
            "توصيل سريع خلال 24–72 ساعة لـ 69 ولاية",
            "الدفع عند الاستلام بعد المعاينة",
          ]),
          cardQuickOrderMode: "instant_modal",
          updatedAt: NOW,
        },
      })
      .run();

    // 2. Product 1: colors_and_sizes Shoe
    await db
      .insert(schema.products)
      .values({
        id: "prod_cosmos_shoes",
        name: "حذاء رياضي كوزموس",
        description: "حذاء رياضي مريح وعصري بمزامنة كاملة للألوان والمقاسات.",
        handle: "cosmos-sneakers",
        price: 5500,
        compareAtPrice: 6500,
        costPrice: 3200,
        hasVariants: true,
        variantOptions: JSON.stringify([
          {
            name: "اللون",
            values: [
              { value: "أبيض", hexColor: "#FFFFFF" },
              { value: "أسود", hexColor: "#111827" },
            ],
          },
          {
            name: "المقاس",
            values: [
              { value: "39" },
              { value: "40" },
              { value: "41" },
              { value: "42" },
              { value: "43" },
            ],
          },
        ]),
        trackInventory: true,
        status: "active",
        createdAt: NOW,
        updatedAt: NOW,
      })
      .onConflictDoNothing()
      .run();

    const shoeSizes = ["39", "40", "41", "42", "43"];
    let pos = 1;
    for (const color of ["أبيض", "أسود"]) {
      for (const size of shoeSizes) {
        const inv = color === "أسود" ? 0 : size === "41" ? 0 : 5;
        await db
          .insert(schema.productVariants)
          .values({
            id: `var_cosmos_${color === "أبيض" ? "w" : "b"}_${size}`,
            productId: "prod_cosmos_shoes",
            variations: JSON.stringify({ اللون: color, المقاس: size }),
            price: 5500,
            compareAtPrice: 6500,
            sku: `COSMOS-${color === "أبيض" ? "WHT" : "BLK"}-${size}`,
            inventory: inv,
            isDefault: color === "أبيض" && size === "39",
            position: pos++,
            createdAt: NOW,
            updatedAt: NOW,
          })
          .onConflictDoNothing()
          .run();
      }
    }

    // 3. Product 2: colors_only Watch
    await db
      .insert(schema.products)
      .values({
        id: "prod_classic_watch",
        name: "ساعة يد كلاسيكية",
        description: "ساعة يد أنيقة مقاومة للماء بثلاثة ألوان.",
        handle: "classic-watch",
        price: 4200,
        compareAtPrice: 5000,
        costPrice: 2300,
        hasVariants: true,
        variantOptions: JSON.stringify([
          {
            name: "اللون",
            values: [
              { value: "أسود", hexColor: "#111827" },
              { value: "فضي", hexColor: "#9CA3AF" },
              { value: "ذهبي", hexColor: "#D97706" },
            ],
          },
        ]),
        trackInventory: true,
        status: "active",
        createdAt: NOW,
        updatedAt: NOW,
      })
      .onConflictDoNothing()
      .run();

    for (const [idx, color] of ["أسود", "فضي", "ذهبي"].entries()) {
      await db
        .insert(schema.productVariants)
        .values({
          id: `var_watch_${idx + 1}`,
          productId: "prod_classic_watch",
          variations: JSON.stringify({ اللون: color }),
          price: 4200,
          sku: `WATCH-CLR-${idx + 1}`,
          inventory: 8,
          isDefault: idx === 0,
          position: idx + 1,
          createdAt: NOW,
          updatedAt: NOW,
        })
        .onConflictDoNothing()
        .run();
    }

    // 4. Product 3: sizes_only Perfume
    await db
      .insert(schema.products)
      .values({
        id: "prod_royal_perfume",
        name: "عطر ملكي فاخر",
        description: "عطر ثابت برائحة العود والعنبر والفانيليا.",
        handle: "royal-perfume",
        price: 3800,
        costPrice: 1800,
        hasVariants: true,
        variantOptions: JSON.stringify([
          {
            name: "الحجم",
            values: [{ value: "30ml" }, { value: "50ml" }, { value: "100ml" }],
          },
        ]),
        trackInventory: true,
        status: "active",
        createdAt: NOW,
        updatedAt: NOW,
      })
      .onConflictDoNothing()
      .run();

    for (const [idx, size] of ["30ml", "50ml", "100ml"].entries()) {
      await db
        .insert(schema.productVariants)
        .values({
          id: `var_perfume_${size}`,
          productId: "prod_royal_perfume",
          variations: JSON.stringify({ الحجم: size }),
          price: 3800 + idx * 1200,
          sku: `PERFUME-${size.toUpperCase()}`,
          inventory: 10,
          isDefault: idx === 0,
          position: idx + 1,
          createdAt: NOW,
          updatedAt: NOW,
        })
        .onConflictDoNothing()
        .run();
    }

    // 5. Product 4: none Simple IT/Electronics
    await db
      .insert(schema.products)
      .values({
        id: "prod_canon_printer",
        name: "طابعة Canon PIXMA G3430",
        description: "طابعة متعددة الوظائف بخزان حبر اقتصادي وWi-Fi.",
        handle: "canon-pixma-g3430",
        price: 34500,
        costPrice: 28000,
        hasVariants: false,
        sku: "CANON-G3430",
        inventory: 6,
        trackInventory: true,
        status: "active",
        createdAt: NOW,
        updatedAt: NOW,
      })
      .onConflictDoNothing()
      .run();

    // 6. 16 Direct-COD Sector Landing Pages
    const productCycle = [
      "prod_cosmos_shoes",
      "prod_royal_perfume",
      "prod_canon_printer",
      "prod_classic_watch",
    ];
    for (const [idx, sector] of SECTORS_16.entries()) {
      await db
        .insert(schema.landingPages)
        .values({
          id: `lp_sector_${sector.number}`,
          slug: `lp-${sector.key.replace(/_/g, "-")}`,
          name: sector.nameAr,
          productId: productCycle[idx % productCycle.length]!,
          status: "published",
          showOnStoreHome: true,
          homeDisplayOrder: sector.number,
          sectorKey: sector.key,
          stockSyncPolicy: "realtime_variant",
          builderJson: JSON.stringify({
            templateId: "direct-cod",
            mode: "builder",
            pageDesign: sector.pageDesign,
            blocks: sector.blocks(),
          }),
          publishedAt: NOW,
          createdAt: NOW,
          updatedAt: NOW,
        })
        .onConflictDoNothing()
        .run();
    }

    // 7. Staff Accounts & Promo Code TEST10
    const staffUsers = [
      { id: "usr_owner", name: "Local Owner", email: "owner@wocart.local", role: "admin" as const },
      { id: "usr_confirm", name: "Confirmation Agent", email: "confirm@wocart.local", role: "staff" as const },
      { id: "usr_packer", name: "Warehouse Packer", email: "packer@wocart.local", role: "staff" as const },
    ];
    for (const u of staffUsers) {
      await db
        .insert(schema.users)
        .values({
          id: u.id,
          name: u.name,
          email: u.email,
          emailVerified: true,
          role: u.role,
          status: "active",
          language: "ar",
        })
        .onConflictDoNothing()
        .run();
    }

    await db
      .insert(schema.promoCodes)
      .values({
        id: "promo_test10",
        code: "TEST10",
        influencerName: "Local Test Influencer",
        discountType: "percentage",
        discountValue: 10,
        minOrderDzd: 1000,
        isActive: true,
        createdAt: NOW,
      })
      .onConflictDoNothing()
      .run();

    console.log("Seeded localhost test store, 4 variant-mode products, 16 sector landing pages, 3 staff accounts, and TEST10 promo code.");
  } finally {
    await proxy.dispose();
  }
}

void main();
