# Developing Solana Pulse

## Where things live

```
server/            the backend (Express + MCP), bundled to dist/server.cjs
  index.ts         routes, MCP server, discovery files (llms.txt, mcp.json, sitemap)
  tools/           the tool registry: one definition per tool
  pricing.ts       price of every tool and the free-call allowance
  x402.ts          x402 payment setup (facilitator, payout wallet, settle hook)
  meter.ts         who may call: free tool, owner key, free call, or payment
  db.ts            database tables and inserts
  callers.ts       sorts callers into bots, AI apps, scripts and browsers by user agent
  owner.ts         owner dashboard data: revenue per tool, callers, visitors
  x.ts             posts to the Pulse X account: milestones, weekly stats, then the queue
  x-edits.ts       the owner's edits to upcoming queue posts (saved in the database, no deploy needed)
  x-manual.ts      posts the owner writes by hand (npm run x-post), with pictures or a video
  x-queue.ts       the queue of X posts (only approved ones go out) and the list pull requests to announce
  pages.ts         serves each website page with its text already in the HTML (for readers without JavaScript)
  telegram.ts      the Telegram bot: paste a token, address or transaction, get the tool's answer (same free calls, logged)
  mcp-accept.ts    lets /mcp clients with a bare Accept header in (the MCP library would answer 406)
  auth.ts          reads the owner key from a request
  secrets.ts       loads secrets from Google Secret Manager
src/               the website (React + Tailwind)
  index.css        colors and shared styles
  components/ui/   shared UI helpers (button styles, verdict stamps and check lines)
  pages/           one file per page type; route.tsx picks the page for a path
  pages/owner/     the owner dashboard's tabs (Overview, Money, Tools, Callers, Visitors, Runs); OwnerPage.tsx holds them
  ssr.tsx          renders a page on the server, used by server/pages.ts
  nav.ts           sidebar sections and links
scripts/           deploy, RPC key setup, tool check
tests/             safety, metering and unit tests; fixtures/ holds recorded mainnet data
```

## Set up on a new device

```bash
git clone git@github.com:Timothymycompc/solana-pulse-ai-agent-gateway.git
cd solana-pulse-ai-agent-gateway
nvm use            # Node 20 (see .nvmrc)
npm install
cp .env.example .env   # fill in DATABASE_URL at minimum
npm run dev            # http://localhost:3000
```

To deploy from the new device, install the Google Cloud CLI, run `gcloud auth login` and `gcloud config set project x300-506418`. Secrets stay in Secret Manager, so nothing else needs copying.

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site and API locally |
| `npm run check` | Type check plus the tool check (prices, docs) |
| `npm test` | The test suite (offline; replays recorded mainnet data) |
| `npm run test:record` | Re-record the mainnet scenarios in `tests/fixtures/` |
| `npm run build` | Check, then bundle everything into `dist/` |
| `npm run deploy -- --check-only` | Check setup and code without uploading |
| `npm run deploy` | Back up, deploy hidden, test, then go live |
| `npm run telegram-setup` | Set up the Telegram bot: store its token, then (after a deploy) connect it; `-- owner <id>` marks your own account |
| `npm run set-rpc-key` | Store a new Helius (or other) RPC key |
| `npm run accuracy-setup` | Start the token_safety accuracy test on Google Cloud (Cloud Scheduler, every 10 minutes): 100 young tokens people are trading, each checked again a week later |
| `npm run accuracy-rerun` | Queue the 500 tokens of the 2026-10-16 audit (tests/audit/) for fresh verdicts on Google Cloud |
| `npm run accuracy` | Show the accuracy test's results: verdicts, how many rugs it caught, false alarms |
| `npm run set-jupiter-key` | Store a free Jupiter API key (portal.jup.ag) for token data and sell tests |
| `npm run secure-db` | New database passwords (old one not needed), backups on, unused secrets removed |
| `npm run x-setup` | Store the X keys and schedule the X poster (Tue, Thu, Sat at 16:00 UTC) |
| `npm run x-key-1` … `x-key-4` | Replace one X key (1 API Key, 2 API Key Secret, 3 Access Token, 4 Access Token Secret); refuses a wrong-shaped paste |
| `npm run x-check` | Test the stored X keys against X without printing them; READY means they can post |
| `npm run x` (or `pulsex`) | The X menu: command sheet, what's scheduled, upcoming posts to read and edit in nano, change the schedule, manual post |
| `npm run x-times` | Show when the X poster runs; `-- tue,thu,sat 11am` changes it (Central time), `-- off` / `-- on` pauses and resumes |
| `npm run x-next` | Post the bot's next item now, after a preview and a yes |
| `npm run x-post -- "text" [files]` | Post your own text with up to 4 pictures or one video/GIF, after a preview and a yes (`-` instead of the text to type it) |
| `npm run x-videos` | Upload the tool videos (from ~/pulse-video/clips.py) for the X poster's video posts |
| `bash scripts/go-live.sh` | Send all visitors to the newest version (if the site is stuck on an old one) |

