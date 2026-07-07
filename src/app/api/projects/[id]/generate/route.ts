import { NextResponse } from "next/server";
import { streamObject } from "ai";

import { getCurrentUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import { getProjectFiles } from "@/features/workspace/queries";
import { applyGeneration } from "@/features/workspace/service";
import { getModel } from "@/lib/ai/provider";
import { mockGenerate } from "@/lib/ai/mock";
import { buildUserPrompt, SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { generationSchema } from "@/lib/ai/schema";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: projectId } = await params;

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  let prompt: string;
  try {
    const body = (await request.json()) as { prompt?: unknown };
    prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!prompt) return NextResponse.json({ error: "A prompt is required" }, { status: 400 });
  if (prompt.length > 4000) {
    return NextResponse.json({ error: "Prompt is too long" }, { status: 400 });
  }

  const existingFiles = await getProjectFiles(projectId);
  const fileContext = existingFiles.map((f) => ({ path: f.path, content: f.content }));
  const selected = getModel();

  // ---- Offline / no-key path: deterministic mock, persisted the same way. ----
  if (!selected) {
    const result = mockGenerate(prompt, fileContext);
    await applyGeneration({ projectId, ownerId: user.id, prompt, result, model: null });
    return new Response(JSON.stringify(result), {
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  // ---- Streaming generation with the configured provider. ----
  const result = streamObject({
    model: selected.model,
    schema: generationSchema,
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(prompt, fileContext),
    temperature: 0.7,
    onFinish: async ({ object }) => {
      if (!object) return; // schema validation failed; nothing to persist.
      try {
        await applyGeneration({
          projectId,
          ownerId: user.id,
          prompt,
          result: object,
          model: selected.label,
        });
      } catch (error) {
        console.error("applyGeneration failed:", error);
      }
    },
  });

  return result.toTextStreamResponse();
}
