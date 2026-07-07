"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import { logActivity } from "@/features/activity/service";
import { languageFromPath } from "@/lib/ai/schema";
import type { Json } from "@/types/database";
import type { SnapshotFile } from "./types";

export type VersionActionResult = { ok: true } | { ok: false; error: string };

function parseSnapshot(snapshot: Json): SnapshotFile[] {
  if (!Array.isArray(snapshot)) return [];
  return snapshot.flatMap((entry) => {
    if (entry && typeof entry === "object" && "path" in entry && "content" in entry) {
      const e = entry as Record<string, unknown>;
      if (typeof e.path === "string" && typeof e.content === "string") {
        return [
          {
            path: e.path,
            content: e.content,
            language: typeof e.language === "string" ? e.language : null,
          },
        ];
      }
    }
    return [];
  });
}

/**
 * Restores a project's files to a version's snapshot, then records the restore
 * as a new version so history stays linear and reversible.
 */
export async function restoreVersion(
  projectId: string,
  versionId: string,
): Promise<VersionActionResult> {
  const user = await requireUser();
  const project = await getProject(projectId);
  if (!project) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { data: version } = await supabase
    .from("project_versions")
    .select("version, snapshot, summary")
    .eq("id", versionId)
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!version) return { ok: false, error: "Version not found." };

  const files = parseSnapshot(version.snapshot);

  // Replace the current tree with the snapshot.
  await supabase.from("project_files").delete().eq("project_id", projectId).eq("owner_id", user.id);
  if (files.length > 0) {
    const { error } = await supabase.from("project_files").insert(
      files.map((f) => ({
        project_id: projectId,
        owner_id: user.id,
        path: f.path,
        content: f.content,
        language: f.language ?? languageFromPath(f.path),
      })),
    );
    if (error) return { ok: false, error: error.message };
  }

  // Record the restore as a new version.
  const { data: latest } = await supabase
    .from("project_versions")
    .select("version")
    .eq("project_id", projectId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextVersion = (latest?.version ?? 0) + 1;

  const { data: created } = await supabase
    .from("project_versions")
    .insert({
      project_id: projectId,
      owner_id: user.id,
      version: nextVersion,
      label: `Restored v${version.version}`,
      summary: `Restored to version ${version.version}.`,
      snapshot: version.snapshot,
    })
    .select("id")
    .single();

  await supabase
    .from("messages")
    .insert({
      project_id: projectId,
      owner_id: user.id,
      role: "assistant",
      content: `Restored the project to **version ${version.version}**.`,
      status: "complete",
      version_id: created?.id ?? null,
    });

  await supabase
    .from("projects")
    .update({ status: "ready", updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("owner_id", user.id);

  await logActivity({
    ownerId: user.id,
    projectId,
    type: "version.restored",
    message: `Restored version ${version.version}`,
  });

  return { ok: true };
}

/** Permanently deletes a version snapshot. */
export async function deleteVersion(
  projectId: string,
  versionId: string,
): Promise<VersionActionResult> {
  const user = await requireUser();
  const project = await getProject(projectId);
  if (!project) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_versions")
    .delete()
    .eq("id", versionId)
    .eq("project_id", projectId)
    .eq("owner_id", user.id);
  if (error) return { ok: false, error: error.message };

  return { ok: true };
}
