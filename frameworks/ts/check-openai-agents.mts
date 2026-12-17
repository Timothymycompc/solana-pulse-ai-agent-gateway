import { MCPServerStreamableHttp } from "@openai/agents";
import { report, URL_ } from "./common.mts";
const pulse = new MCPServerStreamableHttp({ url: URL_, name: "Solana Pulse" });
await pulse.connect(); // then: new Agent({ ..., mcpServers: [pulse] })
const tools = await pulse.listTools();
const out = await pulse.callTool("find_token", { name: "BONK" });
report("OpenAI Agents SDK (JS)", tools.map((t) => t.name), out);
await pulse.close();
