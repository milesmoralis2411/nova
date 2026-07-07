"use client";

import { FileEdit, Sparkles, User } from "lucide-react";

import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils";
import type { Message } from "@/features/workspace/types";
import { Markdown } from "./markdown";

/** Extracts the changed-file list a generation stored on the assistant message. */
function changedPaths(message: Message): string[] {
  const meta = message.metadata as { changedPaths?: unknown } | null;
  if (meta && Array.isArray(meta.changedPaths)) {
    return meta.changedPaths.filter((p): p is string => typeof p === "string");
  }
  return [];
}

export function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const files = isUser ? [] : changedPaths(message);

  return (
    <div className={cn("group flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-secondary text-secondary-foreground" : "bg-primary/10 text-primary",
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </div>

      <div className={cn("min-w-0 max-w-[85%] space-y-2", isUser && "flex flex-col items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5",
            isUser
              ? "bg-primary text-primary-foreground"
              : "border bg-card text-card-foreground",
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          ) : (
            <Markdown content={message.content} />
          )}
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {files.map((path) => (
              <span
                key={path}
                className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-0.5 font-mono text-xs text-muted-foreground"
              >
                <FileEdit className="h-3 w-3" />
                {path}
              </span>
            ))}
          </div>
        )}

        {!isUser && message.content && (
          <div className="opacity-0 transition-opacity group-hover:opacity-100">
            <CopyButton value={message.content} className="h-6 w-6 text-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  );
}
