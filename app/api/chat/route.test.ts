import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "@/app/api/chat/route";

delete process.env.GROQ_API_KEY;
process.env.CHAT_RATE_LIMIT_MAX = "1000";
process.env.CHAT_GLOBAL_RATE_LIMIT_MAX = "1000";
globalThis.fetch = () => {
  throw new Error("tests must never call the provider");
};

// An accepted request reaches the offline branch (503) because no key is set.
const ACCEPTED = 503;

async function post(headers: Record<string, string>): Promise<number> {
  const req = new Request("http://0.0.0.0:3000/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", host: "jayandrade.com", ...headers },
    body: JSON.stringify({ message: "hello" }),
  });
  return (await POST(req)).status;
}

test("accepts same-origin browser requests on both hostnames", async () => {
  for (const host of ["jayandrade.com", "www.jayandrade.com"]) {
    assert.equal(await post({ host, origin: `https://${host}`, "sec-fetch-site": "same-origin" }), ACCEPTED);
    assert.equal(await post({ host, origin: `https://${host}` }), ACCEPTED);
  }
});

test("accepts a caller with no browser headers", async () => {
  assert.equal(await post({}), ACCEPTED);
});

test("accepts a charset on the JSON content type", async () => {
  assert.equal(await post({ "content-type": "Application/JSON; charset=utf-8" }), ACCEPTED);
});

test("refuses cross-site and sibling-subdomain browser requests", async () => {
  for (const site of ["cross-site", "same-site", "none"]) {
    assert.equal(await post({ "sec-fetch-site": site }), 403, site);
  }
});

test("refuses a foreign or opaque Origin without fetch metadata", async () => {
  for (const origin of ["https://evil.example", "https://games.jayandrade.com", "https://jayandrade.com.evil.example", "null", "junk"]) {
    assert.equal(await post({ origin }), 403, origin);
  }
});

test("refuses content types a cross-origin form can send without preflight", async () => {
  for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data", "text/plain;application/json", ""]) {
    assert.equal(await post({ "content-type": type }), 415, type);
  }
});

test("refused requests do not use up the visitor's rate limit", async () => {
  process.env.CHAT_RATE_LIMIT_MAX = "1";
  process.env.TRUSTED_PROXY_HOPS = "1";
  const visitor = { "x-forwarded-for": "203.0.113.7" };
  for (let i = 0; i < 3; i += 1) {
    assert.equal(await post({ ...visitor, "sec-fetch-site": "cross-site" }), 403);
  }
  assert.equal(await post(visitor), ACCEPTED);
  assert.equal(await post(visitor), 429);
});

test("only requests that reach the provider use the global quota", async () => {
  process.env.CHAT_RATE_LIMIT_MAX = "2";
  process.env.CHAT_GLOBAL_RATE_LIMIT_MAX = "1";
  process.env.TRUSTED_PROXY_HOPS = "1";
  let providerCalls = 0;
  globalThis.fetch = async () => {
    providerCalls += 1;
    return new Response("stub", { status: 400 });
  };
  const from = (ip: string, body: string) =>
    POST(
      new Request("http://0.0.0.0:3000/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body,
      }),
    ).then((res) => res.status);
  const valid = JSON.stringify({ message: "hello" });

  assert.equal(await from("198.51.100.1", "not json"), 400);
  assert.equal(await from("198.51.100.1", "{}"), 400);
  assert.equal(await from("198.51.100.1", valid), 429);
  assert.equal(providerCalls, 0);

  process.env.GROQ_API_KEY = "test-key";
  process.env.CHAT_MODEL_FALLBACK = process.env.CHAT_MODEL = "stub-model";
  assert.equal(await from("198.51.100.2", "{}"), 400);
  assert.equal(await from("198.51.100.3", valid), 502);
  assert.equal(await from("198.51.100.4", valid), 429);
  assert.equal(providerCalls, 1);
  delete process.env.GROQ_API_KEY;
});
