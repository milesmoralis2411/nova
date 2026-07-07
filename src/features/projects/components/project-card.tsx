"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  Copy,
  ExternalLink,
  MoreVertical,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { workspacePath } from "@/lib/constants";
import { cn, formatRelativeTime } from "@/lib/utils";
import { duplicateProject, toggleArchive, toggleFavorite } from "../actions";
import type { Project } from "../types";
import { DeleteProjectDialog } from "./delete-project-dialog";
import { ProjectStatusBadge } from "./project-status-badge";
import { RenameProjectDialog } from "./rename-project-dialog";

const GRADIENTS = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-cyan-400",
  "from-rose-500 to-orange-400",
  "from-emerald-500 to-teal-500",
  "from-fuchsia-500 to-purple-500",
  "from-amber-500 to-red-500",
];

function gradientFor(id: string) {
  const sum = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return GRADIENTS[sum % GRADIENTS.length];
}

export function ProjectCard({ project }: { project: Project }) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string }>, successMsg: string) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error ?? "Something went wrong.");
        return;
      }
      toast.success(successMsg);
      router.refresh();
    });
  }

  return (
    <>
      <Card className="group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <div
          className={cn(
            "relative flex h-32 items-center justify-center bg-gradient-to-br",
            gradientFor(project.id),
          )}
        >
          <Link
            href={workspacePath(project.id)}
            aria-label={`Open ${project.name}`}
            className="absolute inset-0 z-0"
          />
          <span className="pointer-events-none text-2xl font-semibold text-white/90">
            {project.name.charAt(0).toUpperCase()}
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(
                () => toggleFavorite(project.id, !project.is_favorite),
                project.is_favorite ? "Removed from favorites" : "Added to favorites",
              )
            }
            aria-label={project.is_favorite ? "Unfavorite" : "Favorite"}
            className="absolute right-2 top-2 z-10 rounded-full bg-black/20 p-1.5 text-white backdrop-blur transition-colors hover:bg-black/40"
          >
            <Star className={cn("h-4 w-4", project.is_favorite && "fill-yellow-400 text-yellow-400")} />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={workspacePath(project.id)} className="hover:underline">
                <h3 className="truncate font-semibold">{project.name}</h3>
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {project.description || "No description"}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={workspacePath(project.id)}>
                    <ExternalLink className="h-4 w-4" />
                    Open in builder
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
                  <Pencil className="h-4 w-4" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => run(() => duplicateProject(project.id), "Project duplicated")}
                >
                  <Copy className="h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    run(
                      () => toggleArchive(project.id, !project.is_archived),
                      project.is_archived ? "Project restored" : "Project archived",
                    )
                  }
                >
                  {project.is_archived ? (
                    <>
                      <ArchiveRestore className="h-4 w-4" />
                      Restore
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4" />
                      Archive
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <ProjectStatusBadge status={project.status} />
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(project.updated_at)}
            </span>
          </div>
        </div>
      </Card>

      <RenameProjectDialog
        projectId={project.id}
        currentName={project.name}
        open={renameOpen}
        onOpenChange={setRenameOpen}
      />
      <DeleteProjectDialog
        projectId={project.id}
        projectName={project.name}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
