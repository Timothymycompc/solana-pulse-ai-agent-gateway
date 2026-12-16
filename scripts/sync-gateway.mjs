// Copies the hosted Pulse address from gateway.json into every file that carries it (gateway.json "files"):
// each "previous" address becomes the current one. Published packages and copied templates can't read a file at run
// time, so each keeps its own copy; this script and tests/gateway-url.test.ts keep the copies the same.
// Run: npm run sync-gateway        Check only (changes nothing, exits 1 if a copy is stale): npm run sync-gateway -- --check
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const gw = JSON.parse(readFileSync(new URL("gateway.json", root), "utf8"));
const check = process.argv.includes("--check");
const previous = gw.previous.filter((u) => u !== gw.solana);
let stale = 0;

for (const file of gw.files) {
  const path = new URL(file, root);
  const before = readFileSync(path, "utf8");
  let after = before;
  for (const old of previous) after = after.split(old).join(gw.solana);
  if (!after.includes(gw.solana)) console.log(`WARN ${file}: doesn't mention ${gw.solana}; remove it from gateway.json "files" if it no longer needs the address`);
  if (after === before) continue;
  stale++;
  if (check) console.log(`STALE ${file}`);
  else {
    writeFileSync(path, after);
    console.log(`updated ${file}`);
  }
}
console.log(stale ? `${stale} file(s) ${check ? "carry an old address" : "updated"}` : `all ${gw.files.length} files carry ${gw.solana}`);
if (check && stale) process.exit(1);
