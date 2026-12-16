// The version bumper behind the one-file move (scripts/bump-changed.mjs): which changes need a release, and which
// version a release gets. No network here: the registry lookups are only used when the script runs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cmp, nextPatch, PACKAGES, touches } from "../scripts/bump-changed.mjs";

const byName = (n: string) => PACKAGES.find((p: { name: string }) => p.name === n)!;

test("only files a package ships make it release", () => {
  const eliza = byName("elizaos-plugin-solana-pulse");
  assert.equal(touches(eliza, "eliza-plugin/src/client.ts"), true);
  assert.equal(touches(eliza, "eliza-plugin/README.md"), true);
  assert.equal(touches(eliza, "eliza-plugin/scripts/record-fixtures.mjs"), false);
  assert.equal(touches(eliza, "eliza-plugin/test/plugin.test.ts"), false);
  assert.equal(touches(eliza, "templates/elizaos/src/pulse-guard.ts"), false);
  assert.equal(touches(byName("solana-pulse (PyPI)"), "python/scripts/record_fixtures.py"), false);
  assert.equal(touches(byName("MCP Registry listing"), "server.json"), true);
  assert.equal(touches(byName("MCP Registry listing"), "README.md"), false);
});

test("a release goes one patch above the higher of the repo's and the registry's version", () => {
  assert.equal(nextPatch("0.1.1"), "0.1.2");
  assert.ok(cmp("0.1.10", "0.1.9") > 0, "numbers, not text");
  assert.ok(cmp("0.9.0", "0.10.0") < 0);
  assert.equal(cmp("1.2.3", "1.2.3"), 0);
});

test("every package the bumper knows has a version it can read and set", () => {
  for (const p of PACKAGES) assert.ok(p.json.length || p.consts.length, p.name);
});
