import { validateAlgerianPhone } from "../phone/algeria";

export type AntifraudMode = "smart_risk" | "strict_otp" | "off";
export type OrderBlacklistEntryType = "phone_hash" | "device_hash" | "ip_hash";

export type RiskReasonCode =
  | "prior_retour"
  | "duplicate_24h"
  | "non_dz_ip"
  | "fast_submission"
  | "suspicious_name"
  | "rate_limit_exceeded";

export interface RiskScoringInput {
  priorRetourCount: number;
  hasDuplicate24h: boolean;
  countryCode?: string | null;
  submissionElapsedMs?: number | null;
  customerName: string;
  hourlyDeviceOrderCount?: number;
  maxOrdersPerHourPerDevice?: number;
}

export interface RiskScoringResult {
  score: number;
  reasons: RiskReasonCode[];
}

const JUNK_NAMES = new Set([
  "test",
  "tester",
  "azerty",
  "qwerty",
  "asdf",
  "asdfg",
  "aaa",
  "bbb",
  "zzz",
  "xxx",
  "fake",
  "spam",
  "admin",
  "user",
  "client",
  "none",
  "null",
  "123",
  "1234",
  "12345",
  "123456",
  "تست",
  "تجربة",
]);

export function validateCustomerName(rawName: string): {
  valid: boolean;
  normalized: string;
  reason?: "too_short" | "junk_pattern" | "repeated_chars" | "digits_only";
} {
  const normalized = (rawName ?? "").trim().replace(/\s+/g, " ");
  if (normalized.length < 2) {
    return { valid: false, normalized, reason: "too_short" };
  }
  const lower = normalized.toLowerCase();
  if (JUNK_NAMES.has(lower)) {
    return { valid: false, normalized, reason: "junk_pattern" };
  }
  if (/^\d+$/.test(normalized)) {
    return { valid: false, normalized, reason: "digits_only" };
  }
  if (/(.)\1{3,}/u.test(normalized)) {
    return { valid: false, normalized, reason: "repeated_chars" };
  }
  return { valid: true, normalized };
}

export function isSuspiciousCustomerName(rawName: string): boolean {
  return !validateCustomerName(rawName).valid;
}

export function computeOrderRiskScore(input: RiskScoringInput): RiskScoringResult {
  let score = 0;
  const reasons: RiskReasonCode[] = [];

  if (input.priorRetourCount > 0) {
    score += 35;
    reasons.push("prior_retour");
  }

  if (input.hasDuplicate24h) {
    score += 40;
    reasons.push("duplicate_24h");
  }

  const cc = (input.countryCode ?? "").trim().toUpperCase();
  if (cc && cc !== "DZ" && cc !== "XX" && cc !== "T1") {
    score += 25;
    reasons.push("non_dz_ip");
  }

  if (
    typeof input.submissionElapsedMs === "number" &&
    input.submissionElapsedMs >= 0 &&
    input.submissionElapsedMs < 4000
  ) {
    score += 20;
    reasons.push("fast_submission");
  }

  if (isSuspiciousCustomerName(input.customerName)) {
    score += 25;
    reasons.push("suspicious_name");
  }

  if (
    typeof input.hourlyDeviceOrderCount === "number" &&
    typeof input.maxOrdersPerHourPerDevice === "number" &&
    input.maxOrdersPerHourPerDevice > 0 &&
    input.hourlyDeviceOrderCount >= input.maxOrdersPerHourPerDevice
  ) {
    score += 30;
    reasons.push("rate_limit_exceeded");
  }

  return {
    score: Math.min(100, score),
    reasons,
  };
}

export { validateAlgerianPhone };
