export const URL_ = "https://solana.pulsegateway.dev/mcp";
// Optional: a Pulse key (PULSE_API_KEY) lifts the 25-free-calls-a-day limit. Without one, the free calls are used.
// x-pulse-kit marks these runs as our own checks on the gateway's Callers page.
export const HEADERS: Record<string, string> = { "x-pulse-kit": "pulse-frameworks-check/1", ...(process.env.PULSE_API_KEY ? { "x-api-key": process.env.PULSE_API_KEY } : {}) };
export function report(name: string, toolNames: string[], answer: unknown) {
  const text = typeof answer === "string" ? answer : JSON.stringify(answer);
  // A real answer names BONK's mint as "best"; a payment-required answer (x402Version) is not a pass.
  const ok = toolNames.length === 11 && /best[\s\S]{0,40}?address[\s\S]{0,20}?DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/.test(text) && !/x402Version|Payment required/i.test(text);
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${toolNames.length} tools; find_token -> ${text.slice(0, 160).replace(/\s+/g, " ")}`);
  if (!ok) process.exitCode = 1;
}
