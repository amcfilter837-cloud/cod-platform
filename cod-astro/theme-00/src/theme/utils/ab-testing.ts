import type { AstroCookies } from "astro";
import { fetchActiveAbTests, type ActiveAbTestRecord } from "@/theme/sdk";

export interface AbTestAssignment {
  abTestId: string;
  variant: "variant_a" | "variant_b";
  template: string;
  cookieName: string;
}

function pickVariant(trafficSplit = 50): "variant_a" | "variant_b" {
  const bytes = new Uint8Array(1);
  crypto.getRandomValues(bytes);
  const bucket = Math.floor((bytes[0]! / 256) * 100);
  return bucket < trafficSplit ? "variant_a" : "variant_b";
}

export async function resolveAbTestAssignment(options: {
  cookies: AstroCookies;
  url: URL;
  config: unknown;
  targetType: "storefront" | "landing_page";
  targetId?: string | null;
}): Promise<AbTestAssignment | null> {
  const { cookies, url, config, targetType, targetId = null } = options;

  // Explicit template override in URL wins over A/B test routing.
  if (url.searchParams.get("template")) return null;

  const cfg = config as {
    abTests?: ActiveAbTestRecord[];
    activeAbTest?: ActiveAbTestRecord | null;
  } | null;

  let tests: ActiveAbTestRecord[] = [];
  if (Array.isArray(cfg?.abTests)) {
    tests = cfg.abTests.filter((t) => t.status === "active");
  } else if (cfg?.activeAbTest && cfg.activeAbTest.status === "active") {
    tests = [cfg.activeAbTest];
  } else {
    tests = await fetchActiveAbTests();
  }

  const matched =
    tests.find(
      (t) =>
        t.target_type === targetType &&
        (targetId ? !t.target_id || t.target_id === targetId : !t.target_id),
    ) ?? null;

  if (!matched) return null;

  const cookieName = `partix_ab_${matched.id}`;
  const existing = cookies.get(cookieName)?.value;
  let variant: "variant_a" | "variant_b";

  if (existing === "variant_a" || existing === "variant_b") {
    variant = existing;
  } else {
    variant = pickVariant(matched.traffic_split || 50);
    cookies.set(cookieName, variant, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
      httpOnly: false,
    });
  }

  const template =
    variant === "variant_a"
      ? matched.variant_a_template
      : matched.variant_b_template;

  return {
    abTestId: matched.id,
    variant,
    template,
    cookieName,
  };
}
