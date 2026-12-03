import { NextResponse, type NextRequest } from "next/server";
import { readLaunch } from "@/lib/launch/store";
import { OFFICIAL_SITE, isOfficialHost, isProduction } from "@/lib/launch/config";

// Server-side gate for every page, asset and endpoint on every hostname.
//   caliberont.com, locked  -> the public Coming Soon page (no PIN, nothing else)
//   any other host, locked  -> the neutral PIN page (the only place a launch session can begin)
//   launched                -> caliberont.com serves the site; every other host redirects to it
// Locked (or anything uncertain) stays locked. Never trusts client state.

let confirmedAt = 0; // launching is irreversible, so a confirmed "true" may be reused briefly
const REUSE_MS = 60_000;

async function isLaunched(): Promise<boolean> {
  const now = Date.now();
  if (confirmedAt && now - confirmedAt < REUSE_MS) return true;
  try {
    const rec = await readLaunch();
    if (rec) { confirmedAt = now; return true; }
    confirmedAt = 0;
    return false;
  } catch {
    // Store unreachable: stay open only if this instance already saw the launch
    // (never un-launches), otherwise fail closed.
    return confirmedAt > 0;
  }
}

const NO_STORE = "private, no-cache, no-store, max-age=0, must-revalidate";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") || req.nextUrl.hostname;
  const official = isOfficialHost(host);
  const prod = isProduction();
  const launched = await isLaunched();

  if (launched) {
    // A live production site lives at caliberont.com only; the neutral URL (and every other host) forwards there.
    if (prod && !official) return NextResponse.redirect(OFFICIAL_SITE + pathname + req.nextUrl.search, { status: 307, headers: { "Cache-Control": NO_STORE } });
    if (pathname === "/chapter" || pathname === "/launch") return NextResponse.redirect(new URL("/", req.url), { status: 307, headers: { "Cache-Control": NO_STORE } });
    return NextResponse.next();
  }

  // ---- locked ----
  const lockHeaders = { "Cache-Control": NO_STORE, "X-Robots-Tag": "noindex, nofollow", "Retry-After": "86400" };

  if (pathname === "/robots.txt") return new NextResponse("User-agent: *\nDisallow: /\n", { status: 200, headers: { ...lockHeaders, "Content-Type": "text/plain" } });

  // The PIN, session and media endpoints do not exist on the public domain while locked.
  if (pathname.startsWith("/api/launch/")) {
    if (prod && official && pathname !== "/api/launch/status") return new NextResponse("Not found", { status: 404, headers: lockHeaders });
    return NextResponse.next({ headers: { "Cache-Control": NO_STORE } });
  }
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unavailable" }, { status: 503, headers: lockHeaders });

  const to = req.nextUrl.clone();
  to.search = "";
  // Public domain => Coming Soon. Rehearsal environments can preview it at /coming-soon. Everything else => the neutral PIN page.
  to.pathname = (prod ? official : pathname === "/coming-soon") ? "/launch" : "/chapter";
  return NextResponse.rewrite(to, { status: to.pathname === "/launch" ? 503 : 200, headers: lockHeaders });
}

export const config = {
  // Everything except immutable build assets and the favicon (needed to render the lock page).
  matcher: ["/((?!_next/static/|icon\\.svg$|favicon\\.ico$).*)"],
};
