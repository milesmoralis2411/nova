"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import { logActivity } from "@/features/activity/service";
import { bumpUsage } from "@/features/usage/service";
import { ROUTES } from "@/lib/constants";
import {
  createProjectSchema,
  projectIdSchema,
  renameProjectSchema,
  type CreateProjectInput,
} from "./schemas";
import type { Project } from "./types";

export type ProjectActionResult =
  | { ok: true; project?: Project }
  | { ok: false; error: string };

/** Turns a name into a url-safe slug with a short random suffix for uniqueness. */
function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "project"}-${suffix}`;
}

export async function createProject(input: CreateProjectInput): Promise<ProjectActionResult> {
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid project." };
  }

  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      template_id: parsed.data.templateId ?? null,
      slug: slugify(parsed.data.name),
      status: "draft",
    })
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  await Promise.all([
    logActivity({
      ownerId: user.id,
      type: "project.created",
      message: `Created project “${data.name}”`,
      projectId: data.id,
    }),
    bumpUsage(user.id, "projects_created"),
  ]);

  revalidatePath(ROUTES.projects);
  revalidatePath(ROUTES.dashboard);
  return { ok: true, project: data };
}

export async function renameProject(input: {
  id: string;
  name: string;
}): Promise<ProjectActionResult> {
  const parsed = renameProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid name." };
  }

  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ name: parsed.data.name, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  await logActivity({
    ownerId: user.id,
    type: "project.renamed",
    message: `Renamed a project to “${data.name}”`,
    projectId: data.id,
  });

  revalidatePath(ROUTES.projects);
  return { ok: true, project: data };
}

export async function deleteProject(id: string): Promise<ProjectActionResult> {
  const parsed = projectIdSchema.safeParse({ id });
  if (!parsed.success) return { ok: false, error: "Invalid project id." };

  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) return { ok: false, error: error.message };

  await logActivity({
    ownerId: user.id,
    type: "project.deleted",
    message: "Deleted a project",
  });

  revalidatePath(ROUTES.projects);
  revalidatePath(ROUTES.dashboard);
  return { ok: true };
}

export async function duplicateProject(id: string): Promise<ProjectActionResult> {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: original, error: fetchError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (fetchError || !original) {
    return { ok: false, error: fetchError?.message ?? "Project not found." };
  }

  const name = `${original.name} (copy)`;
  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name,
      description: original.description,
      template_id: original.template_id,
      slug: slugify(name),
      status: original.status,
      visibility: original.visibility,
    })
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  await logActivity({
    ownerId: user.id,
    type: "project.duplicated",
    message: `Duplicated “${original.name}”`,
    projectId: data.id,
  });

  revalidatePath(ROUTES.projects);
  return { ok: true, project: data };
}

export async function toggleFavorite(
  id: string,
  value: boolean,
): Promise<ProjectActionResult> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ is_favorite: value })
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  await logActivity({
    ownerId: user.id,
    type: "project.favorited",
    message: value ? `Favorited “${data.name}”` : `Unfavorited “${data.name}”`,
    projectId: data.id,
  });

  revalidatePath(ROUTES.projects);
  return { ok: true, project: data };
}

export async function toggleArchive(id: string, value: boolean): Promise<ProjectActionResult> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ is_archived: value, is_favorite: value ? false : undefined })
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  await logActivity({
    ownerId: user.id,
    type: "project.archived",
    message: value ? `Archived “${data.name}”` : `Restored “${data.name}”`,
    projectId: data.id,
  });

  revalidatePath(ROUTES.projects);
  revalidatePath(ROUTES.dashboard);
  return { ok: true, project: data };
}
