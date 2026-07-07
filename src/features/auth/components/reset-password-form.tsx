"use client";

import { useActionState } from "react";

import { Label } from "@/components/ui/label";
import { resetPasswordAction, type ActionState } from "../actions";
import { FormAlert } from "./form-alert";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(resetPasswordAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert error={state?.error} success={state?.success} />

      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          required
        />
      </div>

      <SubmitButton className="w-full" variant="gradient" pendingText="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
