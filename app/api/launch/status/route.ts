import { NextResponse } from "next/server";
import { readLaunch } from "@/lib/launch/store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const h = { "Cache-Control": "private, no-store, max-age=0" };
  try { return NextResponse.json({ launched: !!(await readLaunch()) }, { headers: h }); }
  catch { return NextResponse.json({ launched: false, error: "unavailable" }, { status: 503, headers: h }); }
}
