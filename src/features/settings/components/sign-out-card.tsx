"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/features/auth/actions";

export function SignOutCard() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="destructive">
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </form>
  );
}
