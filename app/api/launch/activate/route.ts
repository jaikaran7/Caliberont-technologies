import { NextResponse } from "next/server";
import { activate } from "@/lib/launch/store";
import { MIN_SESSION_AGE_MS, OFFICIAL_LAUNCH_MS, OFFICIAL_SITE, isOfficialHost, isProduction, launchWindowOpen } from "@/lib/launch/config";
import { SESSION_COOKIE, SESSION_COOKIE_PATH, cookieFrom, verifySession } from "@/lib/launch/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const H = { "Cache-Control": "private, no-store, max-age=0" };
const j = (body: object, status = 200) => NextResponse.json(body, { status, headers: H });
const REHEARSAL_TTL = 900; // rehearsal launches expire by themselves; production's never does

// The ONE place the website goes live. Called by the film at the logo reveal. Requires the one-time
// launch session from /verify, the official time (checked here by the app AND inside Redis, by Redis's
// own clock), and a session old enough to have actually watched the film. Consumes the session and sets
// the launch record in a single atomic Redis script. Anything uncertain => stay locked.
export async function POST(req: Request) {
  if (!launchWindowOpen()) return j({ ok: false, error: "not_yet" }, 403);
  const url = new URL(req.url);
  if (isProduction() && isOfficialHost(url.hostname)) return new NextResponse("Not found", { status: 404, headers: H });
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== url.host) return j({ ok: false, error: "forbidden" }, 403); // same-origin only
  const jti = verifySession(cookieFrom(req));
  if (!jti) return j({ ok: false, error: "no_session" }, 401);
  try {
    const prod = isProduction();
    const r = await activate(jti, { gateMs: prod ? OFFICIAL_LAUNCH_MS : 0, minAgeMs: prod ? MIN_SESSION_AGE_MS : 0, ttlSec: prod ? 0 : REHEARSAL_TTL });
    if (r === "first" || r === "already") {
      const res = j({ ok: true, first: r === "first", redirect: prod ? OFFICIAL_SITE : "/" });
      res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: SESSION_COOKIE_PATH, maxAge: 0 });
      return res;
    }
    return j({ ok: false, error: r }, r === "nosession" ? 401 : 403);
  } catch {
    return j({ ok: false, error: "unavailable" }, 503);
  }
}
