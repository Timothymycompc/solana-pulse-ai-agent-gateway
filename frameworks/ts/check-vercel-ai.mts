import { createMCPClient } from "@ai-sdk/mcp";
import { HEADERS, report, URL_ } from "./common.mts";
const pulse = await createMCPClient({ transport: { type: "http", url: URL_, headers: HEADERS } });
const tools = await pulse.tools(); // pass to generateText / streamText / Agent: { tools }
const out = await (tools as any).find_token.execute({ name: "BONK" }, { toolCallId: "t1", messages: [] });
report("Vercel AI SDK (@ai-sdk/mcp)", Object.keys(tools), out);
await pulse.close();
