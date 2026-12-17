export const URL_ = "https://solana.pulsegateway.dev/mcp";
export function report(name: string, toolNames: string[], answer: unknown) {
  const text = typeof answer === "string" ? answer : JSON.stringify(answer);
  const ok = toolNames.length === 11 && /BONK|DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/.test(text);
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${toolNames.length} tools; find_token -> ${text.slice(0, 160).replace(/\s+/g, " ")}`);
  if (!ok) process.exitCode = 1;
}
