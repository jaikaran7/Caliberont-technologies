// Launch state store. Talks to Upstash Redis over its REST API with plain fetch,
// so it runs in both the Edge middleware and Node route handlers.
// Every failure throws: callers must treat a throw as "locked" (fail closed).

const url = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

import { environment } from "./config";
/** Every key is namespaced per environment, so production, preview, development and local never share state. */
export const namespace = () => environment();
export const launchKey = () => `caliberont:launch:${namespace()}`;
export const rlKey = (name: string) => `caliberont:rl:${namespace()}:${name}`;
export { isProduction } from "./config";

type Cmd = (string | number)[];

async function call(path: string, body: unknown) {
  const base = url(), tok = token();
  if (!base || !tok) throw new Error("launch store not configured");
  const res = await fetch(base.replace(/\/$/, "") + path, {
    method: "POST",
    headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`launch store ${res.status}`);
  return res.json();
}

export async function command(cmd: Cmd): Promise<unknown> {
  const j = await call("", cmd);
  if (j.error) throw new Error(String(j.error));
  return j.result;
}

/** Atomic MULTI/EXEC; returns each command's result. */
export async function transaction(cmds: Cmd[]): Promise<unknown[]> {
  const j = await call("/multi-exec", cmds);
  if (!Array.isArray(j)) throw new Error("bad transaction reply");
  return j.map((r: { result?: unknown; error?: string }) => { if (r.error) throw new Error(r.error); return r.result; });
}

export type LaunchRecord = { launched: true; launchedAt: string };

export async function readLaunch(): Promise<LaunchRecord | null> {
  const raw = await command(["GET", launchKey()]);
  if (raw == null) return null;
  try { const r = JSON.parse(String(raw)); return r && r.launched === true ? r : null; } catch { return null; }
}

export const sessionKey = (jti: string) => `caliberont:sess:${namespace()}:${jti}`;
/** Record a one-time launch session (value = issue time in ms). Expires on its own. */
export async function openSession(jti: string, ttlSec: number) { await command(["SET", sessionKey(jti), String(Date.now()), "EX", ttlSec, "NX"]); }

// One atomic script: validates the one-time session, enforces the official time against REDIS's clock
// (not ours, not the browser's), consumes the session and sets the launch record, all or nothing.
const ACTIVATE = `
local issued = redis.call('GET', KEYS[1])
if not issued then return 'nosession' end
local t = redis.call('TIME')
local nowms = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
if tonumber(ARGV[2]) > 0 and nowms < tonumber(ARGV[2]) then return 'early' end
if nowms - tonumber(issued) < tonumber(ARGV[3]) then return 'toosoon' end
redis.call('DEL', KEYS[1])
local ttl = tonumber(ARGV[4])
local ok
if ttl > 0 then ok = redis.call('SET', KEYS[2], ARGV[1], 'NX', 'EX', ttl) else ok = redis.call('SET', KEYS[2], ARGV[1], 'NX') end
if ok then return 'first' end
return 'already'
`;
export type Activation = "first" | "already" | "nosession" | "early" | "toosoon";
/**
 * Atomically consume the session and activate. `gateMs` is the earliest allowed activation (0 = none),
 * `minAgeMs` the minimum session age, `ttlSec` > 0 makes the launch state self-expiring (rehearsal only).
 */
export async function activate(jti: string, o: { gateMs: number; minAgeMs: number; ttlSec: number }): Promise<Activation> {
  const record: LaunchRecord = { launched: true, launchedAt: new Date().toISOString() };
  const r = await command(["EVAL", ACTIVATE, 2, sessionKey(jti), launchKey(), JSON.stringify(record), o.gateMs, o.minAgeMs, o.ttlSec]);
  if (r === "first" || r === "already" || r === "nosession" || r === "early" || r === "toosoon") return r;
  throw new Error("bad activation reply");
}

/** Fixed-window counter; INCR + EXPIRE NX in one transaction. Returns the new count. */
export async function hit(key: string, windowSec: number): Promise<number> {
  const [n] = await transaction([["INCR", key], ["EXPIRE", key, windowSec, "NX"]]);
  return Number(n);
}
/** Gives back a slot taken by hit() on the SAME key; never leaves a TTL-less key behind. */
export async function release(key: string, windowSec: number) { await transaction([["DECR", key], ["EXPIRE", key, windowSec, "NX"]]); }
export async function peek(key: string) { return command(["GET", key]); }
export async function ttl(key: string): Promise<number> { return Number(await command(["TTL", key])); }
export async function del(key: string) { await command(["DEL", key]); }
