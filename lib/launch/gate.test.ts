import { OFFICIAL_LAUNCH_MS, launchWindowOpen } from "./config";
import assert from "node:assert";
const T = OFFICIAL_LAUNCH_MS;
assert.strictEqual(new Date(T).toISOString(), "2026-12-03T18:30:00.000Z");
assert.strictEqual(new Date("2026-12-04T00:00:00+05:30").getTime(), T);
assert.strictEqual(launchWindowOpen(T - 1, "production"), false);   // 1 ms early
assert.strictEqual(launchWindowOpen(T, "production"), true);        // exactly midnight IST
assert.strictEqual(launchWindowOpen(T + 1, "production"), true);
assert.strictEqual(launchWindowOpen(0, "preview"), true);           // rehearsal unrestricted
assert.strictEqual(launchWindowOpen(0, "development"), true);
assert.strictEqual(launchWindowOpen(0, "local"), true);
console.log("launch gate tests passed");
