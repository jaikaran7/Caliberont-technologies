import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { environment } from "./config";

// Short-lived, signed, HttpOnly cookie issued ONLY to the browser that passed the PIN. It carries a
// random session id whose server-side record is consumed exactly once by the activation endpoint.
// It is also the sole key to the private film media; nobody else gets it, before or after launch.
export const SESSION_COOKIE = "cb_launch";
export const SESSION_TTL = 30 * 60;
export const SESSION_COOKIE_PATH = "/api/launch";

const secret = () => process.env.LAUNCH_SESSION_SECRET || "";
const mac = (p: string) => createHmac("sha256", secret()).update(p).digest("hex");

export function signSession(now = Date.now()): { token: string; jti: string } | null {
  if (secret().length < 32) return null;
  const jti = randomBytes(16).toString("hex");
  const p = `${environment()}.${Math.floor(now / 1000) + SESSION_TTL}.${jti}`;
  return { token: `${p}.${mac(p)}`, jti };
}
/** Returns the session id when the token is authentic, unexpired and for this environment. */
export function verifySession(token: string | undefined | null, now = Date.now()): string | null {
  if (!token || secret().length < 32) return null;
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const p = token.slice(0, i), sig = token.slice(i + 1);
  const [env, exp, jti] = p.split(".");
  if (!jti || env !== environment() || !(Number(exp) * 1000 > now)) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(p));
  return a.length === b.length && timingSafeEqual(a, b) ? jti : null;
}
export function cookieFrom(req: Request, name = SESSION_COOKIE): string | null {
  const m = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(name + "="));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : null;
}
