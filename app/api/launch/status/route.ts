import { NextResponse } from "next/server";
import { peek, readLaunch, rlKey } from "@/lib/launch/store";
import { IP_MAX, OFFICIAL_LAUNCH_MS, clientIp, launchWindowOpen } from "@/lib/launch/config";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public, read-only. The server clock is the only clock that matters: clients display, the server decides.
export async function GET(req: Request) {
  const h = { "Cache-Control": "private, no-store, max-age=0" };
  const serverNow = Date.now();
  const pinOpen = launchWindowOpen(serverNow);
  try {
    const launched = !!(await readLaunch());
    const used = pinOpen && !launched ? Number((await peek(rlKey(`ip:${clientIp(req)}`))) ?? 0) : 0;
    return NextResponse.json({ launched, pinOpen, opensAt: OFFICIAL_LAUNCH_MS, serverNow, attemptsRemaining: Math.max(0, IP_MAX - used) }, { headers: h });
  } catch {
    return NextResponse.json({ launched: false, pinOpen: false, opensAt: OFFICIAL_LAUNCH_MS, serverNow, error: "unavailable" }, { status: 503, headers: h });
  }
}
