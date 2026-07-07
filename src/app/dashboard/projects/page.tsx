import type { Metadata } from "next";
import { FolderPlus } from "lucide-react";

import { PageHeader } from "@/features/dashboard/components/page-header";
import { EmptyState } from "@/features/dashboard/components/empty-state";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { ProjectsToolbar } from "@/features/projects/components/projects-toolbar";
import { listProjects } from "@/features/projects/queries";
import type { SortOption } from "@/features/projects/schemas";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; filter?: string }>;
}) {
  const { q, sort, filter } = await searchParams;

  const projects = await listProjects({
    search: q,
    sort: (sort as SortOption) ?? "recent",
    favorites: filter === "favorites",
    archived: filter === "archived",
  });

  const isFiltered = Boolean(q) || filter === "favorites" || filter === "archived";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, organize and manage everything you've built."
        actions={<CreateProjectDialog />}
      />

      <ProjectsToolbar />

      {projects.length > 0 ? (
        <ProjectGrid projects={projects} />
      ) : isFiltered ? (
        <EmptyState
          icon={FolderPlus}
          title="No matching projects"
          description="Try adjusting your search or filters to find what you're looking for."
        />
      ) : (
        <EmptyState
          icon={FolderPlus}
          title="No projects yet"
          description="Create your first project and describe what you want to build."
          action={<CreateProjectDialog />}
        />
      )}
    </div>
  );
}
