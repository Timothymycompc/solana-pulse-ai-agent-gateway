import asyncio
from agno.tools.mcp import MCPTools
from common import URL, report
async def main():
    async with MCPTools(url=URL, transport="streamable-http") as pulse:  # Agent(..., tools=[pulse])
        out = await pulse.functions["find_token"].entrypoint(name="BONK")
        report("Agno", list(pulse.functions), str(out))
asyncio.run(main())
