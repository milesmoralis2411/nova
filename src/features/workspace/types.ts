import type { Tables } from "@/types/database";

export type ProjectFile = Tables<"project_files">;
export type ProjectVersion = Tables<"project_versions">;
export type Message = Tables<"messages">;

/** A file entry as stored inside a version snapshot. */
export interface SnapshotFile {
  path: string;
  content: string;
  language?: string | null;
}
