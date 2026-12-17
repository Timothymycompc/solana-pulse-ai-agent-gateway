from crewai_tools import MCPServerAdapter
from common import HEADERS, URL, report
with MCPServerAdapter({"url": URL, "transport": "streamable-http", "headers": HEADERS}) as tools:  # Agent(..., tools=tools)
    t = next(t for t in tools if t.name == "find_token")
    out = t.run(name="BONK")
    report("CrewAI (crewai-tools)", [t.name for t in tools], out)
