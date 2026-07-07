import type { Metadata } from "next";
import Link from "next/link";
import { Activity, FolderKanban, Sparkles, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/features/auth/queries";
import { getRecentActivity } from "@/features/activity/queries";
import { ActivityItem } from "@/features/activity/components/activity-item";
import { EmptyState } from "@/features/dashboard/components/empty-state";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import { NewProjectPrompt } from "@/features/projects/components/new-project-prompt";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { getProjectStats, listProjects } from "@/features/projects/queries";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardOverviewPage() {
  const [user, stats, recentProjects, activity] = await Promise.all([
    requireUser(),
    getProjectStats(),
    listProjects({ sort: "recent" }),
    getRecentActivity(6),
  ]);

  const firstName = (user.fullName ?? user.email).split(/[ @]/)[0];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl"
        />
        <div className="relative z-10 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {firstName} 👋</h1>
              <p className="mt-1 text-muted-foreground">
                Describe your next idea and watch it come to life.
              </p>
            </div>
            <div className="flex gap-2">
              <CreateProjectDialog />
              <Button asChild variant="outline">
                <Link href={ROUTES.templates}>
                  <Sparkles className="h-4 w-4" />
                  Templates
                </Link>
              </Button>
            </div>
          </div>
          <NewProjectPrompt />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Projects" value={stats.total} icon={FolderKanban} hint="Active projects" />
        <StatCard label="Ready" value={stats.ready} icon={Sparkles} hint="Generated & live" />
        <StatCard label="Favorites" value={stats.favorites} icon={Star} hint="Starred projects" />
        <StatCard label="Archived" value={stats.archived} icon={Activity} hint="Tucked away" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent projects */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent projects</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href={ROUTES.projects}>View all</Link>
            </Button>
          </div>
          {recentProjects.length > 0 ? (
            <ProjectGrid projects={recentProjects.slice(0, 4)} />
          ) : (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Your generated websites will show up here."
              action={<CreateProjectDialog />}
            />
          )}
        </section>

        {/* Recent activity */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-sm text-muted-foreground">Latest events</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length > 0 ? (
                <ul className="divide-y">
                  {activity.map((entry) => (
                    <ActivityItem key={entry.id} entry={entry} />
                  ))}
                </ul>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No activity yet. Create a project to get started.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
