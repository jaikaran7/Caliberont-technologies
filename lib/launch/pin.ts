import { createHmac, timingSafeEqual } from "node:crypto";

/** Constant-time comparison of two strings via HMAC digests (equal length, no early exit). */
export function pinMatches(input: string, expected: string): boolean {
  const k = "caliberont-launch-pin";
  const a = createHmac("sha256", k).update(input).digest();
  const b = createHmac("sha256", k).update(expected).digest();
  return timingSafeEqual(a, b);
}
export const validPinFormat = (s: unknown): s is string => typeof s === "string" && /^\d{6}$/.test(s);
