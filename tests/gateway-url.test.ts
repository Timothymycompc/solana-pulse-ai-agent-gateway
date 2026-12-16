// One address for the hosted service: gateway.json. Every file it lists carries the current address, and no package,
// template, example or README anywhere in the repo still points at an old one. Fix with: npm run sync-gateway
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const gw = JSON.parse(readFileSync(join(root, "gateway.json"), "utf8"));

const oldUrls: string[] = gw.previous
  .map((p: string | { url: string; now: string }) => (typeof p === "string" ? { url: p, now: "solana" } : p))
  .filter((p: { url: string; now: string }) => p.url && p.url !== gw[p.now])
  .map((p: { url: string }) => p.url);

test("every file listed in gateway.json carries a current address", () => {
  for (const file of gw.files) {
    const text = readFileSync(join(root, file), "utf8");
    assert.ok(text.includes(gw.solana) || text.includes(gw.base), `${file} names neither ${gw.solana} nor ${gw.base}`);
  }
});

test("each old address names a service gateway.json knows", () => {
  for (const p of gw.previous) if (typeof p !== "string") assert.ok(["solana", "base"].includes(p.now), JSON.stringify(p));
});

test("no package, template, example or README points at an old address", () => {
  // What people install, copy or read. The retired service's own code (server/, src/, scripts/) and recorded fixtures
  // are history and are not scanned.
  const dirs = ["js/src", "python/src", "python/scripts", "agentkit/src", "agent-kit/src", "eliza-plugin/src", "eliza-plugin/scripts", "templates", "benchmark"];
  const files = ["README.md", "server.json", "eliza-plugin/README.md", "js/README.md", "python/README.md", "agentkit/README.md", "agent-kit/README.md"];
  const walk = (d: string): string[] =>
    readdirSync(join(root, d)).flatMap((n) => {
      const p = join(d, n);
      if (n === "node_modules" || n === "dist" || n === "fixtures") return [];
      return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
    });
  const scanned = [...dirs.flatMap(walk), ...files.filter((f) => { try { return statSync(join(root, f)).isFile(); } catch { return false; } })];
  const stale = scanned.filter((f) => oldUrls.some((old) => readFileSync(join(root, f), "utf8").includes(old)));
  assert.deepEqual(stale, [], "run: npm run sync-gateway");
});
