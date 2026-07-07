"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { SnapshotFile } from "../types";

const DiffEditor = dynamic(() => import("@monaco-editor/react").then((m) => m.DiffEditor), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  ),
});

function monacoLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "ts" || ext === "tsx") return "typescript";
  if (ext === "js" || ext === "jsx") return "javascript";
  if (["css", "html", "json", "markdown"].includes(ext)) return ext === "markdown" ? "markdown" : ext;
  return "plaintext";
}

interface VersionDiffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionLabel: string;
  snapshot: SnapshotFile[];
  current: { path: string; content: string }[];
}

export function VersionDiffDialog({
  open,
  onOpenChange,
  versionLabel,
  snapshot,
  current,
}: VersionDiffDialogProps) {
  const { resolvedTheme } = useTheme();

  const paths = React.useMemo(() => {
    const set = new Set<string>();
    snapshot.forEach((f) => set.add(f.path));
    current.forEach((f) => set.add(f.path));
    return Array.from(set).sort();
  }, [snapshot, current]);

  const [selected, setSelected] = React.useState<string | null>(null);
  const activePath = selected && paths.includes(selected) ? selected : (paths[0] ?? null);

  const original = snapshot.find((f) => f.path === activePath)?.content ?? "";
  const modified = current.find((f) => f.path === activePath)?.content ?? "";

  function changeKind(path: string): "added" | "removed" | "same" | "changed" {
    const inSnap = snapshot.find((f) => f.path === path);
    const inCur = current.find((f) => f.path === path);
    if (!inSnap && inCur) return "added";
    if (inSnap && !inCur) return "removed";
    return inSnap?.content !== inCur?.content ? "changed" : "same";
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[80vh] max-w-5xl flex-col p-0">
        <DialogHeader className="border-b p-4 text-left">
          <DialogTitle>Compare {versionLabel} with current</DialogTitle>
          <DialogDescription>Left: selected version · Right: current files</DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 grid-cols-[200px_1fr]">
          <div className="overflow-y-auto border-r p-2 scrollbar-thin">
            {paths.map((path) => {
              const kind = changeKind(path);
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => setSelected(path)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left font-mono text-xs transition-colors hover:bg-accent",
                    activePath === path && "bg-accent",
                  )}
                >
                  <span className="truncate">{path.split("/").pop()}</span>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full",
                      kind === "added" && "bg-emerald-500",
                      kind === "removed" && "bg-destructive",
                      kind === "changed" && "bg-amber-500",
                      kind === "same" && "bg-transparent",
                    )}
                  />
                </button>
              );
            })}
          </div>
          <div className="min-h-0">
            {activePath ? (
              <DiffEditor
                key={activePath}
                original={original}
                modified={modified}
                language={monacoLanguage(activePath)}
                theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
                options={{
                  readOnly: true,
                  renderSideBySide: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No files to compare
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
