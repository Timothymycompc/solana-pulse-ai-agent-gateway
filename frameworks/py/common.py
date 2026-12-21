import json, re, sys
URL = "https://solana.pulsegateway.dev/mcp"
# Optional: a Pulse key (PULSE_API_KEY) lifts the 25-free-calls-a-day limit. Without one, the free calls are used.
import os
# x-pulse-kit marks these runs as our own checks on the gateway's Callers page.
HEADERS = {"x-pulse-kit": "pulse-frameworks-check/1", **({"x-api-key": os.environ["PULSE_API_KEY"]} if os.environ.get("PULSE_API_KEY") else {})}
def report(name, tool_names, answer):
    text = answer if isinstance(answer, str) else json.dumps(answer, default=str)
    # A real answer names BONK's mint as "best"; a payment-required answer (x402Version) is not a pass.
    ok = (len(tool_names) == 11 and re.search(r"best[\s\S]{0,40}?address[\s\S]{0,20}?DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", text)
          and not re.search(r"x402Version|Payment required", text, re.I))
    print(f"{'PASS' if ok else 'FAIL'} {name}: {len(tool_names)} tools; find_token -> {re.sub(r'\s+',' ',text[:150])}")
    if not ok: sys.exit(1)
