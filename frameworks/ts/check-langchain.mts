import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { HEADERS, report, URL_ } from "./common.mts";
const client = new MultiServerMCPClient({ mcpServers: { pulse: { transport: "http", url: URL_, headers: HEADERS } } });
const tools = await client.getTools(); // names come prefixed: pulse_find_token. Pass to createAgent({ tools })
const out = await tools.find((t) => t.name === "pulse_find_token")!.invoke({ name: "BONK" });
report("LangChain.js (@langchain/mcp-adapters)", tools.map((t) => t.name), out);
await client.close();
