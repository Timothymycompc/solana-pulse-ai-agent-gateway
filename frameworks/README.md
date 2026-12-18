# Use Solana Pulse in your agent framework

Solana Pulse is an MCP server, so any framework that can load an MCP server can use it with no plugin:
point it at `https://solana.pulsegateway.dev/mcp` and hand the tools to your agent. There's no install
from us, no account and no key. Every tool gives 25 free calls a day.

What your agent gets: 11 read-only tools, such as `check_tx` (what a transaction will do before you sign it),
`tx_matches` (does it do what the user asked), `token_safety`, `rug_check`, `send_check`, `check_address`
and `find_token`. Each tool's inputs and outputs: <https://solana.pulsegateway.dev/tools>.

## What each tool takes and gives back

| Tool | Give it | Gets back |
|---|---|---|
| `check_tx` | `tx` (base64, unsigned is fine) | **OK / REVIEW / BLOCK**: BLOCK means don't sign |
| `tx_matches` | `tx` + `expected` (token, amount, to) | **MATCH / MISMATCH**: MISMATCH means don't sign |
| `send_check` | `to` (the address you'd send to) | **OK / REVIEW / BLOCK**: BLOCK means don't send |
| `token_safety` | `token` (address) | **SAFE / CAUTION / AVOID**, plus `rug_chance` |
| `rug_check` | `token` (address or ticker) | the same verdict as a written report |
| `find_token` | `name` ("BONK") | `best` address and `confidence` (`best` is null when it isn't safe to pick one) |
| `check_address` | `address` | `kind`: wallet, program, token, token account... |
| `read_transaction` | `signature` | who sent and who received what |
| `read_wallet` | `wallet` | where the money went, with flags such as sweeper or lookalike address |
| `token_traders` | `token` | early buyers, snipers and who made money |
| `tx_version` | `tx_id` or `tx` | its version (legacy, 0 or 1) and which code can read it |

Everything is read-only: nothing is signed or sent. "unknown", an error or a payment-required answer means
**not checked**, never safe. A clean answer means none of the traps we know about were found, not a promise.
Have a key? Send it as the `x-api-key` header ([where it goes in each framework](#using-a-key)).

## Tested

Each snippet below was checked against the live server on 2026-12-17 by the script next to it: it connects,
lists the 11 tools, and calls `find_token` once through the framework's own tool wrapper. The line that hands
the tools to an agent is each framework's standard usage; it wasn't run here, since that needs a model key.
Run them all yourself with `./check-all.sh` (it passed end to end on 2026-12-17).

| Framework | Language | Version tested | Check |
|---|---|---|---|
| [Vercel AI SDK](#vercel-ai-sdk) | TypeScript | ai 7.1.13, @ai-sdk/mcp 2.0.118 | [check-vercel-ai.mts](ts/check-vercel-ai.mts) |
| [LangChain.js / LangGraph.js](#langchainjs) | TypeScript | @langchain/mcp-adapters 2.0.3 | [check-langchain.mts](ts/check-langchain.mts) |
| [OpenAI Agents SDK](#openai-agents-sdk-typescript) | TypeScript | @openai/agents 0.23.2 | [check-openai-agents.mts](ts/check-openai-agents.mts) |
| [Mastra](#mastra) | TypeScript | @mastra/mcp 2.13.1 | [check-mastra.mts](ts/check-mastra.mts) |
| [MCP SDK, for anything else](#any-other-typescript-framework) | TypeScript | @modelcontextprotocol/sdk 1.32.3 | [check-mcp-sdk.mts](ts/check-mcp-sdk.mts) |
| [LangChain / LangGraph](#langchain-python) | Python | langchain-mcp-adapters 0.3.2 | [check_langchain.py](py/check_langchain.py) |
| [OpenAI Agents SDK](#openai-agents-sdk-python) | Python | openai-agents 0.27.0 | [check_openai_agents.py](py/check_openai_agents.py) |
| [PydanticAI](#pydanticai) | Python | pydantic-ai-slim 2.82.0 | [check_pydantic_ai.py](py/check_pydantic_ai.py) |
| [Google ADK](#google-adk) | Python | google-adk 2.17.0 | [check_google_adk.py](py/check_google_adk.py) |
| [CrewAI](#crewai) | Python | crewai-tools 1.15.52 | [check_crewai.py](py/check_crewai.py) |
| [Agno](#agno) | Python | agno 3.3.4 | [check_agno.py](py/check_agno.py) |
| [MCP SDK, for anything else](#any-other-python-framework) | Python | mcp 1.30.0 | [check_mcp_sdk.py](py/check_mcp_sdk.py) |

Using **Coinbase AgentKit** or **Solana Agent Kit**? Both build their agents with LangChain or the Vercel AI SDK:
add the Pulse tools from those snippets to the same tools list as your kit's tools.

## TypeScript

### Vercel AI SDK
```ts
import { createMCPClient } from "@ai-sdk/mcp";
import { generateText } from "ai";

const pulse = await createMCPClient({ transport: { type: "http", url: "https://solana.pulsegateway.dev/mcp" } });
const tools = await pulse.tools();
const { text } = await generateText({ model, tools, prompt: "Is this token safe to buy? <mint>" });
await pulse.close();
```

### LangChain.js
```ts
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";

const client = new MultiServerMCPClient({ mcpServers: { pulse: { transport: "http", url: "https://solana.pulsegateway.dev/mcp" } } });
const tools = await client.getTools(); // names come prefixed: pulse_check_tx, pulse_token_safety, ...
const agent = createAgent({ model, tools });
```

### OpenAI Agents SDK (TypeScript)
```ts
import { Agent, MCPServerStreamableHttp, run } from "@openai/agents";

const pulse = new MCPServerStreamableHttp({ url: "https://solana.pulsegateway.dev/mcp", name: "Solana Pulse" });
await pulse.connect();
const agent = new Agent({ name: "Wallet agent", instructions: "Check every transaction with check_tx before signing.", mcpServers: [pulse] });
const result = await run(agent, "Check this transaction before I sign it: <base64>");
await pulse.close();
```

### Mastra
```ts
import { MCPClient } from "@mastra/mcp";
import { Agent } from "@mastra/core/agent";

const mcp = new MCPClient({ servers: { pulse: { url: new URL("https://solana.pulsegateway.dev/mcp") } } });
const agent = new Agent({ name: "Wallet agent", instructions: "...", model, tools: await mcp.listTools() }); // pulse_check_tx, ...
```

### Any other TypeScript framework
```ts
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const client = new Client({ name: "my-agent", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(new URL("https://solana.pulsegateway.dev/mcp")));
const { tools } = await client.listTools();   // map these into your framework's tool format
const answer = await client.callTool({ name: "check_tx", arguments: { tx: base64Tx } });
```

## Python

### LangChain (Python)
```python
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain.agents import create_agent

client = MultiServerMCPClient({"pulse": {"transport": "streamable_http", "url": "https://solana.pulsegateway.dev/mcp"}})
tools = await client.get_tools()
agent = create_agent(model, tools)
```

### OpenAI Agents SDK (Python)
```python
from agents import Agent, Runner
from agents.mcp import MCPServerStreamableHttp

async with MCPServerStreamableHttp(name="Solana Pulse", params={"url": "https://solana.pulsegateway.dev/mcp"}) as pulse:
    agent = Agent(name="Wallet agent", instructions="Check every transaction with check_tx before signing.", mcp_servers=[pulse])
    result = await Runner.run(agent, "Is this token safe to buy? <mint>")
```

### PydanticAI
```python
from pydantic_ai import Agent
from pydantic_ai.mcp import MCPToolset

pulse = MCPToolset("https://solana.pulsegateway.dev/mcp")
agent = Agent(model, toolsets=[pulse])
```

### Google ADK
```python
from google.adk.agents import LlmAgent
from google.adk.tools.mcp_tool.mcp_toolset import McpToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPConnectionParams

pulse = McpToolset(connection_params=StreamableHTTPConnectionParams(url="https://solana.pulsegateway.dev/mcp"))
agent = LlmAgent(model="gemini-2.5-flash", name="wallet_agent", tools=[pulse])
```
ADK 2.17 needs the `mcp` package installed next to it (`pip install google-adk mcp`).

### CrewAI
```python
from crewai import Agent
from crewai_tools import MCPServerAdapter

with MCPServerAdapter({"url": "https://solana.pulsegateway.dev/mcp", "transport": "streamable-http"}) as tools:
    agent = Agent(role="Wallet guard", goal="Never sign an unchecked transaction", backstory="...", tools=tools)
```
Install with `pip install "crewai-tools[mcp]"`.

### Agno
```python
from agno.agent import Agent
from agno.tools.mcp import MCPTools

async with MCPTools(url="https://solana.pulsegateway.dev/mcp", transport="streamable-http") as pulse:
    agent = Agent(model=model, tools=[pulse])
```
Agno 3.3 needs `pip install agno "fastmcp>=4,<5"`.

### Any other Python framework
```python
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

async with streamablehttp_client("https://solana.pulsegateway.dev/mcp") as (read, write, _):
    async with ClientSession(read, write) as session:
        await session.initialize()
        tools = (await session.list_tools()).tools   # map these into your framework's tool format
        answer = await session.call_tool("check_tx", {"tx": base64_tx})
```

## Using a key

If you were given a Pulse key, send it as an `x-api-key` header (or `Authorization: Bearer <key>`); the key's
own limits then apply instead of the 25 free calls. Where each framework takes headers:

| Framework | Where the header goes |
|---|---|
| Vercel AI SDK | `transport: { type: "http", url, headers: { "x-api-key": KEY } }` |
| LangChain.js | `{ transport: "http", url, headers: { "x-api-key": KEY } }` |
| OpenAI Agents SDK (TS) | `new MCPServerStreamableHttp({ url, name, requestInit: { headers: { "x-api-key": KEY } } })` |
| Mastra | `{ url: new URL(url), requestInit: { headers: { "x-api-key": KEY } } }` |
| MCP SDK (TS) | `new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { "x-api-key": KEY } } })` |
| LangChain (Python) | `{"transport": "streamable_http", "url": url, "headers": {"x-api-key": KEY}}` |
| OpenAI Agents SDK (Python) | `params={"url": url, "headers": {"x-api-key": KEY}}` |
| PydanticAI | `MCPToolset(url, headers={"x-api-key": KEY})` |
| Google ADK | `StreamableHTTPConnectionParams(url=url, headers={"x-api-key": KEY})` |
| CrewAI | `{"url": url, "transport": "streamable-http", "headers": {"x-api-key": KEY}}` |
| Agno | `MCPTools(url=url, transport="streamable-http", headers={"x-api-key": KEY})` |
| MCP SDK (Python) | `streamablehttp_client(url, headers={"x-api-key": KEY})` |

Every check here reads a key from `PULSE_API_KEY` when it's set, and all 12 passed with one on 2026-12-17.
Keep the key out of your code and your repo: read it from an environment variable.

## After the free calls

Each tool gives 25 free calls a day per caller. After that, a call returns a payment-required result
instead of an answer (nothing is charged, nothing breaks): your agent sees that the check didn't run and
should treat the answer as unknown. To keep going, pay per call in USDC with x402 on Solana or Base; see
[Pricing and payments](../README.md#pricing-and-payments). A call that fails is never charged.

## What a check can't do

A check doesn't make a transaction or token safe. It looks for the known ways people lose money, and
"OK" or "SAFE" means none of the traps it knows about were found. How far each tool is proven, and on which
real cases, is on the [track record](https://solana.pulsegateway.dev/track-record).
