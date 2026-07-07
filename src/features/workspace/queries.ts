import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import type { Project } from "@/features/projects/types";
import type { Message, ProjectFile, ProjectVersion } from "./types";

/** All files for a project, ordered by path. */
export async function getProjectFiles(projectId: string): Promise<ProjectFile[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("project_files")
    .select("*")
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .order("path", { ascending: true });
  return data ?? [];
}

/** Chat history for a project, oldest first. */
export async function getMessages(projectId: string): Promise<Message[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });
  return data ?? [];
}

/** Version history for a project, newest first. */
export async function getVersions(projectId: string): Promise<ProjectVersion[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("project_versions")
    .select("*")
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .order("version", { ascending: false });
  return data ?? [];
}

export interface Workspace {
  project: Project;
  files: ProjectFile[];
  messages: Message[];
}

/**
 * Loads everything the workspace page needs. Returns `null` when the project
 * does not exist or is not owned by the current user.
 */
export async function getWorkspace(projectId: string): Promise<Workspace | null> {
  const project = await getProject(projectId);
  if (!project) return null;
  const [files, messages] = await Promise.all([
    getProjectFiles(projectId),
    getMessages(projectId),
  ]);
  return { project, files, messages };
}
