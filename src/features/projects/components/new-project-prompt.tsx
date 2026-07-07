"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { workspacePath } from "@/lib/constants";
import { createProject } from "../actions";

const SAMPLES = [
  "A SaaS landing page for an AI resume builder",
  "A sleek portfolio for a product designer",
  "An analytics dashboard with a sidebar and charts",
];

/** Derives a short project name from the first words of a prompt. */
function nameFromPrompt(prompt: string): string {
  const cleaned = prompt
    .replace(/^(create|build|make|generate|design)\s+(a|an|the)?\s*/i, "")
    .replace(/[.!?].*$/, "")
    .trim();
  const words = cleaned.split(/\s+/).slice(0, 5).join(" ");
  const name = (words || prompt).slice(0, 60).trim();
  return name.charAt(0).toUpperCase() + name.slice(1) || "Untitled project";
}

export function NewProjectPrompt() {
  const router = useRouter();
  const [prompt, setPrompt] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function launch(text: string) {
    const value = text.trim();
    if (!value || pending) return;
    setPending(true);
    const result = await createProject({
      name: nameFromPrompt(value),
      description: value.slice(0, 200),
    });
    if (!result.ok || !result.project) {
      toast.error(result.ok ? "Could not create project." : result.error);
      setPending(false);
      return;
    }
    router.push(`${workspacePath(result.project.id)}?prompt=${encodeURIComponent(value)}`);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void launch(prompt);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl border bg-card shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/20">
        <div className="pointer-events-none absolute left-4 top-4 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          disabled={pending}
          placeholder="Describe the website you want to build…"
          className="w-full resize-none bg-transparent py-4 pl-12 pr-32 text-sm outline-none scrollbar-thin placeholder:text-muted-foreground"
        />
        <div className="absolute bottom-3 right-3">
          <Button variant="gradient" onClick={() => void launch(prompt)} disabled={pending || !prompt.trim()}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {pending ? "Creating…" : "Generate"}
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={pending}
            onClick={() => void launch(sample)}
            className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
