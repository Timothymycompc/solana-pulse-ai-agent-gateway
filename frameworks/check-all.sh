#!/usr/bin/env bash
# Runs every framework check against the hosted server. Each check connects, lists the tools,
# and calls find_token once through the framework's own tool wrapper (one free call each).
set -u
cd "$(dirname "$0")"
fail=0
( cd ts && npm install --silent --no-audit --no-fund && for f in check-*.mts; do node --no-warnings "$f" || fail=1; done ) || fail=1
venv() { # name, packages...
  local d="py/.venv-$1"; shift
  [ -d "$d" ] || python3 -m venv "$d"
  "$d/bin/pip" install -q "$@"
}
venv core "mcp==1.30.0" "langchain-mcp-adapters==0.3.2" "pydantic-ai-slim[mcp]==2.82.0" "openai-agents==0.27.0"
venv adk "google-adk==2.17.0" "mcp==2.3.0"
venv crewai "crewai-tools[mcp]==1.15.52"
venv agno "agno==3.3.4" "fastmcp==4.2.10" "mcp==2.3.0"
cd py
for f in check_mcp_sdk check_langchain check_pydantic_ai check_openai_agents; do .venv-core/bin/python $f.py || fail=1; done
.venv-adk/bin/python check_google_adk.py || fail=1
.venv-crewai/bin/python check_crewai.py || fail=1
.venv-agno/bin/python check_agno.py || fail=1
exit $fail
