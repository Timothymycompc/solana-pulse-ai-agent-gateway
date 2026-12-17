import asyncio
from agents.mcp import MCPServerStreamableHttp
from common import URL, report
async def main():
    async with MCPServerStreamableHttp(name="Solana Pulse", params={"url": URL}) as pulse:  # Agent(..., mcp_servers=[pulse])
        tools = await pulse.list_tools()
        out = await pulse.call_tool("find_token", {"name": "BONK"})
        report("OpenAI Agents SDK (Python)", [t.name for t in tools], out.model_dump_json())
asyncio.run(main())
