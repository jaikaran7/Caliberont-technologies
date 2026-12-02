import { NextResponse } from "next/server";
import { claimLaunch, hit, release, rlKey, ttl } from "@/lib/launch/store";
import { GLOBAL_MAX, GLOBAL_WINDOW, IP_MAX, IP_WINDOW, clientIp, launchWindowOpen } from "@/lib/launch/config";
import { pinMatches, validPinFormat } from "@/lib/launch/pin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const H = { "Cache-Control": "private, no-store, max-age=0" };
const globalKey = () => rlKey(`global-fail:${Math.floor(Date.now() / (GLOBAL_WINDOW * 1000))}`); // per-window key: reserve and release always hit the same one
const j = (body: object, status = 200, extra: Record<string, string> = {}) => NextResponse.json(body, { status, headers: { ...H, ...extra } });

export async function POST(req: Request) {
  // Official launch time, enforced with SERVER time, before anything is parsed, counted or stored.
  // An early request never touches the attempt budget.
  if (!launchWindowOpen()) return j({ ok: false, error: "not_yet" }, 403);

  const expected = process.env.LAUNCH_PIN || "";
  if (!/^\d{6}$/.test(expected)) return j({ ok: false, error: "unavailable" }, 503); // misconfigured => stay locked

  let pin: unknown;
  try { pin = (await req.json())?.pin; } catch { return j({ ok: false, error: "bad_request" }, 400); }
  if (!validPinFormat(pin)) return j({ ok: false, error: "invalid" }, 400);

  const GLOBAL_KEY = globalKey();
  const ipKey = rlKey(`ip:${clientIp(req)}`);
  try {
    // Reserve a slot on both counters atomically BEFORE checking the PIN, so parallel guesses
    // cannot slip past either limit. A correct PIN gives its global slot back, so only failures count.
    const [mine, reserved] = await Promise.all([hit(ipKey, IP_WINDOW), hit(GLOBAL_KEY, GLOBAL_WINDOW)]);
    if (mine > IP_MAX || reserved > GLOBAL_MAX) {
      await release(GLOBAL_KEY, GLOBAL_WINDOW).catch(() => {}); // a rejected request does not consume a slot
      const wait = Math.max(30, await ttl(mine > IP_MAX ? ipKey : GLOBAL_KEY).catch(() => 900));
      return j({ ok: false, error: "rate_limited", retryAfter: wait }, 429, { "Retry-After": String(wait) });
    }
    if (!pinMatches(pin, expected)) return j({ ok: false, error: "incorrect", remaining: Math.max(0, IP_MAX - mine) }, 401);
    await release(GLOBAL_KEY, GLOBAL_WINDOW).catch(() => {});
    if (!launchWindowOpen()) return j({ ok: false, error: "not_yet" }, 403); // re-check right before the write
    const { first, record } = await claimLaunch(); // SET NX: exactly one winner
    return j({ ok: true, first, launchedAt: record.launchedAt });
  } catch {
    return j({ ok: false, error: "unavailable" }, 503);
  }
}
