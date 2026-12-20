import test from "node:test";
import assert from "node:assert/strict";
import { relay } from "../supabase/functions/phase0-dispatch/relay.ts";

const config = {
  WORKER_PREVIEW_ORIGIN: "https://protected.example.org",
  WORKER_PRODUCTION_ORIGIN: "https://app.example.org",
  WORKER_PREVIEW_BYPASS: "preview-only",
};
function incoming(lane, time = Date.now() / 1000) {
  return new Request("https://relay.invalid/?url=https://other.example.org", {
    method: "POST",
    headers: {
      "X-Dispatch-Environment": lane,
      "X-Dispatch-Time": String(Math.floor(time)),
      "X-Dispatch-Id": crypto.randomUUID(),
      "X-Dispatch-Signature": "a".repeat(64),
      "x-vercel-protection-bypass": "injected",
    },
    body: '{"url":"https://other.example.org"}',
  });
}

for (const lane of ["preview", "production"]) {
  test(lane + " uses a configured origin and a fresh signature", async () => {
    const origin = config["WORKER_" + lane.toUpperCase() + "_ORIGIN"];
    const res = await relay(incoming(lane), name => config[name],
      async (id, time, mac, env, url) => {
        assert.equal(env, lane);
        assert.equal(url, origin);
        assert.equal(mac, "a".repeat(64));
        return "b".repeat(64);
      }, async (url, init) => {
        assert.equal(url, origin + "/api/v1/internal/jobs/dispatch");
        assert.equal(init.redirect, "error");
        assert.equal(init.body, "{}");
        assert.equal(init.headers.get("x-dispatch-environment"), lane);
        assert.equal(init.headers.get("x-dispatch-signature"), "b".repeat(64));
        assert.equal(init.headers.get("x-vercel-protection-bypass"), lane === "preview" ? "preview-only" : null);
        return new Response("private data", { headers: { "set-cookie": "private" } });
      });
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "");
    assert.equal(res.headers.get("set-cookie"), null);
  });
}

test("closed failures before forwarding", async () => {
  let calls = 0;
  const attempt = async (req, env = config) => (await relay(req, name => env[name],
    async () => { calls++; return null; }, async () => { calls++; })).status;
  assert.equal(await attempt(incoming("unknown")), 401);
  assert.equal(await attempt(incoming("production", Date.now()/1000 - 65)), 401);
  assert.equal(await attempt(incoming("preview"), {...config, WORKER_PREVIEW_BYPASS: ""}), 503);
  for (const origin of ["", "http://host.example", "https://host.example/path", "https://u@host.example",
                        "https://host.example?url=other", config.WORKER_PREVIEW_ORIGIN]) {
    assert.equal(await attempt(incoming("production"), {...config, WORKER_PRODUCTION_ORIGIN: origin}), 503);
  }
  assert.equal(calls, 0);
  assert.equal(await attempt(incoming("preview")), 401);
  assert.equal(calls, 1);
});

test("delivery failure stays in its lane without automatic retries", async () => {
  const sent = [];
  const res = await relay(incoming("production"), name => config[name], async () => "b".repeat(64),
    async url => { sent.push(url); throw Error("provider unavailable"); });
  assert.equal(res.status, 502);
  assert.deepEqual(sent, [config.WORKER_PRODUCTION_ORIGIN + "/api/v1/internal/jobs/dispatch"]);
});
