// Security tests. Pure logic always runs; the Redis integration block runs when KV credentials are present and
// ONLY ever touches the isolated "local" namespace (VERCEL_ENV is never set here).
import * as assert from "assert";
import { MIN_SESSION_AGE_MS, OFFICIAL_LAUNCH_MS, environment, isOfficialHost, launchWindowOpen } from "./config";
import { SESSION_TTL, signSession, verifySession } from "./session";
import { activate, del, launchKey, openSession, readLaunch, sessionKey, command } from "./store";

(async () => {
  assert.strictEqual(environment(), "local", "tests must run in the isolated local namespace");
  process.env.LAUNCH_SESSION_SECRET = "x".repeat(40);

  // ---- hosts ----
  assert.ok(isOfficialHost("caliberont.com") && isOfficialHost("WWW.caliberont.com") && isOfficialHost("caliberont.com:443"));
  assert.ok(isOfficialHost("caliberont.com.") && isOfficialHost("caliberont.com.:443") && isOfficialHost(" Caliberont.COM "));
  assert.ok(!isOfficialHost("chapter-04.vercel.app") && !isOfficialHost("caliberont.com.evil.app") && !isOfficialHost("evilcaliberont.com"));

  // ---- official time ----
  assert.strictEqual(launchWindowOpen(OFFICIAL_LAUNCH_MS - 1, "production"), false);
  assert.strictEqual(launchWindowOpen(OFFICIAL_LAUNCH_MS, "production"), true);
  assert.ok(MIN_SESSION_AGE_MS >= 60_000);

  // ---- signed session ----
  const s = signSession()!;
  assert.ok(s && s.jti.length === 32);
  assert.strictEqual(verifySession(s.token), s.jti);
  assert.strictEqual(verifySession(s.token, Date.now() + (SESSION_TTL + 5) * 1000), null, "expired");
  assert.strictEqual(verifySession(s.token.slice(0, -1) + (s.token.endsWith("0") ? "1" : "0")), null, "bad signature");
  assert.strictEqual(verifySession(s.token.replace(/^local\./, "production.")), null, "environment swap");
  assert.strictEqual(verifySession(s.token.replace(s.jti, "0".repeat(32))), null, "jti swap");
  assert.strictEqual(verifySession(""), null);
  assert.strictEqual(verifySession(null), null);
  const old = process.env.LAUNCH_SESSION_SECRET; process.env.LAUNCH_SESSION_SECRET = "short";
  assert.strictEqual(signSession(), null, "weak secret refuses to sign"); process.env.LAUNCH_SESSION_SECRET = old;
  assert.notStrictEqual(signSession()!.jti, signSession()!.jti, "every session is unique");

  // ---- atomic activation against Redis (local namespace) ----
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    await del(launchKey());
    const j = () => signSession()!.jti;
    const open = { gateMs: 0, minAgeMs: 0, ttlSec: 60 };
    assert.strictEqual(await activate(j(), open), "nosession", "unknown session cannot activate");
    assert.strictEqual(await readLaunch(), null);

    const a = j(); await openSession(a, 60);
    assert.strictEqual(await activate(a, { ...open, gateMs: Date.now() + 3_600_000 }), "early", "before the official time, by Redis's clock");
    assert.strictEqual(await readLaunch(), null, "early attempt launched nothing");
    assert.strictEqual(await command(["EXISTS", sessionKey(a)]), 1, "early attempt did not burn the session");
    assert.strictEqual(await activate(a, { ...open, minAgeMs: 600_000 }), "toosoon", "a session that has not watched the film cannot activate");
    assert.strictEqual(await readLaunch(), null);

    // concurrency: 8 sessions fire at once; exactly one is "first"
    const ids = Array.from({ length: 8 }, j); await Promise.all(ids.map((i) => openSession(i, 60)));
    await del(launchKey());
    const r = await Promise.all(ids.map((i) => activate(i, open)));
    assert.strictEqual(r.filter((x) => x === "first").length, 1, "exactly one winner: " + r.join());
    assert.strictEqual(r.filter((x) => x === "already").length, 7);
    assert.ok(await readLaunch());
    // one-time: a consumed session is dead
    assert.strictEqual(await activate(ids[0], open), "nosession", "sessions are single-use");
    assert.strictEqual(await command(["TTL", launchKey()]) as number > 0, true, "rehearsal launch state self-expires");
    await del(launchKey());
    console.log("redis activation tests passed");
  } else console.log("(no KV credentials: redis tests skipped)");
  console.log("security tests passed");
})().catch((e) => { console.error(e); process.exit(1); });
