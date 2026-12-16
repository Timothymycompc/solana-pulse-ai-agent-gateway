// Turns a Pulse answer into the plain words the agent replies with. Every reply names its source.

const SOURCE = "Source: Solana Pulse, live Solana mainnet data.";

export function replyText(tool: string, data: Record<string, any>): string {
  const lines: string[] = [];
  if (tool === "find_token") {
    const best = data.best;
    if (best?.address) {
      lines.push(`${best.symbol ?? "?"} (${best.name ?? "unknown name"}): ${best.address}. Confidence: ${data.confidence ?? "unknown"}.`);
      if (Number(data.copycats) > 0) lines.push(`${data.copycats} other tokens use a similar name. Use this address, not the name.`);
    } else {
      lines.push(`No token found for "${data.name ?? "that name"}".`);
    }
    if (data.next_step) lines.push(String(data.next_step));
  } else if (tool === "check_address") {
    lines.push(`${data.address ?? "This address"} is ${data.kind ?? "of an unknown kind"}.`);
    if (data.sol_now !== undefined && data.sol_now !== null) lines.push(`It holds ${data.sol_now} SOL now${Array.isArray(data.tokens_now) ? ` and ${data.tokens_now.length} kinds of token` : ""}.`);
    if (data.busy) lines.push(`Busy: ${data.busy.txs} transactions in the last ${data.busy.hours} hour(s), the pattern of an exchange or service wallet.`);
    if (data.solscan) lines.push(`Solscan: ${data.solscan}`);
  } else if (tool === "read_transaction") {
    const result = data.result === "success" ? "Succeeded." : `Result: ${data.result ?? "unknown"}.`;
    const payer = data.fee_payer ? ` Fee payer: ${data.fee_payer}${(data.signers ?? []).includes(data.fee_payer) ? " (signed)" : ""}.` : "";
    lines.push(`${result}${payer}`);
    for (const s of data.sent ?? []) {
      const tokens = (s.tokens ?? []).map((t: any) => `${t.amount} ${t.symbol ?? t.token}`).join(", ");
      lines.push(`${s.wallet} sent ${[s.sol && Number(s.sol) > 0 ? `${s.sol} SOL` : "", tokens].filter(Boolean).join(" and ") || "nothing measurable"}${s.other_side ? ` (to ${s.other_side})` : ""}.`);
    }
    if (Array.isArray(data.programs) && data.programs.length) lines.push(`Programs: ${data.programs.join(", ")}.`);
    if (data.solscan) lines.push(`Solscan: ${data.solscan}`);
  } else if (typeof data.summary === "string" && data.summary) {
    const verdict = typeof data.verdict === "string" ? data.verdict : "";
    lines.push(verdict && !data.summary.startsWith(verdict) ? `${verdict}: ${data.summary}` : data.summary);
    if (tool === "token_safety") lines.push("A safety check can't promise a token is safe. It looks for the known ways people lose money with a token.");
  } else {
    lines.push("Pulse answered without a summary. The full answer is in the action's data.");
  }
  lines.push(SOURCE);
  return lines.join("\n");
}
