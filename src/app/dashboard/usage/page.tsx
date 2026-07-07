import type { Metadata } from "next";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/features/dashboard/components/page-header";
import { PLAN } from "@/features/usage/constants";
import { getCurrentUsage } from "@/features/usage/queries";
import { getProjectStats } from "@/features/projects/queries";
import { UsageMeter } from "@/features/usage/components/usage-meter";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Usage" };

const PLAN_PERKS = [
  "Up to 10 active projects",
  "100 AI messages / month",
  "Gemini 2.5 Pro & Claude Sonnet",
  "Live preview & code export",
];

export default async function UsagePage() {
  const [usage, stats] = await Promise.all([getCurrentUsage(), getProjectStats()]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usage"
        description="Track your consumption for the current billing period."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Current period</CardTitle>
                <CardDescription>
                  {usage ? `Since ${formatDate(usage.period_start)}` : "This month"}
                </CardDescription>
              </div>
              <Badge>{PLAN.name}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <UsageMeter label="Projects" used={stats.total} limit={PLAN.limits.projects} />
            <UsageMeter
              label="AI messages"
              used={usage?.ai_messages ?? 0}
              limit={PLAN.limits.aiMessages}
            />
            <UsageMeter
              label="Tokens"
              used={usage?.tokens_used ?? 0}
              limit={PLAN.limits.tokens}
              unit="tokens"
            />
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-indigo-500/5">
          <CardHeader>
            <CardTitle>Nova {PLAN.name}</CardTitle>
            <CardDescription>Everything you need to start building.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {PLAN_PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  {perk}
                </li>
              ))}
            </ul>
            <Button variant="gradient" className="w-full" disabled>
              Upgrade coming soon
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
