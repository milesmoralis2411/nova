"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/features/auth/queries";
import { ROUTES } from "@/lib/constants";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your name.").max(80),
});

export type SettingsActionResult = { ok: true } | { ok: false; error: string };

/** Updates the user's display name in both `profiles` and auth metadata. */
export async function updateProfile(input: {
  fullName: string;
}): Promise<SettingsActionResult> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };
  }

  const user = await requireUser();
  const supabase = await createClient();

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, updated_at: new Date().toISOString() })
    .eq("id", user.id);
  if (profileError) return { ok: false, error: profileError.message };

  await supabase.auth.updateUser({ data: { full_name: parsed.data.fullName } });

  revalidatePath(ROUTES.settings);
  revalidatePath(ROUTES.profile);
  revalidatePath("/", "layout");
  return { ok: true };
}
