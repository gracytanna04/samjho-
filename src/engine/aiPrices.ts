/** USD per million tokens, from Anthropic's published price list as cached on 2026-12-10. Check before quoting costs. */
export const AI_PRICES: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-sonnet-5-6": { in: 2, out: 10 },
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-opus-5-6": { in: 4, out: 20 },
};

/** Cost in USD of the given token counts, or null for a model whose price is not listed. */
export function aiCost(model: string, inputTokens: number, outputTokens: number): number | null {
  const p = AI_PRICES[model];
  return p ? (inputTokens * p.in + outputTokens * p.out) / 1e6 : null;
}
