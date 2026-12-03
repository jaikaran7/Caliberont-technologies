// Single source of truth for launch policy. Hardcoded on purpose: not overridable by env vars.

/** Official launch: 4 December 2026, 12:00 AM IST. */
export const OFFICIAL_LAUNCH_AT = "2026-12-03T18:30:00.000Z";
export const OFFICIAL_LAUNCH_MS = Date.parse(OFFICIAL_LAUNCH_AT);

/** Where visitors go once the site is live. */
export const OFFICIAL_SITE = "https://caliberont.com";
const OFFICIAL_HOSTS = new Set(["caliberont.com", "www.caliberont.com"]);
export const isOfficialHost = (host: string) => OFFICIAL_HOSTS.has(host.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.+$/, ""));

/** A launch session must have been open this long before it can activate (the film runs ~3 min), production only. */
export const MIN_SESSION_AGE_MS = 120_000;

export type Env = "production" | "preview" | "development" | "local";

/**
 * Which environment this code is running in. Only Vercel sets VERCEL_ENV, so anything else
 * (a laptop, `next start`, CI) is "local" and gets its own keys. It can never fall through to
 * the production keys, even if production Redis credentials are present.
 */
export function environment(): Env {
  const v = process.env.VERCEL_ENV;
  return v === "production" || v === "preview" || v === "development" ? v : "local";
}
export const isProduction = () => environment() === "production";

/** Production may only launch at/after the official time. Other environments are unrestricted (rehearsal). */
export function launchWindowOpen(now = Date.now(), env: Env = environment()): boolean {
  return env !== "production" || now >= OFFICIAL_LAUNCH_MS;
}

// Attempt budgets (shared by the verify and status routes)
export const IP_MAX = 5, IP_WINDOW = 15 * 60;
export const GLOBAL_MAX = 60, GLOBAL_WINDOW = 3600;

export function clientIp(req: Request): string {
  return (req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}
