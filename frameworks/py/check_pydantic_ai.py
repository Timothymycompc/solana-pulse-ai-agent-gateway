import asyncio
from pydantic_ai.mcp import MCPToolset
from common import HEADERS, URL, report
async def main():
    pulse = MCPToolset(URL, headers=HEADERS)  # Agent(model, toolsets=[pulse])
    async with pulse:
        tools = await pulse.list_tools()
        out = await pulse.direct_call_tool("find_token", {"name": "BONK"})
        report("PydanticAI", [t.name for t in tools], out)
asyncio.run(main())
