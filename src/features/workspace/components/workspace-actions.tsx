"use client";

import * as React from "react";
import { ClipboardCopy, Download, FileArchive, History, Rocket, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadProjectZip, serializeSource } from "@/lib/export/zip";
import { useWorkspaceFiles } from "../hooks/use-workspace-files";
import type { ProjectVersion } from "../types";
import { VersionHistory } from "./version-history";

export function WorkspaceActions({
  projectId,
  projectName,
  versions,
}: {
  projectId: string;
  projectName: string;
  versions: ProjectVersion[];
}) {
  const { files } = useWorkspaceFiles();
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const hasFiles = files.length > 0;

  async function onDownloadZip() {
    if (!hasFiles) return toast.info("Generate something first.");
    await downloadProjectZip(projectName, files);
    toast.success("Project exported as ZIP");
  }

  async function onCopySource() {
    if (!hasFiles) return toast.info("Nothing to copy yet.");
    try {
      await navigator.clipboard.writeText(serializeSource(files));
      toast.success("Source copied to clipboard");
    } catch {
      toast.error("Clipboard unavailable in this context.");
    }
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
        <History className="h-4 w-4" />
        <span className="hidden sm:inline">History</span>
        {versions.length > 0 && (
          <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
            {versions.length}
          </Badge>
        )}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="gradient" size="sm">
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Export</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => void onDownloadZip()}>
            <FileArchive className="h-4 w-4" />
            Download ZIP
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void onCopySource()}>
            <ClipboardCopy className="h-4 w-4" />
            Copy source
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <a href="https://vercel.com/new" target="_blank" rel="noreferrer">
              <Rocket className="h-4 w-4" />
              Deploy to Vercel
              <Badge variant="secondary" className="ml-auto text-[10px]">
                Soon
              </Badge>
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void onDownloadZip()}>
            <Download className="h-4 w-4" />
            Export components
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <VersionHistory
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        projectId={projectId}
        versions={versions}
        currentFiles={files.map((f) => ({ path: f.path, content: f.content }))}
      />
    </>
  );
}
