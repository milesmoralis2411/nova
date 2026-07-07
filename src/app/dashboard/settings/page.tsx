import type { Metadata } from "next";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/features/auth/queries";
import { PageHeader } from "@/features/dashboard/components/page-header";
import { AppearanceCard } from "@/features/settings/components/appearance-card";
import { ProfileForm } from "@/features/settings/components/profile-form";
import { SignOutCard } from "@/features/settings/components/sign-out-card";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your account and preferences." />

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm initialName={user.fullName ?? ""} email={user.email} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how Nova looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <AppearanceCard />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle>Danger zone</CardTitle>
          <CardDescription>Sign out of your account on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignOutCard />
        </CardContent>
      </Card>
    </div>
  );
}
