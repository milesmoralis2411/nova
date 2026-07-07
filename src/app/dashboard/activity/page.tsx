import type { Metadata } from "next";
import { Activity as ActivityIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getRecentActivity } from "@/features/activity/queries";
import { ActivityItem } from "@/features/activity/components/activity-item";
import { EmptyState } from "@/features/dashboard/components/empty-state";
import { PageHeader } from "@/features/dashboard/components/page-header";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage() {
  const activity = await getRecentActivity(50);

  return (
    <div className="space-y-6">
      <PageHeader title="Activity" description="A timeline of everything happening in your account." />
      {activity.length > 0 ? (
        <Card>
          <CardContent className="py-2">
            <ul className="divide-y">
              {activity.map((entry) => (
                <ActivityItem key={entry.id} entry={entry} />
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          icon={ActivityIcon}
          title="No activity yet"
          description="As you create and edit projects, your activity will appear here."
        />
      )}
    </div>
  );
}