## Add a tool

1. Pick the file in `server/tools/` that matches the category (`transactions.ts`, `tokens.ts`, `wallet.ts`, `basic.ts`), or create a new one.
2. Write a `ToolDef` (copy an existing one such as `walletSnapshot` in `wallet.ts`). Fill in every field: `useWhen` tells agents when to call it, `inputDocs` says how to get each input, `outputs` says what each field means and how it is computed, and `example` builds real mainnet inputs for the playground.
3. Add it to that file's list at the bottom (for example `WALLET_TOOLS`). New files also need adding to `TOOLS` in `server/tools/index.ts`.
4. Give it a price in `server/pricing.ts` (`null` means free). A paid tool also needs a fixed, real example input in `LISTING_EXAMPLES` in `server/x402.ts`; x402 directories show it in the tool's listing.
5. Run `npm run check`. It fails if the price, a paid tool's listing example, an input's docs, or an output's docs are missing.

That is all. The MCP tool, `POST /api/tools/<name>`, the docs page, the playground, `llms.txt`, `mcp.json` and the sitemap update by themselves.

A new category also needs adding to `ToolCategory` in `server/tools/types.ts` and `CATEGORY_LABELS` in `src/lib/toolsApi.ts`.

## Change a price

Edit `server/pricing.ts`. The x402 offer, docs, pricing page and MCP descriptions all read from it. `FREE_CALLS_PER_TOOL` sets the daily free calls each caller gets per paid tool.

## Change colors

Edit the `@theme` block at the top of `src/index.css`. `accent` is the brand color, `ink` the greys, and `success`, `warning`, `danger` and `info` the status colors. Every page uses these names, so one edit changes the whole site.

## Change buttons

Use `button('primary' | 'secondary' | 'ghost', 'sm' | 'md')` from `src/components/ui/button.ts`:

```tsx
<Link to="/docs/quickstart" className={button('primary')}>Quickstart</Link>
```

Edit that file to restyle every button at once.

## Add a page

Write the page in `src/pages/`, add its path to `App.tsx`, add a sidebar link in `src/nav.ts`, and add the path to the sitemap list in `server/index.ts`.

## Moving the hosted service to a new address

The address lives in one file: `gateway.json`. To move a service, add its current address to `previous`
(`{"url": "<old>", "now": "solana"}` or `"now": "base"`), set the new address, commit and push to main. That's all:
`.github/workflows/move-gateway.yml` then copies it into every file listed in `files`, gives each package whose
published files changed a new patch version (`scripts/bump-changed.mjs`, one above both the repo's and the registry's
version), runs the full tests, commits, and starts the npm, PyPI, Agent Kit and MCP Registry publishes. The profile
README and the portfolio site read the same file on their scheduled runs. `tests/gateway-url.test.ts` fails if any
copy is left behind. To do the copy by hand: `npm run sync-gateway`.

Publishing needs each package's trusted publisher set up once, with the permission "npm publish" (not "stage
publish"): solana-pulse, agentkit-solana-pulse and elizaos-plugin-solana-pulse trust `publish-packages.yml`;
solana-agent-kit-plugin-pulse trusts `publish-agent-kit.yml`; PyPI's solana-pulse trusts `publish-packages.yml`.
