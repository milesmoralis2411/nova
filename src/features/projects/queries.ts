import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import type { Project, ProjectListFilters } from "./types";

/** Lists the current user's projects with search/sort/filter applied. */
export async function listProjects(filters: ProjectListFilters = {}): Promise<Project[]> {
  const user = await requireUser();
  const supabase = await createClient();

  let query = supabase
    .from("projects")
    .select("*")
    .eq("owner_id", user.id)
    .eq("is_archived", filters.archived ?? false);

  if (filters.favorites) query = query.eq("is_favorite", true);
  if (filters.search) query = query.ilike("name", `%${filters.search}%`);

  switch (filters.sort) {
    case "name":
      query = query.order("name", { ascending: true });
      break;
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    default:
      query = query.order("updated_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    console.error("listProjects failed:", error.message);
    return [];
  }
  return data ?? [];
}

/** Fetches a single project owned by the current user. */
export async function getProject(id: string): Promise<Project | null> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("owner_id", user.id)
    .eq("id", id)
    .maybeSingle();
  return data ?? null;
}

export interface ProjectStats {
  total: number;
  favorites: number;
  archived: number;
  ready: number;
}

/** Aggregate counts for the dashboard overview. */
export async function getProjectStats(): Promise<ProjectStats> {
  const user = await requireUser();
  const supabase = await createClient();

  const [total, favorites, archived, ready] = await Promise.all([
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("is_archived", false),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("is_favorite", true)
      .eq("is_archived", false),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("is_archived", true),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("status", "ready")
      .eq("is_archived", false),
  ]);

  return {
    total: total.count ?? 0,
    favorites: favorites.count ?? 0,
    archived: archived.count ?? 0,
    ready: ready.count ?? 0,
  };
}
