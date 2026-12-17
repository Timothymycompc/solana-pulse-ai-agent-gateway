import asyncio
from langchain_mcp_adapters.client import MultiServerMCPClient
from common import HEADERS, URL, report
async def main():
    client = MultiServerMCPClient({"pulse": {"transport": "streamable_http", "url": URL, "headers": HEADERS}})
    tools = await client.get_tools()  # create_agent(model, tools)
    t = next(t for t in tools if t.name.endswith("find_token"))
    out = await t.ainvoke({"name": "BONK"})
    report("LangChain / LangGraph (Python)", [t.name for t in tools], out)
asyncio.run(main())
