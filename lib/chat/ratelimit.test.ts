import assert from "node:assert/strict";
import { test } from "node:test";
import { checkRateLimit } from "@/lib/chat/ratelimit";

process.env.CHAT_RATE_LIMIT_MAX = "2";
process.env.CHAT_GLOBAL_RATE_LIMIT_MAX = "3";

test("limits one client, then everyone together, and recovers after the window", (t) => {
  t.mock.timers.enable({ apis: ["Date"] });

  assert.equal(checkRateLimit("a").ok, true);
  assert.equal(checkRateLimit("a").ok, true);
  assert.equal(checkRateLimit("a").ok, false);

  assert.equal(checkRateLimit("b").ok, true);
  const blocked = checkRateLimit("c");
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterMs > 0);

  t.mock.timers.tick(60_001);
  assert.equal(checkRateLimit("c").ok, true);
});
