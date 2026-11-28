import { describe, expect, it, vi } from "vitest";
import { purgeExpiredDemoSandbox } from "./demo-cleanup";
import type { Env } from "@/types/env";

function createMockEnv(demoMode: string) {
  const deletedR2Keys: string[] = [];
  const executedSql: Array<{ sql: string; args: unknown[] }> = [];

  const mockDb = {
    prepare(sql: string) {
      let args: unknown[] = [];
      return {
        bind(...b: unknown[]) {
          args = b;
          return this;
        },
        async run() {
          executedSql.push({ sql, args });
          return { meta: { changes: sql.includes("DELETE FROM") ? 1 : 0 } };
        },
        async all() {
          executedSql.push({ sql, args });
          if (sql.includes("FROM demo_ephemeral_media")) {
            return { results: [{ id: "m1", r2_key: "ephemeral/old.webp" }] };
          }
          return { results: [] };
        },
        async first() {
          executedSql.push({ sql, args });
          return null;
        },
      };
    },
  };

  const env = {
    DEMO_MODE: demoMode,
    DB: mockDb as unknown as D1Database,
    MEDIA_BUCKET: {
      delete: vi.fn(async (key: string) => {
        deletedR2Keys.push(key);
      }),
    } as unknown as R2Bucket,
  } as unknown as Env;

  return { env, deletedR2Keys, executedSql };
}

describe("purgeExpiredDemoSandbox", () => {
  it("skips cleanup when DEMO_MODE is not true", async () => {
    const { env, deletedR2Keys, executedSql } = createMockEnv("false");
    const report = await purgeExpiredDemoSandbox(env, new Date("2026-11-28T12:00:00Z"));
    expect(report.skipped).toBe(true);
    expect(deletedR2Keys).toEqual([]);
    expect(executedSql).toEqual([]);
  });

  it("purges expired is_demo_seed=0 records and R2 keys older than 24h while preserving is_demo_seed=1", async () => {
    const { env, deletedR2Keys, executedSql } = createMockEnv("true");
    const now = new Date("2026-11-28T12:00:00.000Z");
    const expectedCutoff = "2026-11-27T12:00:00.000Z";

    const report = await purgeExpiredDemoSandbox(env, now);
    expect(report.skipped).toBe(false);
    expect(report.deletedMediaKeys).toBe(1);
    expect(deletedR2Keys).toEqual(["ephemeral/old.webp"]);

    const deleteQueries = executedSql.filter((q) => q.sql.startsWith("DELETE FROM") && !q.sql.includes("demo_ephemeral_media"));
    expect(deleteQueries.length).toBeGreaterThanOrEqual(8);
    for (const q of deleteQueries) {
      expect(q.sql).toContain("is_demo_seed = 0");
      expect(q.sql).toContain("created_at <= ?1");
      expect(q.args).toEqual([expectedCutoff]);
    }

    const stockRestore = executedSql.find((q) => q.sql.includes("UPDATE products SET stock_quantity = 50"));
    expect(stockRestore?.sql).toContain("is_demo_seed = 1");
  });
});
