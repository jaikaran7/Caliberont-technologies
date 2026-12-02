import { NextResponse, type NextRequest } from "next/server";
import { readLaunch } from "@/lib/launch/store";

// Server-side gate for every page, asset and endpoint on every deployment URL.
// Locked (or anything uncertain) => the Coming Soon page. Never trusts client state.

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
  const launched = await isLaunched();

  if (launched) {
    if (pathname === "/launch") return NextResponse.redirect(new URL("/", req.url), { status: 307, headers: { "Cache-Control": NO_STORE } });
    return NextResponse.next();
  }

  // ---- locked ----
  const lockHeaders = { "Cache-Control": NO_STORE, "X-Robots-Tag": "noindex, nofollow", "Retry-After": "86400" };

  if (pathname.startsWith("/api/launch/")) return NextResponse.next({ headers: { "Cache-Control": NO_STORE } });
  if (pathname === "/launch") return NextResponse.next({ headers: lockHeaders });
  if (pathname === "/robots.txt") return new NextResponse("User-agent: *\nDisallow: /\n", { status: 200, headers: { ...lockHeaders, "Content-Type": "text/plain" } });
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unavailable" }, { status: 503, headers: lockHeaders });

  const to = req.nextUrl.clone();
  to.pathname = "/launch";
  to.search = "";
  return NextResponse.rewrite(to, { status: 503, headers: lockHeaders });
}

export const config = {
  // Everything except immutable build assets and the favicon (needed to render the lock page).
  matcher: ["/((?!_next/static/|icon\\.svg$|favicon\\.ico$).*)"],
};
