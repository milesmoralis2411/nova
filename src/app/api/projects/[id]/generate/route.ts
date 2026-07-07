import { NextResponse } from "next/server";
import { streamObject } from "ai";

import { getCurrentUser } from "@/features/auth/queries";
import { getProject } from "@/features/projects/queries";
import { getProjectFiles } from "@/features/workspace/queries";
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

  // ---- Offline / no-key path: deterministic mock. ----
  // Persistence happens via the /commit endpoint, driven by the client once the
  // full object is in hand — see the streaming path below for why.
  if (!selected) {
    const result = mockGenerate(prompt, fileContext);
    return new Response(JSON.stringify(result), {
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  // ---- Streaming generation with the configured provider. ----
  // We deliberately do NOT persist here. Writing in a background `onFinish`
  // callback races the client's refresh (the UI reads the DB before the writes
  // land) and, on serverless platforms, is killed once the response stream
  // closes — so nothing saves in production. Instead the client commits the
  // completed object to /commit, an awaited request that always finishes.
  const result = streamObject({
    model: selected.model,
    schema: generationSchema,
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(prompt, fileContext),
    temperature: 0.7,
    // Generous ceiling so a full multi-file app (plus the model's thinking
    // tokens) never truncates mid-file, which previously produced apps that
    // imported components that were never emitted.
    maxTokens: 32768,
  });

  return result.toTextStreamResponse();
}
