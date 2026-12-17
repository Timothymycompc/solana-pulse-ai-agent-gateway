import { MCPClient } from "@mastra/mcp";
import { HEADERS, report, URL_ } from "./common.mts";
const mcp = new MCPClient({ servers: { pulse: { url: new URL(URL_), requestInit: { headers: HEADERS } } } });
const tools = await mcp.listTools(); // new Agent({ ..., tools }) — names come prefixed: pulse_find_token
const t: any = tools["pulse_find_token"];
const out = await t.execute({ name: "BONK" }, {});
report("Mastra (@mastra/mcp)", Object.keys(tools), out);
await mcp.disconnect();
