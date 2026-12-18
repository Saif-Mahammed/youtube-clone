import test from "node:test";
import assert from "node:assert/strict";
import { buildProviderUrl, requestYoutube } from "../server/youtube.js";
test("search encodes query and fixes host, type and result bounds", () => {
  const url = buildProviderUrl("search", {
    q: "art & design",
    maxResults: "999",
    host: "localhost",
  });
  assert.equal(url.origin, "https://youtube-v31.p.rapidapi.com");
  assert.equal(url.searchParams.get("q"), "art & design");
  assert.equal(url.searchParams.get("maxResults"), "24");
  assert.equal(url.searchParams.get("type"), "video");
  assert.equal(url.searchParams.has("host"), false);
});
test("rejects arbitrary resources, bad IDs and invalid searches", () => {
  for (const resource of ["https://evil.example", "../search", "search?x=1"])
    assert.throws(() => buildProviderUrl(resource, { q: "test" }));
  for (const q of ["", " ", "x".repeat(151)])
    assert.throws(() => buildProviderUrl("search", { q }));
  assert.throws(() => buildProviderUrl("videos", { id: "../etc" }));
  assert.throws(() => buildProviderUrl("channels", { id: "bad" }));
  assert.equal(
    buildProviderUrl("videos", { id: "dQw4w9WgXcQ" }).searchParams.get("id"),
    "dQw4w9WgXcQ",
  );
});
test("missing configuration fails honestly without a provider request", async () => {
  const saved = process.env.RAPID_API_KEY,
    legacy = process.env.REACT_APP_RAPID_API_KEY;
  delete process.env.RAPID_API_KEY;
  delete process.env.REACT_APP_RAPID_API_KEY;
  try {
    const result = await requestYoutube("search", { q: "design" }, () =>
      assert.fail("No request without key"),
    );
    assert.equal(result.status, 503);
    assert.ok(result.body.error);
  } finally {
    if (saved !== undefined) process.env.RAPID_API_KEY = saved;
    if (legacy !== undefined) process.env.REACT_APP_RAPID_API_KEY = legacy;
  }
});
test("server supplies authentication and contains upstream failures", async () => {
  const saved = process.env.RAPID_API_KEY;
  process.env.RAPID_API_KEY = "test-only";
  try {
    const good = await requestYoutube(
      "search",
      { q: "design" },
      async (url, options) => {
        assert.equal(options.headers["X-RapidAPI-Key"], "test-only");
        return { ok: true, json: async () => ({ items: [] }) };
      },
    );
    assert.equal(good.status, 200);
    const bad = await requestYoutube("search", { q: "design" }, async () => {
      throw new Error("secret upstream details");
    });
    assert.equal(bad.status, 502);
    assert.equal(JSON.stringify(bad).includes("secret"), false);
  } finally {
    if (saved === undefined) delete process.env.RAPID_API_KEY;
    else process.env.RAPID_API_KEY = saved;
  }
});
