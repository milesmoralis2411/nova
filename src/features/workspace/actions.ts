"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import { languageFromPath } from "@/lib/ai/schema";
import {
  createFileSchema,
  deleteFileSchema,
  renameFileSchema,
  updateFileSchema,
} from "./schemas";

export type FileActionResult = { ok: true } | { ok: false; error: string };

/** Verifies the current user owns the project. */
async function assertOwnership(projectId: string): Promise<string | null> {
  const user = await requireUser();
  const project = await getProject(projectId);
  return project ? user.id : null;
}

async function touchProject(projectId: string, ownerId: string) {
  const supabase = await createClient();
  await supabase
    .from("projects")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("owner_id", ownerId);
}

/** Saves edited content for an existing file (creating it if missing). */
export async function updateFileContent(input: unknown): Promise<FileActionResult> {
  const parsed = updateFileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid file." };

  const ownerId = await assertOwnership(parsed.data.projectId);
  if (!ownerId) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { error } = await supabase.from("project_files").upsert(
    {
      project_id: parsed.data.projectId,
      owner_id: ownerId,
      path: parsed.data.path,
      content: parsed.data.content,
      language: languageFromPath(parsed.data.path),
    },
    { onConflict: "project_id,path" },
  );
  if (error) return { ok: false, error: error.message };

  await touchProject(parsed.data.projectId, ownerId);
  return { ok: true };
}

/** Creates a new, empty (or seeded) file. Fails if the path already exists. */
export async function createFile(input: unknown): Promise<FileActionResult> {
  const parsed = createFileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid path." };

  const ownerId = await assertOwnership(parsed.data.projectId);
  if (!ownerId) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { error } = await supabase.from("project_files").insert({
    project_id: parsed.data.projectId,
    owner_id: ownerId,
    path: parsed.data.path,
    content: parsed.data.content ?? "",
    language: languageFromPath(parsed.data.path),
  });
  if (error) {
    const message = error.code === "23505" ? "A file with that path already exists." : error.message;
    return { ok: false, error: message };
  }

  await touchProject(parsed.data.projectId, ownerId);
  return { ok: true };
}

/** Renames (moves) a file to a new path. */
export async function renameFile(input: unknown): Promise<FileActionResult> {
  const parsed = renameFileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid path." };
  if (parsed.data.path === parsed.data.newPath) return { ok: true };

  const ownerId = await assertOwnership(parsed.data.projectId);
  if (!ownerId) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_files")
    .update({ path: parsed.data.newPath, language: languageFromPath(parsed.data.newPath) })
    .eq("project_id", parsed.data.projectId)
    .eq("owner_id", ownerId)
    .eq("path", parsed.data.path);
  if (error) {
    const message = error.code === "23505" ? "A file with that path already exists." : error.message;
    return { ok: false, error: message };
  }

  await touchProject(parsed.data.projectId, ownerId);
  return { ok: true };
}

/** Deletes a file. */
export async function deleteFile(input: unknown): Promise<FileActionResult> {
  const parsed = deleteFileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid path." };

  const ownerId = await assertOwnership(parsed.data.projectId);
  if (!ownerId) return { ok: false, error: "Project not found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_files")
    .delete()
    .eq("project_id", parsed.data.projectId)
    .eq("owner_id", ownerId)
    .eq("path", parsed.data.path);
  if (error) return { ok: false, error: error.message };

  await touchProject(parsed.data.projectId, ownerId);
  return { ok: true };
}
