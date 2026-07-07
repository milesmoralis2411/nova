import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { ProjectStatus } from "@/types/database";

const STATUS_MAP: Record<ProjectStatus, { label: string; variant: BadgeProps["variant"] }> = {
  draft: { label: "Draft", variant: "secondary" },
  generating: { label: "Generating", variant: "warning" },
  ready: { label: "Ready", variant: "success" },
  error: { label: "Error", variant: "destructive" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = STATUS_MAP[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
