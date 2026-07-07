"use client";

import * as React from "react";
import { AlertTriangle, RotateCcw, Sparkles, User, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GenerationResult } from "@/lib/ai/schema";
import type { Message } from "@/features/workspace/types";
import { SUGGESTED_EDITS, SUGGESTED_PROMPTS } from "../constants";
import { Composer } from "./composer";
import { GeneratingMessage } from "./generating-message";
import { MessageBubble } from "./message-bubble";
import { SuggestedPrompts } from "./suggested-prompts";

export interface GenerationError {
  prompt: string;
  message: string;
}

interface ChatPanelProps {
  messages: Message[];
  modelLabel: string;
  offline: boolean;
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (prompt?: string) => void;
  onStop: () => void;
  isGenerating: boolean;
  streaming: boolean;
  streamPrompt: string;
  streamObject: Partial<GenerationResult> | undefined;
  error?: GenerationError | null;
  onRetry?: () => void;
  onDismissError?: () => void;
}

export function ChatPanel({
  messages,
  modelLabel,
  offline,
  input,
  onInputChange,
  onSubmit,
  onStop,
  isGenerating,
  streaming,
  streamPrompt,
  streamObject,
  error,
  onRetry,
  onDismissError,
}: ChatPanelProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const isEmpty = messages.length === 0 && !streaming && !error;

  // Keep the latest message in view as content streams in.
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, streaming, streamObject, error]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Nova</p>
            <p className="text-xs text-muted-foreground">{modelLabel}</p>
          </div>
        </div>
        {offline && (
          <Badge variant="warning" className="text-[10px]">
            Offline preview
          </Badge>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-4 scrollbar-thin">
        {isEmpty ? (
          <div className="mx-auto flex h-full max-w-md flex-col justify-center gap-6 py-8">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold">Describe your website</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell Nova what to build. It will generate the code and preview it live.
              </p>
            </div>
            <SuggestedPrompts prompts={SUGGESTED_PROMPTS} onPick={(p) => onSubmit(p)} heading="Try one of these" />
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {streaming && <GeneratingMessage prompt={streamPrompt} object={streamObject} />}
            {error && !streaming && (
              <div className="space-y-3">
                {error.prompt && (
                  <div className="flex flex-row-reverse gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <User className="h-4 w-4" />
                    </div>
                    <div className="max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{error.prompt}</p>
                    </div>
                  </div>
                )}
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 max-w-[85%] space-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3">
                    <p className="text-sm font-medium text-destructive">Generation failed</p>
                    <p className="text-sm text-muted-foreground">{error.message}</p>
                    <div className="flex gap-2 pt-1">
                      {onRetry && (
                        <Button size="sm" variant="outline" onClick={onRetry}>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Retry
                        </Button>
                      )}
                      {onDismissError && (
                        <Button size="sm" variant="ghost" onClick={onDismissError}>
                          <X className="h-3.5 w-3.5" />
                          Dismiss
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Composer */}
      <div className="space-y-3 border-t p-4">
        {!isEmpty && !streaming && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_EDITS.map((edit) => (
              <button
                key={edit}
                type="button"
                onClick={() => onSubmit(edit)}
                className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {edit}
              </button>
            ))}
          </div>
        )}
        <Composer
          value={input}
          onChange={onInputChange}
          onSubmit={() => onSubmit()}
          onStop={onStop}
          isGenerating={isGenerating}
          placeholder={messages.length === 0 ? "Describe the website you want…" : "Describe a change…"}
        />
      </div>
    </div>
  );
}
