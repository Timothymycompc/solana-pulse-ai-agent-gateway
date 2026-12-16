// Copies the hosted Pulse addresses from gateway.json into every file that carries them (gateway.json "files"):
// each "previous" address becomes the current address of the service it belonged to ("now": "solana" or "base").
// Published packages and copied templates can't read a file at run time, so each keeps its own copy; this script and
// tests/gateway-url.test.ts keep the copies the same. .github/workflows/move-gateway.yml runs it on every change.
// Run: npm run sync-gateway        Check only (changes nothing, exits 1 if a copy is stale): npm run sync-gateway -- --check
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
export const gw = JSON.parse(readFileSync(new URL("gateway.json", root), "utf8"));
export const moves = gw.previous
  .map((p) => (typeof p === "string" ? { url: p, now: "solana" } : p))
  .filter((p) => p.url && gw[p.now] && p.url !== gw[p.now]);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const file of gw.files) {
    const path = new URL(file, root);
    const before = readFileSync(path, "utf8");
    let after = before;
    for (const m of moves) after = after.split(m.url).join(gw[m.now]);
    if (!after.includes(gw.solana) && !after.includes(gw.base)) console.log(`WARN ${file}: names no current Pulse address; remove it from gateway.json "files" if it no longer needs one`);
    if (after === before) continue;
    stale++;
    if (check) console.log(`STALE ${file}`);
    else {
      writeFileSync(path, after);
      console.log(`updated ${file}`);
    }
  }
  console.log(stale ? `${stale} file(s) ${check ? "carry an old address" : "updated"}` : `all ${gw.files.length} files are current`);
  if (check && stale) process.exit(1);
}
