import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import { applyGeneration } from "@/features/workspace/service";
import { hasAIProvider, getModel } from "@/lib/ai/provider";
import { generationSchema } from "@/lib/ai/schema";

export const runtime = "nodejs";
export const maxDuration = 60;

const commitSchema = z.object({
  prompt: z.string().min(1).max(4000),
  result: generationSchema,
});

/**
 * Persists a completed generation. The generate route streams the object to the
 * client for live UX but does NOT write to the database — the client calls this
 * endpoint with the final object once streaming finishes. Persistence therefore
 * happens inside an awaited request (never as killable background work), which
 * is both reliable in production (Vercel) and race-free with the client refresh.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: projectId } = await params;

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = commitSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid generation payload" }, { status: 400 });
  }

  const { prompt, result } = parsed.data;
  const model = hasAIProvider() ? (getModel()?.label ?? null) : null;

  try {
    const outcome = await applyGeneration({
      projectId,
      ownerId: user.id,
      prompt,
      result,
      model,
    });
    return NextResponse.json({ ok: true, ...outcome });
  } catch (error) {
    console.error("commit failed:", error);
    return NextResponse.json({ error: "Failed to save generation" }, { status: 500 });
  }
}
