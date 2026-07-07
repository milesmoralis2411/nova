"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Code2, Eye, Loader2, Save } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useWorkspaceFiles } from "../hooks/use-workspace-files";

const PanelFallback = () => (
  <div className="flex h-full items-center justify-center text-muted-foreground">
    <Loader2 className="h-5 w-5 animate-spin" />
  </div>
);

// Monaco and Sandpack are browser-only and heavy — load them on demand.
const PreviewPanel = dynamic(
  () => import("./preview/preview-panel").then((m) => m.PreviewPanel),
  { ssr: false, loading: PanelFallback },
);
const EditorPanel = dynamic(
  () => import("./editor/editor-panel").then((m) => m.EditorPanel),
  { ssr: false, loading: PanelFallback },
);

type Tab = "preview" | "code";

export function BuilderPanel({
  isGenerating,
  onFixError,
}: {
  isGenerating: boolean;
  onFixError?: (message: string) => void;
}) {
  const [tab, setTab] = React.useState<Tab>("preview");
  const { hasUnsaved, saveAll } = useWorkspaceFiles();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="inline-flex rounded-lg bg-muted p-0.5">
          {(
            [
              { id: "preview" as const, label: "Preview", icon: Eye },
              { id: "code" as const, label: "Code", icon: Code2 },
            ]
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium transition-colors",
                tab === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {isGenerating && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating…
            </span>
          )}
          {hasUnsaved && (
            <Button variant="outline" size="sm" onClick={() => void saveAll()}>
              <Save className="h-3.5 w-3.5" />
              Save all
              <Badge variant="warning" className="ml-1 h-4 px-1 text-[10px]">
                ●
              </Badge>
            </Button>
          )}
        </div>
      </div>

      {/* Keep both panels mounted so the preview and editor retain state across tabs. */}
      <div className="relative min-h-0 flex-1">
        <div className={cn("absolute inset-0", tab !== "preview" && "hidden")}>
          <PreviewPanel onFixError={onFixError} isGenerating={isGenerating} />
        </div>
        <div className={cn("absolute inset-0", tab !== "code" && "hidden")}>
          <EditorPanel />
        </div>
      </div>
    </div>
  );
}
