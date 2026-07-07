"use client";

import { Check, FileCode2, Loader2, Sparkles, User } from "lucide-react";

import { cn } from "@/lib/utils";
import type { GenerationResult } from "@/lib/ai/schema";
import { Markdown } from "./markdown";

type PartialGeneration = Partial<{
  summary: string;
  files: Array<Partial<GenerationResult["files"][number]> | undefined>;
}>;

/** The optimistic user bubble + live assistant bubble shown while streaming. */
export function GeneratingMessage({
  prompt,
  object,
}: {
  prompt: string;
  object: PartialGeneration | undefined;
}) {
  const files = (object?.files ?? []).filter(Boolean) as Array<
    Partial<GenerationResult["files"][number]>
  >;

  return (
    <>
      {/* Optimistic user message */}
      <div className="group flex flex-row-reverse gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <User className="h-4 w-4" />
        </div>
        <div className="max-w-[85%]">
          <div className="rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{prompt}</p>
          </div>
        </div>
      </div>

      {/* Live assistant message */}
      <div className="flex gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 max-w-[85%] space-y-2">
          <div className="rounded-2xl border bg-card px-4 py-2.5">
            {object?.summary ? (
              <Markdown content={object.summary} />
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking through your request…
              </p>
            )}
          </div>

          {files.length > 0 && (
            <div className="space-y-1 rounded-lg border bg-muted/30 p-2">
              {files.map((file, i) => {
                const complete = typeof file?.content === "string" && file.content.length > 0;
                return (
                  <div
                    key={`${file?.path ?? "file"}-${i}`}
                    className="flex items-center gap-2 px-1 py-0.5 text-xs"
                  >
                    {complete ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                    )}
                    <FileCode2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className={cn("font-mono", complete ? "text-foreground" : "text-muted-foreground")}>
                      {file?.path ?? "…"}
                    </span>
                    {file?.action && (
                      <span className="ml-auto rounded bg-background px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">
                        {file.action}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
