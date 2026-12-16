// After `npm run sync-gateway` changes files, gives every package whose published files changed a new patch version,
// so the publish workflows (which skip a version that's already out) release it. The new version is one patch above
// the higher of the repo's version and the registry's, so a release made outside this repo is never collided with.
// Usage: node scripts/bump-changed.mjs <changed file> ...      (prints what it bumped; changes nothing if none apply)
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const write = (f, s) => writeFileSync(new URL(f, root), s);

// What each package publishes from, where its version is written, and where its published versions are listed.
export const PACKAGES = [
  { name: "solana-pulse (npm)", dir: "js/", registry: npm("solana-pulse"), json: ["js/package.json", "js/package-lock.json"], consts: [["js/src/index.ts", /(export const VERSION = ")([^"]+)(")/]] },
  { name: "agentkit-solana-pulse", dir: "agentkit/", registry: npm("agentkit-solana-pulse"), json: ["agentkit/package.json"], consts: [["agentkit/src/client.ts", /(PACKAGE_VERSION = ")([^"]+)(")/]] },
  { name: "solana-agent-kit-plugin-pulse", dir: "agent-kit/", registry: npm("solana-agent-kit-plugin-pulse"), json: ["agent-kit/package.json", "agent-kit/package-lock.json"], consts: [["agent-kit/src/client.ts", /(PLUGIN_VERSION = ")([^"]+)(")/]] },
  { name: "elizaos-plugin-solana-pulse", dir: "eliza-plugin/", registry: npm("elizaos-plugin-solana-pulse"), json: ["eliza-plugin/package.json"], consts: [["eliza-plugin/src/client.ts", /(PLUGIN_VERSION = ")([^"]+)(")/]] },
  { name: "solana-pulse (PyPI)", dir: "python/", registry: pypi("solana-pulse"), json: [], consts: [["python/pyproject.toml", /(\nversion = ")([^"]+)(")/], ["python/src/solana_pulse/__init__.py", /(__version__ = ")([^"]+)(")/]] },
  // The MCP Registry listing: server.json, and the server's one version number that the version test keeps equal to it.
  { name: "MCP Registry listing", only: ["server.json"], registry: mcp("io.github.Timothymycompc/solana-pulse-gateway"), json: ["server.json", "package.json", "package-lock.json"], consts: [["server/version.ts", /(export const VERSION = ")([^"]+)(")/]] },
];

function npm(name) {
  return async () => (await (await fetch(`https://registry.npmjs.org/${name}`)).json())["dist-tags"]?.latest;
}
function pypi(name) {
  return async () => (await (await fetch(`https://pypi.org/pypi/${name}/json`)).json()).info?.version;
}
function mcp(name) {
  return async () => {
    const d = await (await fetch(`https://registry.modelcontextprotocol.io/v0/servers?search=${name}`)).json();
    return (d.servers ?? []).map((s) => (s.server ?? s).version).sort(cmp).pop();
  };
}
const parts = (v) => String(v).split(".").map((n) => parseInt(n, 10) || 0);
export function cmp(a, b) {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}
export const nextPatch = (v) => { const [a, b, c] = parts(v); return `${a}.${b}.${c + 1}`; };

// Files that ship: a package's own files, minus its tests and helper scripts.
export const touches = (pkg, file) =>
  pkg.only ? pkg.only.includes(file) : file.startsWith(pkg.dir) && !/\/(test|tests|scripts)\//.test(file.slice(pkg.dir.length - 1));

function currentVersion(pkg) {
  if (pkg.json.length) return JSON.parse(read(pkg.json[0])).version;
  const [file, re] = pkg.consts[0];
  return read(file).match(re)[2];
}

function setVersion(pkg, v) {
  for (const f of pkg.json) {
    if (!existsSync(new URL(f, root))) continue;
    // Only the version lines change, so each file keeps its own layout: the top-level "version", and in a lockfile
    // the root package's entry under "packages" > "".
    let s = read(f).replace(/^(  "version": ")[^"]+(")/m, `$1${v}$2`);
    s = s.replace(/("packages": \{\s*"": \{[^{}]*?"version": ")[^"]+(")/, `$1${v}$2`);
    if (JSON.parse(s).version !== v) throw new Error(`${f}: couldn't set the version`);
    write(f, s);
  }
  for (const [f, re] of pkg.consts) write(f, read(f).replace(re, `$1${v}$3`));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const changed = process.argv.slice(2);
  for (const pkg of PACKAGES) {
    if (!changed.some((f) => touches(pkg, f))) continue;
    const local = currentVersion(pkg);
    let published;
    try {
      published = await pkg.registry();
    } catch (e) {
      throw new Error(`${pkg.name}: couldn't read its published version (${e.message}); not guessing one`);
    }
    const base = published && cmp(published, local) > 0 ? published : local;
    const v = nextPatch(base);
    setVersion(pkg, v);
    console.log(`${pkg.name}: ${local} (repo), ${published ?? "none"} (published) -> ${v}`);
  }
}
