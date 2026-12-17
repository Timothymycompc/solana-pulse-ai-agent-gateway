import asyncio
from agno.tools.mcp import MCPTools
from common import HEADERS, URL, report
async def main():
    async with MCPTools(url=URL, transport="streamable-http", headers=HEADERS) as pulse:  # Agent(..., tools=[pulse])
        out = await pulse.functions["find_token"].entrypoint(name="BONK")
        report("Agno", list(pulse.functions), str(out))
asyncio.run(main())
