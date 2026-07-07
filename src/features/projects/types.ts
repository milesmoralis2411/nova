import type { Tables } from "@/types/database";

export type Project = Tables<"projects">;
export type ActivityEntry = Tables<"activity_log">;
export type UsageCounter = Tables<"usage_counters">;

export interface ProjectListFilters {
  search?: string;
  sort?: "recent" | "name" | "oldest";
  favorites?: boolean;
  archived?: boolean;
}
