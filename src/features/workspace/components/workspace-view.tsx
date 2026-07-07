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
  const [genError, setGenError] = React.useState<{ prompt: string; message: string } | null>(null);

  const { object, isLoading, stop, generate } = useGeneration({
    projectId,
    onFinish: (result) => {
      setFinalObject(result ?? null);
      // Reload persisted messages + files, then clear the overlay once they land.
      router.refresh();
      window.setTimeout(() => {
        setPendingPrompt("");
        setFinalObject(null);
      }, 1500);
    },
    onError: (err) => {
      // Keep the failed prompt visible with a clear reason instead of vanishing.
      setGenError({ prompt: pendingPrompt, message: humanizeGenerationError(err.message) });
      setPendingPrompt("");
      setFinalObject(null);
    },
  });

  const submit = React.useCallback(
    (prompt?: string) => {
      const text = (prompt ?? input).trim();
      if (!text || isLoading) return;
      setGenError(null);
      setPendingPrompt(text);
      setFinalObject(null);
      setInput("");
      generate(text);
    },
    [input, isLoading, generate],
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
    setPendingPrompt("");
    setFinalObject(null);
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
              isGenerating={isLoading}
              streaming={streaming}
              streamPrompt={pendingPrompt}
              streamObject={streamObject}
              error={genError}
              onRetry={retry}
              onDismissError={() => setGenError(null)}
            />
          </div>
          <div className="min-h-0">
            <BuilderPanel isGenerating={isLoading} onFixError={handleFixError} />
          </div>
        </div>
      </div>
    </WorkspaceFilesProvider>
  );
}
