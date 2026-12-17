import json, re, sys
URL = "https://solana.pulsegateway.dev/mcp"
def report(name, tool_names, answer):
    text = answer if isinstance(answer, str) else json.dumps(answer, default=str)
    ok = len(tool_names) == 11 and re.search(r"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", text)
    print(f"{'PASS' if ok else 'FAIL'} {name}: {len(tool_names)} tools; find_token -> {re.sub(r'\s+',' ',text[:150])}")
    if not ok: sys.exit(1)
