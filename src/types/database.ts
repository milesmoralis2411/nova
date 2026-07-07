/**
 * Database types.
 *
 * In a full setup these are generated with the Supabase CLI:
 *   supabase gen types typescript --local > src/types/database.ts
 *
 * They are hand-maintained here to mirror the migrations in `supabase/migrations`
 * so the app is fully typed from day one without requiring a live project.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProjectStatus = "draft" | "generating" | "ready" | "error";
export type ProjectVisibility = "private" | "public";
export type DeploymentStatus = "queued" | "building" | "ready" | "error" | "canceled";
export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "pending" | "streaming" | "complete" | "error";
export type ActivityType =
  | "project.created"
  | "project.renamed"
  | "project.deleted"
  | "project.duplicated"
  | "project.favorited"
  | "project.archived"
  | "version.created"
  | "version.restored"
  | "deployment.created";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          slug: string;
          status: ProjectStatus;
          visibility: ProjectVisibility;
          template_id: string | null;
          thumbnail_url: string | null;
          is_favorite: boolean;
          is_archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          slug?: string;
          status?: ProjectStatus;
          visibility?: ProjectVisibility;
          template_id?: string | null;
          thumbnail_url?: string | null;
          is_favorite?: boolean;
          is_archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      usage_counters: {
        Row: {
          id: string;
          owner_id: string;
          period_start: string;
          ai_messages: number;
          projects_created: number;
          tokens_used: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          period_start?: string;
          ai_messages?: number;
          projects_created?: number;
          tokens_used?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["usage_counters"]["Insert"]>;
        Relationships: [];
      };
      activity_log: {
        Row: {
          id: string;
          owner_id: string;
          project_id: string | null;
          type: ActivityType;
          message: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          project_id?: string | null;
          type: ActivityType;
          message: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activity_log"]["Insert"]>;
        Relationships: [];
      };
      project_files: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          path: string;
          content: string;
          language: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          owner_id: string;
          path: string;
          content?: string;
          language?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["project_files"]["Insert"]>;
        Relationships: [];
      };
      project_versions: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          version: number;
          label: string | null;
          summary: string | null;
          prompt: string | null;
          snapshot: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          owner_id: string;
          version: number;
          label?: string | null;
          summary?: string | null;
          prompt?: string | null;
          snapshot?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["project_versions"]["Insert"]>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          project_id: string;
          owner_id: string;
          role: MessageRole;
          content: string;
          status: MessageStatus;
          model: string | null;
          version_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          owner_id: string;
          role: MessageRole;
          content?: string;
          status?: MessageStatus;
          model?: string | null;
          version_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: {
      project_status: ProjectStatus;
      project_visibility: ProjectVisibility;
      deployment_status: DeploymentStatus;
      message_role: MessageRole;
      message_status: MessageStatus;
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
