import assert from "node:assert/strict";
import { test } from "node:test";
import { checkGlobalRateLimit, checkRateLimit } from "@/lib/chat/ratelimit";

process.env.CHAT_RATE_LIMIT_MAX = "2";
process.env.CHAT_GLOBAL_RATE_LIMIT_MAX = "3";

test("limits one client and recovers after the window", (t) => {
  t.mock.timers.enable({ apis: ["Date"] });

  assert.equal(checkRateLimit("a").ok, true);
  assert.equal(checkRateLimit("a").ok, true);
  const blocked = checkRateLimit("a");
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterMs > 0);

  t.mock.timers.tick(60_001);
  assert.equal(checkRateLimit("a").ok, true);
});

test("limits everyone together and recovers after the window", (t) => {
  t.mock.timers.enable({ apis: ["Date"] });

  for (let i = 0; i < 3; i += 1) assert.equal(checkGlobalRateLimit().ok, true);
  assert.equal(checkGlobalRateLimit().ok, false);

  t.mock.timers.tick(60_001);
  assert.equal(checkGlobalRateLimit().ok, true);
});

test("treats one IPv6 /64 as one client", () => {
  assert.equal(checkRateLimit("2001:db8:1:2::1").ok, true);
  assert.equal(checkRateLimit("2001:0DB8:0001:0002:ffff:ffff:ffff:ffff").ok, true);
  assert.equal(checkRateLimit("2001:db8:1:2:abcd::9").ok, false);
  assert.equal(checkRateLimit("2001:db8:1:3::1").ok, true);
});

test("keeps IPv4-mapped addresses apart", () => {
  for (const address of ["::ffff:192.0.2.1", "::ffff:192.0.2.2", "::ffff:192.0.2.3"]) {
    assert.equal(checkRateLimit(address).ok, true, address);
  }
});
