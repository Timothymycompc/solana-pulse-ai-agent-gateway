import asyncio
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client
from common import HEADERS, URL, report
async def main():
    async with streamablehttp_client(URL, headers=HEADERS) as (read, write, _):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = (await session.list_tools()).tools
            out = await session.call_tool("find_token", {"name": "BONK"})
            report("MCP Python SDK (any framework)", [t.name for t in tools], out.model_dump_json())
asyncio.run(main())
