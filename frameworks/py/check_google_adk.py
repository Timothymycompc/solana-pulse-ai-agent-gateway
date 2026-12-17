import asyncio
from google.adk.tools.mcp_tool.mcp_toolset import McpToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPConnectionParams
from common import HEADERS, URL, report
async def main():
    pulse = McpToolset(connection_params=StreamableHTTPConnectionParams(url=URL, headers=HEADERS))  # LlmAgent(..., tools=[pulse])
    tools = await pulse.get_tools()
    t = next(t for t in tools if t.name == "find_token")
    out = await t.run_async(args={"name": "BONK"}, tool_context=None)
    report("Google ADK", [t.name for t in tools], out)
    await pulse.close()
asyncio.run(main())
