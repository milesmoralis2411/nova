import "server-only";

import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/features/activity/service";
import { bumpUsage } from "@/features/usage/service";
import { languageFromPath, type GenerationResult } from "@/lib/ai/schema";
import { versionLabelFromPrompt } from "@/lib/ai/prompts";
import type { Json } from "@/types/database";
import type { SnapshotFile } from "./types";

export interface ApplyGenerationParams {
  projectId: string;
  ownerId: string;
  prompt: string;
  result: GenerationResult;
  model: string | null;
}

export interface ApplyGenerationOutcome {
  versionId: string | null;
  version: number | null;
  changedPaths: string[];
}

/**
 * Persists a generation result: applies file create/update/delete, writes a
 * version snapshot, records the chat turn (user + assistant messages), and
 * updates project status. Runs with the caller's RLS session.
 */
export async function applyGeneration({
  projectId,
  ownerId,
  prompt,
  result,
  model,
}: ApplyGenerationParams): Promise<ApplyGenerationOutcome> {
  const supabase = await createClient();
  const changedPaths: string[] = [];

  // 1. Apply file operations.
  for (const file of result.files) {
    changedPaths.push(file.path);
    if (file.action === "delete") {
      await supabase
        .from("project_files")
        .delete()
        .eq("project_id", projectId)
        .eq("owner_id", ownerId)
        .eq("path", file.path);
      continue;
    }
    await supabase.from("project_files").upsert(
      {
        project_id: projectId,
        owner_id: ownerId,
        path: file.path,
        content: file.content,
        language: file.language ?? languageFromPath(file.path),
      },
      { onConflict: "project_id,path" },
    );
  }

  // 2. Snapshot the full current tree for version history.
  const { data: currentFiles } = await supabase
    .from("project_files")
    .select("path, content, language")
    .eq("project_id", projectId)
    .eq("owner_id", ownerId)
    .order("path", { ascending: true });

  const snapshot: SnapshotFile[] = (currentFiles ?? []).map((f) => ({
    path: f.path,
    content: f.content,
    language: f.language,
  }));

  // 3. Create the next version (only when something changed).
  let versionId: string | null = null;
  let versionNumber: number | null = null;
  if (result.files.length > 0) {
    const { data: latest } = await supabase
      .from("project_versions")
      .select("version")
      .eq("project_id", projectId)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    versionNumber = (latest?.version ?? 0) + 1;
    const { data: version } = await supabase
      .from("project_versions")
      .insert({
        project_id: projectId,
        owner_id: ownerId,
        version: versionNumber,
        label: versionLabelFromPrompt(prompt),
        summary: result.summary,
        prompt,
        snapshot: snapshot as unknown as Json,
      })
      .select("id")
      .single();
    versionId = version?.id ?? null;
  }

  // 4. Record the chat turn. Both rows MUST share the same key set — PostgREST
  // rejects a bulk insert whose objects have differing keys. Timestamps are
  // 1ms apart to guarantee ordering.
  const base = Date.now();
  const { error: messagesError } = await supabase.from("messages").insert([
    {
      project_id: projectId,
      owner_id: ownerId,
      role: "user",
      content: prompt,
      status: "complete",
      model: null,
      version_id: null,
      metadata: {} as unknown as Json,
      created_at: new Date(base).toISOString(),
    },
    {
      project_id: projectId,
      owner_id: ownerId,
      role: "assistant",
      content: result.summary,
      status: "complete",
      model,
      version_id: versionId,
      metadata: { changedPaths } as unknown as Json,
      created_at: new Date(base + 1).toISOString(),
    },
  ]);
  if (messagesError) console.error("Failed to persist chat messages:", messagesError.message);

  // 5. Update project status + bump usage + log activity.
  await supabase
    .from("projects")
    .update({ status: "ready", updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("owner_id", ownerId);

  await Promise.all([
    bumpUsage(ownerId, "ai_messages"),
    versionNumber
      ? logActivity({
          ownerId,
          projectId,
          type: "version.created",
          message: `Generated version ${versionNumber}`,
        })
      : Promise.resolve(),
  ]);

  return { versionId, version: versionNumber, changedPaths };
}
