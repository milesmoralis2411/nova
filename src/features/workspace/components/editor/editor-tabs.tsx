"use client";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useWorkspaceFiles } from "../../hooks/use-workspace-files";

/** Returns the last path segment for a tab label. */
function basename(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? path;
}

export function EditorTabs() {
  const { files, openPaths, activePath, setActivePath, closeTab } = useWorkspaceFiles();

  if (openPaths.length === 0) return null;

  return (
    <div className="flex items-stretch overflow-x-auto border-b bg-muted/30 scrollbar-thin">
      {openPaths.map((path) => {
        const file = files.find((f) => f.path === path);
        const isActive = path === activePath;
        return (
          <div
            key={path}
            className={cn(
              "group flex shrink-0 items-center gap-2 border-r pl-3 pr-2 text-sm",
              isActive ? "bg-background" : "text-muted-foreground hover:bg-background/50",
            )}
          >
            <button
              type="button"
              onClick={() => setActivePath(path)}
              className="flex items-center gap-1.5 py-2"
            >
              <span className="font-mono text-xs">{basename(path)}</span>
              {file?.dirty && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-label="Unsaved" />}
            </button>
            <button
              type="button"
              onClick={() => closeTab(path)}
              aria-label={`Close ${basename(path)}`}
              className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
