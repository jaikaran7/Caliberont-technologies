import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { del, isProduction, launchKey } from "@/lib/launch/store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// TEST ONLY. Re-locks a non-production environment so the sequence can be rehearsed again.
// Hard-disabled in production regardless of any token.
export async function POST(req: Request) {
  const want = process.env.LAUNCH_RESET_TOKEN || "";
  if (isProduction() || want.length < 16) return new NextResponse("Not found", { status: 404 });
  const got = req.headers.get("x-reset-token") || "";
  const h = (s: string) => createHash("sha256").update(s).digest();
  if (!timingSafeEqual(h(got), h(want))) return new NextResponse("Not found", { status: 404 });
  try { await del(launchKey()); return NextResponse.json({ reset: true }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "unavailable" }, { status: 503 }); }
}
