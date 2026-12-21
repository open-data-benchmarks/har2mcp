import test from "node:test";
import assert from "node:assert/strict";
import { parseHarJson } from "../src/core.mjs";

test("har2mcp redacts cookies/auth and flags anti-bot signatures", () => {
  const har = { log: { entries: [{ request: { method: "GET", url: "https://shop.test/api/v1/items?xsec_token=abc", headers: [{ name: "Cookie", value: "session=secret" }] }, response: { status: 200, content: { mimeType: "application/json" } } }] } };
  const res = parseHarJson(har);
  assert.equal(res.json_api_count, 1);
  assert.equal(res.endpoints[0].safe_headers.Cookie, "<REDACTED>");
  assert.equal(res.antibot_tokens_detected, true);
});
