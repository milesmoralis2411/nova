"use client";

import * as React from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isGenerating: boolean;
  placeholder?: string;
}

export function Composer({
  value,
  onChange,
  onSubmit,
  onStop,
  isGenerating,
  placeholder = "Describe a change…",
}: ComposerProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-grow the textarea up to a max height.
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && value.trim()) onSubmit();
    }
  }

  const canSend = value.trim().length > 0 && !isGenerating;

  return (
    <div className="relative rounded-2xl border bg-card shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/20">
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="max-h-[200px] w-full resize-none bg-transparent px-4 py-3 pr-14 text-sm outline-none scrollbar-thin placeholder:text-muted-foreground"
      />
      <div className="absolute bottom-2 right-2">
        {isGenerating ? (
          <Button size="icon" variant="secondary" onClick={onStop} aria-label="Stop generating">
            <Square className="h-3.5 w-3.5 fill-current" />
          </Button>
        ) : (
          <Button
            size="icon"
            variant="gradient"
            onClick={onSubmit}
            disabled={!canSend}
            aria-label="Send"
            className={cn(!canSend && "opacity-50")}
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
