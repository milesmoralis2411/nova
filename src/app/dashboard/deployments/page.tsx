import type { Metadata } from "next";
import { Rocket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/features/dashboard/components/empty-state";
import { PageHeader } from "@/features/dashboard/components/page-header";

export const metadata: Metadata = { title: "Deployments" };

export default function DeploymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployments"
        description="Ship your projects to the web."
        actions={<Badge variant="secondary">Coming soon</Badge>}
      />
      <EmptyState
        icon={Rocket}
        title="One-click deploys are on the way"
        description="Soon you'll deploy any project straight to Vercel and manage every release from here."
      />
    </div>
  );
}
