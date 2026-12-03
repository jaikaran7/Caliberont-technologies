import { NextResponse } from "next/server";
import { command, sessionKey } from "@/lib/launch/store";
import { cookieFrom, verifySession } from "@/lib/launch/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NAMES = new Set(["script", "araku", "friends", "cake", "sk1", "sk2", "clip", "audio", "audio2"]);
const nf = () => new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });

// Private launch media (film script, photograph, music). Lives in Redis, never in Git, never in
// /public, never in a JS bundle. Served only with the signed session cookie of the launching browser.
export async function GET(req: Request, { params }: { params: { name: string } }) {
  const jti = NAMES.has(params.name) ? verifySession(cookieFrom(req)) : null;
  if (!jti) return nf();
  try {
    if ((await command(["EXISTS", sessionKey(jti)])) !== 1) return nf(); // the one-time session must still be open
    const meta = JSON.parse(String(await command(["GET", "caliberont:media:v1:meta"]) ?? "null"));
    const m = meta?.[params.name];
    if (!m) return nf();
    const keys = Array.from({ length: m.chunks }, (_, i) => `caliberont:media:v1:${params.name}:${i}`);
    const vals: (string | null)[] = [];
    for (let i = 0; i < keys.length; i += 5) vals.push(...((await command(["MGET", ...keys.slice(i, i + 5)])) as (string | null)[])); // small batches keep each Redis reply modest
    if (vals.some((v) => v == null)) return nf();
    const body = Buffer.concat(vals.map((v) => Buffer.from(v as string, "base64")));
    return new NextResponse(body, { headers: { "Content-Type": m.type, "Content-Length": String(body.length), "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
  } catch { return nf(); }
}
