import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ProjectStatusBadge } from "@/features/projects/components/project-status-badge";
import { ROUTES } from "@/lib/constants";
import type { Project } from "@/features/projects/types";
import type { ProjectVersion } from "../types";
import { WorkspaceActions } from "./workspace-actions";

export function WorkspaceTopbar({
  project,
  offline,
  versions,
}: {
  project: Project;
  offline: boolean;
  versions: ProjectVersion[];
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Button asChild variant="ghost" size="icon" aria-label="Back to projects">
          <Link href={ROUTES.projects}>
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <span className="hidden sm:block">
          <Logo showWordmark={false} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{project.name}</h1>
          {project.description && (
            <p className="truncate text-xs text-muted-foreground">{project.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {offline && (
          <Badge variant="warning" className="hidden text-[10px] lg:inline-flex">
            Offline mode
          </Badge>
        )}
        <ProjectStatusBadge status={project.status} />
        <WorkspaceActions
          projectId={project.id}
          projectName={project.name}
          versions={versions}
        />
        <ThemeToggle />
      </div>
    </header>
  );
}
