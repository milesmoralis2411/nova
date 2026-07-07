import {
  Archive,
  Copy,
  FilePlus2,
  History,
  Pencil,
  Rocket,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { formatRelativeTime } from "@/lib/utils";
import type { ActivityType } from "@/types/database";
import type { ActivityEntry } from "@/features/projects/types";

const ICON_MAP: Record<ActivityType, LucideIcon> = {
  "project.created": FilePlus2,
  "project.renamed": Pencil,
  "project.deleted": Trash2,
  "project.duplicated": Copy,
  "project.favorited": Star,
  "project.archived": Archive,
  "version.created": History,
  "version.restored": History,
  "deployment.created": Rocket,
};

export function ActivityItem({ entry }: { entry: ActivityEntry }) {
  const Icon = ICON_MAP[entry.type] ?? History;
  return (
    <li className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm">{entry.message}</p>
        <p className="text-xs text-muted-foreground">{formatRelativeTime(entry.created_at)}</p>
      </div>
    </li>
  );
}
