"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";

interface SuggestedPromptsProps {
  prompts: string[];
  onPick: (prompt: string) => void;
  heading?: string;
}

export function SuggestedPrompts({ prompts, onPick, heading }: SuggestedPromptsProps) {
  return (
    <div className="space-y-2">
      {heading && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          {heading}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onPick(prompt)}
            className="group flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent"
          >
            <span className="text-muted-foreground group-hover:text-foreground">{prompt}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ))}
      </div>
    </div>
  );
}
