import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { PLAN } from "@/features/usage/constants";
import { ROUTES } from "@/lib/constants";
import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-card/50 lg:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Logo href={ROUTES.dashboard} />
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <SidebarNav />
      </div>
      <div className="p-4">
        <div className="rounded-xl border bg-gradient-to-br from-primary/10 to-indigo-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-primary" />
            {PLAN.name} plan
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Unlock more projects, faster models and one-click deploys.
          </p>
          <Button asChild size="sm" variant="gradient" className="mt-3 w-full">
            <Link href={ROUTES.usage}>Upgrade</Link>
          </Button>
        </div>
      </div>
    </aside>
  );
}
