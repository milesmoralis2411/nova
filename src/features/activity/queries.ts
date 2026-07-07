import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import type { ActivityEntry } from "@/features/projects/types";

/** Returns the most recent activity entries for the current user. */
export async function getRecentActivity(limit = 20): Promise<ActivityEntry[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activity_log")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getRecentActivity failed:", error.message);
    return [];
  }
  return data ?? [];
}
