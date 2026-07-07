import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Settings } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/features/auth/queries";
import { getProjectStats } from "@/features/projects/queries";
import { PageHeader } from "@/features/dashboard/components/page-header";
import { PLAN } from "@/features/usage/constants";
import { ROUTES } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [user, stats] = await Promise.all([requireUser(), getProjectStats()]);
  const name = user.fullName ?? user.email;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your public information and account summary."
        actions={
          <Button asChild variant="outline">
            <Link href={ROUTES.settings}>
              <Settings className="h-4 w-4" />
              Edit
            </Link>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-br from-primary/30 to-indigo-500/30" />
        <CardContent className="-mt-10 space-y-4">
          <Avatar className="h-20 w-20 border-4 border-card">
            {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={name} /> : null}
            <AvatarFallback className="text-xl">{getInitials(name)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold">{user.fullName ?? "Anonymous builder"}</h2>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              {user.email}
            </p>
          </div>
          <Badge>{PLAN.name} plan</Badge>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Ready</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.ready}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Favorites</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.favorites}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
