import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { UsageCounter } from "@/features/projects/types";
import type { Database } from "@/types/database";

/** ISO date (YYYY-MM-DD) for the first day of the current UTC month. */
export function currentPeriodStart(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
}

/** Fetches (or lazily creates) the current-period usage counter for a user. */
export async function getOrCreateUsage(ownerId: string): Promise<UsageCounter | null> {
  const supabase = await createClient();
  const period = currentPeriodStart();

  const { data: existing } = await supabase
    .from("usage_counters")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("period_start", period)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("usage_counters")
    .insert({ owner_id: ownerId, period_start: period })
    .select("*")
    .single();

  if (error) {
    console.error("getOrCreateUsage failed:", error.message);
    return null;
  }
  return created;
}

/** Increments a usage counter column by `amount` for the current period. */
export async function bumpUsage(
  ownerId: string,
  field: "ai_messages" | "projects_created" | "tokens_used",
  amount = 1,
): Promise<void> {
  try {
    const current = await getOrCreateUsage(ownerId);
    if (!current) return;
    const supabase = await createClient();
    // Build a typed payload (avoids a computed-key object, which the strict
    // Supabase update types reject as an excess string-indexed property).
    const patch: Database["public"]["Tables"]["usage_counters"]["Update"] = {
      updated_at: new Date().toISOString(),
    };
    patch[field] = current[field] + amount;
    await supabase.from("usage_counters").update(patch).eq("id", current.id);
  } catch (error) {
    console.error("bumpUsage failed:", error);
  }
}
