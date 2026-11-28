/**
 * Shared Algerian Mobile Phone Normalization & Anti-Fake Firewall
 */

export function normalizeAlgerianPhone(raw: string): string {
  const digits = raw.replace(/[\s\-().+]/g, "");
  if (digits.startsWith("00213")) return `0${digits.slice(5)}`;
  if (digits.startsWith("213") && digits.length >= 12) return `0${digits.slice(3)}`;
  return digits;
}

export function isFakeAlgerianPhone(normalized: string): boolean {
  const body = normalized.slice(2); // 8 digits after 05/06/07
  if (body.length !== 8) return true;

  // All identical digits after prefix (e.g., 0555555555, 0600000000)
  if (/^(\d)\1{7}$/.test(body)) return true;

  // Entire 8-digit body is sequential ascending or descending (e.g., 0612345678)
  const seq = "01234567890";
  const revSeq = "98765432109";
  if (seq.includes(body) || revSeq.includes(body)) return true;

  // Repeating 2-digit pair 4 times (e.g., 0512121212)
  if (/^(\d{2})\1{3}$/.test(body)) return true;

  return false;
}

export function validateAlgerianPhone(raw: string): {
  valid: boolean;
  normalized: string;
  reason?: "invalid_format" | "fake_pattern";
} {
  const normalized = normalizeAlgerianPhone(raw);
  if (!/^0[567]\d{8}$/.test(normalized)) {
    return { valid: false, normalized, reason: "invalid_format" };
  }
  if (isFakeAlgerianPhone(normalized)) {
    return { valid: false, normalized, reason: "fake_pattern" };
  }
  return { valid: true, normalized };
}
