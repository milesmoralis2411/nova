"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { ROUTES, SITE_URL } from "@/lib/constants";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "./schemas";

export type ActionState = {
  error?: string;
  success?: string;
} | null;

/** Email + password sign-in. */
export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid credentials." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };

  const redirectTo = (formData.get("redirectTo") as string) || ROUTES.dashboard;
  revalidatePath("/", "layout");
  redirect(redirectTo);
}

/** Email + password sign-up. */
export async function signupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid details." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${SITE_URL}${ROUTES.authCallback}`,
    },
  });
  if (error) return { error: error.message };

  // When email confirmations are enabled, no session is returned yet.
  if (data.user && !data.session) {
    return { success: "Check your inbox to confirm your email and finish signing up." };
  }

  revalidatePath("/", "layout");
  redirect(ROUTES.dashboard);
}

/** Send a password-reset email. */
export async function forgotPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid email." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}${ROUTES.authCallback}?next=${ROUTES.resetPassword}`,
  });
  if (error) return { error: error.message };

  return {
    success: "If an account exists for that email, a reset link is on its way.",
  };
}

/** Set a new password (used after clicking the reset link). */
export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect(ROUTES.dashboard);
}

/** Start Google OAuth and redirect the browser to the provider. */
export async function signInWithGoogleAction(redirectTo?: string) {
  const supabase = await createClient();
  const next = redirectTo ?? ROUTES.dashboard;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${SITE_URL}${ROUTES.authCallback}?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: error.message };
  if (data.url) redirect(data.url);
  return { error: "Could not start Google sign-in." };
}

/** Sign the user out and return to the login page. */
export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect(ROUTES.login);
}
