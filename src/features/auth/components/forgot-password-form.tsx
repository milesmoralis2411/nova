"use client";

import { useActionState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordAction, type ActionState } from "../actions";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(forgotPasswordAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert error={state?.error} success={state?.success} />

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
        />
      </div>

      <SubmitButton className="w-full" variant="gradient" pendingText="Sending link…">
        Send reset link
      </SubmitButton>
    </form>
  );
}
