"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { GitCompare, History, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRelativeTime } from "@/lib/utils";
import type { Json } from "@/types/database";
import type { ProjectVersion, SnapshotFile } from "../types";
import { deleteVersion, restoreVersion } from "../version-actions";
import { VersionDiffDialog } from "./version-diff-dialog";

function parseSnapshot(snapshot: Json): SnapshotFile[] {
  if (!Array.isArray(snapshot)) return [];
  return snapshot.flatMap((e) =>
    e && typeof e === "object" && "path" in e && "content" in e
      ? [
          {
            path: String((e as Record<string, unknown>).path),
            content: String((e as Record<string, unknown>).content),
          },
        ]
      : [],
  );
}

interface VersionHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  versions: ProjectVersion[];
  currentFiles: { path: string; content: string }[];
}

export function VersionHistory({
  open,
  onOpenChange,
  projectId,
  versions,
  currentFiles,
}: VersionHistoryProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [compare, setCompare] = React.useState<ProjectVersion | null>(null);

  async function onRestore(version: ProjectVersion) {
    setPendingId(version.id);
    const result = await restoreVersion(projectId, version.id);
    setPendingId(null);
    if (!result.ok) return toast.error(result.error);
    toast.success(`Restored version ${version.version}`);
    onOpenChange(false);
    router.refresh();
  }

  async function onDelete(version: ProjectVersion) {
    setPendingId(version.id);
    const result = await deleteVersion(projectId, version.id);
    setPendingId(null);
    if (!result.ok) return toast.error(result.error);
    toast.success(`Deleted version ${version.version}`);
    router.refresh();
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[80vh] max-w-lg flex-col p-0">
          <DialogHeader className="border-b p-4 text-left">
            <DialogTitle className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Version history
            </DialogTitle>
            <DialogDescription>
              Every AI generation and restore is a version. Compare or roll back anytime.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto p-3 scrollbar-thin">
            {versions.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No versions yet. Generate something to create the first one.
              </p>
            ) : (
              <ol className="space-y-2">
                {versions.map((version, i) => {
                  const fileCount = Array.isArray(version.snapshot) ? version.snapshot.length : 0;
                  const busy = pendingId === version.id;
                  return (
                    <li
                      key={version.id}
                      className="rounded-lg border bg-card p-3 transition-colors hover:border-primary/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Badge variant={i === 0 ? "success" : "secondary"}>
                              v{version.version}
                            </Badge>
                            {i === 0 && <span className="text-xs text-muted-foreground">Current</span>}
                          </div>
                          <p className="mt-1.5 truncate text-sm font-medium">
                            {version.label ?? `Version ${version.version}`}
                          </p>
                          {version.summary && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              {version.summary}
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {fileCount} files · {formatRelativeTime(version.created_at)}
                          </p>
                        </div>
                        {busy && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />}
                      </div>

                      <div className="mt-2 flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCompare(version)}
                          disabled={busy}
                        >
                          <GitCompare className="h-3.5 w-3.5" />
                          Compare
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRestore(version)}
                          disabled={busy || i === 0}
                          title={i === 0 ? "Already the current version" : "Restore this version"}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-auto text-destructive hover:text-destructive"
                          onClick={() => onDelete(version)}
                          disabled={busy}
                          aria-label={`Delete version ${version.version}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {compare && (
        <VersionDiffDialog
          open={compare !== null}
          onOpenChange={(o) => !o && setCompare(null)}
          versionLabel={`v${compare.version}`}
          snapshot={parseSnapshot(compare.snapshot)}
          current={currentFiles}
        />
      )}
    </>
  );
}
