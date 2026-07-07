/** Turns a raw generation error into a friendly, actionable message. */
export function humanizeGenerationError(raw: string): string {
  const msg = (raw || "").toLowerCase();

  if (msg.includes("quota") || msg.includes("rate") || msg.includes("429") || msg.includes("resource_exhausted")) {
    return "You've hit the AI provider's rate limit (the Gemini free tier is small). Wait a minute and press Retry, or enable billing on your Google AI key for higher limits.";
  }
  if (msg.includes("api key") || msg.includes("unauthenticated") || msg.includes("401") || msg.includes("permission")) {
    return "The AI provider rejected the request — check that your API key is valid and has access to the model.";
  }
  if (msg.includes("safety") || msg.includes("blocked")) {
    return "The model blocked this request for safety reasons. Try rephrasing your prompt.";
  }
  if (msg.includes("timeout") || msg.includes("network") || msg.includes("fetch failed")) {
    return "The request timed out or the network failed. Please try again.";
  }
  // Fall back to the raw message (trimmed) so nothing is hidden.
  const trimmed = (raw || "Generation failed.").replace(/\s+/g, " ").trim();
  return trimmed.length > 240 ? trimmed.slice(0, 237) + "…" : trimmed;
}
