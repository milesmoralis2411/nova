"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { useGeneration } from "@/features/chat/hooks/use-generation";
import { ChatPanel } from "@/features/chat/components/chat-panel";
import { humanizeGenerationError } from "@/features/chat/errors";
import type { GenerationResult } from "@/lib/ai/schema";
import type { Project } from "@/features/projects/types";
import type { Message, ProjectFile, ProjectVersion } from "../types";
import { WorkspaceFilesProvider } from "../hooks/use-workspace-files";
import { BuilderPanel } from "./builder-panel";
import { WorkspaceTopbar } from "./workspace-topbar";

interface WorkspaceViewProps {
  project: Project;
  files: ProjectFile[];
  messages: Message[];
  versions: ProjectVersion[];
  modelLabel: string;
  offline: boolean;
  /** Optional prompt to auto-run once on mount (e.g. from project creation). */
  autoPrompt?: string;
}

export function WorkspaceView({
  project,
  files,
  messages,
  versions,
  modelLabel,
  offline,
  autoPrompt,
}: WorkspaceViewProps) {
  const projectId = project.id;
  const router = useRouter();
  const pathname = usePathname();
  const [input, setInput] = React.useState("");
  const [pendingPrompt, setPendingPrompt] = React.useState("");
  const [finalObject, setFinalObject] = React.useState<GenerationResult | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [genError, setGenError] = React.useState<{ prompt: string; message: string } | null>(null);

  // The prompt for the in-flight turn and the message count before it started.
  // Refs so the stable `onFinish` closure always reads current values, and so
  // the "did the persisted turn land yet?" effect has a baseline to compare to.
  const promptRef = React.useRef("");
  const baselineCountRef = React.useRef(messages.length);

  const finishTurn = React.useCallback(() => {
    setPendingPrompt("");
    setFinalObject(null);
    setSaving(false);
  }, []);

  const { object, isLoading, stop, generate } = useGeneration({
    projectId,
    onFinish: async (result) => {
      // A missing object means the model returned nothing that satisfied the
      // schema — surface it as an error rather than silently saving nothing.
      if (!result) {
        setGenError({
          prompt: promptRef.current,
          message: humanizeGenerationError("The model returned an incomplete response."),
        });
        finishTurn();
        return;
      }
      setFinalObject(result);
      setSaving(true);
      try {
        // Persist through an awaited request. Only complete generations reach
        // here, so aborted/partial apps are never saved.
        const res = await fetch(`/api/projects/${projectId}/commit`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ prompt: promptRef.current, result }),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to save generation");
        }
        // Pull the freshly persisted messages + files. The overlay stays up
        // until they actually land (see the effect below), so the chat never
        // flashes empty between "streaming done" and "saved turn visible".
        router.refresh();
      } catch (err) {
        setGenError({
          prompt: promptRef.current,
          message: humanizeGenerationError(err instanceof Error ? err.message : String(err)),
        });
        finishTurn();
      }
    },
    onError: (err) => {
      // Keep the failed prompt visible with a clear reason instead of vanishing.
      setGenError({ prompt: promptRef.current, message: humanizeGenerationError(err.message) });
      finishTurn();
    },
  });

  // Once the refreshed server data includes the new turn, drop the overlay.
  // A safety timeout guarantees the overlay never gets stuck if a refresh is
  // somehow missed.
  React.useEffect(() => {
    if (!saving) return;
    if (messages.length > baselineCountRef.current) {
      finishTurn();
      return;
    }
    const t = window.setTimeout(finishTurn, 8000);
    return () => window.clearTimeout(t);
  }, [saving, messages.length, finishTurn]);

  const submit = React.useCallback(
    (prompt?: string) => {
      const text = (prompt ?? input).trim();
      if (!text || isLoading || pendingPrompt) return;
      setGenError(null);
      promptRef.current = text;
      baselineCountRef.current = messages.length;
      setPendingPrompt(text);
      setFinalObject(null);
      setSaving(false);
      setInput("");
      generate(text);
    },
    [input, isLoading, pendingPrompt, messages.length, generate],
  );

  const retry = React.useCallback(() => {
    const prompt = genError?.prompt;
    setGenError(null);
    if (prompt) submit(prompt);
  }, [genError, submit]);

  // Auto-run the creation prompt exactly once, then strip it from the URL.
  const autoRan = React.useRef(false);
  React.useEffect(() => {
    if (autoRan.current) return;
    if (autoPrompt && messages.length === 0) {
      autoRan.current = true;
      submit(autoPrompt);
      router.replace(pathname);
    }
  }, [autoPrompt, messages.length, submit, router, pathname]);

  function handleStop() {
    stop();
    finishTurn();
    toast.info("Generation stopped.");
  }

  const handleFixError = React.useCallback(
    (message: string) => {
      submit(
        `The live preview is throwing this runtime error. Find the cause and fix it, editing only the files that need changes:\n\n${message}`,
      );
    },
    [submit],
  );

  const streaming = pendingPrompt.length > 0;
  const busy = isLoading || saving;
  const streamObject = (isLoading ? object : finalObject) as Partial<GenerationResult> | undefined;

  // Signature changes whenever the server tree changes (after a generation),
  // telling the files provider to re-sync its editable state.
  const serverSignature = React.useMemo(
    () => files.map((f) => `${f.path}:${f.updated_at}`).join("|"),
    [files],
  );

  return (
    <WorkspaceFilesProvider
      projectId={projectId}
      serverFiles={files}
      serverSignature={serverSignature}
    >
      <div className="flex h-svh flex-col overflow-hidden">
        <WorkspaceTopbar project={project} offline={offline} versions={versions} />
        <div className="grid min-h-0 flex-1 grid-rows-2 lg:grid-cols-[minmax(380px,440px)_1fr] lg:grid-rows-1">
          <div className="min-h-0 border-b lg:border-b-0 lg:border-r">
            <ChatPanel
              messages={messages}
              modelLabel={modelLabel}
              offline={offline}
              input={input}
              onInputChange={setInput}
              onSubmit={submit}
              onStop={handleStop}
              isGenerating={busy}
              streaming={streaming}
              streamPrompt={pendingPrompt}
              streamObject={streamObject}
              error={genError}
              onRetry={retry}
              onDismissError={() => setGenError(null)}
            />
          </div>
          <div className="min-h-0">
            <BuilderPanel isGenerating={busy} onFixError={handleFixError} />
          </div>
        </div>
      </div>
    </WorkspaceFilesProvider>
  );
}
