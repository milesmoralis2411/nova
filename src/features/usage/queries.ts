import { requireUser } from "@/features/auth/queries";
import { getOrCreateUsage } from "./service";
import type { UsageCounter } from "@/features/projects/types";

/** Current-period usage for the signed-in user. */
export async function getCurrentUsage(): Promise<UsageCounter | null> {
  const user = await requireUser();
  return getOrCreateUsage(user.id);
}
