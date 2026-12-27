// Run with Node 22: node --experimental-strip-types scripts/test-snapshot.mjs
import { readFileSync, mkdtempSync, mkdirSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const temp = mkdtempSync(join(tmpdir(), "portfolio-snapshot-"));
const cwd = process.cwd();
const originalFetch = globalThis.fetch;
const file = "src/content/repos.json";
try {
  process.chdir(temp);
  mkdirSync("src/content", { recursive: true });
  const repo = {
    private: false,
    html_url: "https://github.com/pooyabrz/demo",
    stargazers_count: 2,
    forks_count: 0,
    language: "Python",
    pushed_at: "2025-01-01T00:00:00Z",
  };
  globalThis.fetch = async () => Response.json([repo, { ...repo, private: true }]);
  await import("./snapshot.mjs?success");
  const good = readFileSync(file, "utf8");
  assert.equal(JSON.parse(good).length, 1);
  assert.equal(JSON.parse(good)[0].stars, 2);
  const failures = {
    empty: async () => Response.json([]),
    malformed: async () => Response.json([{ private: false }]),
    rateLimit: async () => new Response(null, { status: 429 }),
    offline: async () => {
      throw Error("offline");
    },
  };
  for (const [name, fetch] of Object.entries(failures)) {
    globalThis.fetch = fetch;
    await import("./snapshot.mjs?" + name);
    assert.equal(readFileSync(file, "utf8"), good);
  }
  console.log("Public snapshot and fallback tests passed.");
} finally {
  globalThis.fetch = originalFetch;
  process.chdir(cwd);
  try {
    unlinkSync(join(temp, file));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  rmdirSync(join(temp, "src/content"));
  rmdirSync(join(temp, "src"));
  rmdirSync(temp);
}
