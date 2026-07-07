import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ActivityType, Json } from "@/types/database";

/**
 * Appends an entry to the activity log. Best-effort: failures are logged but
 * never block the primary action.
 */
export async function logActivity(params: {
  ownerId: string;
  type: ActivityType;
  message: string;
  projectId?: string | null;
  metadata?: Json;
}): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.from("activity_log").insert({
      owner_id: params.ownerId,
      type: params.type,
      message: params.message,
      project_id: params.projectId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (error) {
    console.error("logActivity failed:", error);
  }
}
