"use client";

import { experimental_useObject as useObject } from "ai/react";

import { generationSchema, type GenerationResult } from "@/lib/ai/schema";

export interface UseGenerationOptions {
  projectId: string;
  onFinish?: (result: GenerationResult | undefined) => void;
  onError?: (error: Error) => void;
}

/**
 * Wraps the AI SDK object-streaming hook to drive a single project's code
 * generation. `object` is a deep-partial `GenerationResult` that fills in as
 * the model streams.
 */
export function useGeneration({ projectId, onFinish, onError }: UseGenerationOptions) {
  const { object, submit, stop, isLoading, error } = useObject({
    api: `/api/projects/${projectId}/generate`,
    schema: generationSchema,
    onFinish: ({ object }) => onFinish?.(object),
    onError: (err) => onError?.(err instanceof Error ? err : new Error(String(err))),
  });

  return {
    object,
    isLoading,
    error,
    stop,
    generate: (prompt: string) => submit({ prompt }),
  };
}
