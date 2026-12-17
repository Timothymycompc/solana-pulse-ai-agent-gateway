import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { HEADERS, report, URL_ } from "./common.mts";
const client = new Client({ name: "my-agent", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(new URL(URL_), { requestInit: { headers: HEADERS } }));
const { tools } = await client.listTools();
const out = await client.callTool({ name: "find_token", arguments: { name: "BONK" } });
report("MCP TypeScript SDK (any framework)", tools.map((t) => t.name), out);
await client.close();
