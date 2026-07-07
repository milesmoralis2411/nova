import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModelV1 } from "ai";

export type ProviderId = "google" | "anthropic";

export interface SelectedModel {
  id: ProviderId;
  model: LanguageModelV1;
  /** Human-readable label surfaced in the UI and persisted with messages. */
  label: string;
  modelId: string;
}

/**
 * Picks the first configured AI provider. Gemini is preferred, Claude is the
 * fallback. Returns `null` when no key is set so callers can degrade to the
 * offline mock generator.
 */
export function getModel(): SelectedModel | null {
  if (process.env.GEMINI_API_KEY) {
    const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
    const modelId = process.env.GEMINI_MODEL ?? "gemini-2.5-pro";
    return { id: "google", model: google(modelId), label: "Gemini 2.5 Pro", modelId };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const modelId = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";
    return { id: "anthropic", model: anthropic(modelId), label: "Claude Sonnet", modelId };
  }
  return null;
}

/** True when at least one provider key is configured. */
export function hasAIProvider(): boolean {
  return Boolean(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY);
}
