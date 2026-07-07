import {
  Activity,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  type LucideIcon,
  Rocket,
  Settings,
  Sparkles,
} from "lucide-react";

import { ROUTES } from "@/lib/constants";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Match exactly (true) or by prefix (false, default). */
  exact?: boolean;
}

export const DASHBOARD_NAV: NavItem[] = [
  { label: "Overview", href: ROUTES.dashboard, icon: LayoutDashboard, exact: true },
  { label: "Projects", href: ROUTES.projects, icon: FolderKanban },
  { label: "Templates", href: ROUTES.templates, icon: Sparkles },
  { label: "Activity", href: ROUTES.activity, icon: Activity },
  { label: "Usage", href: ROUTES.usage, icon: Gauge },
  { label: "Deployments", href: ROUTES.deployments, icon: Rocket },
  { label: "Settings", href: ROUTES.settings, icon: Settings },
];
