import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireUser } from "@/features/auth/queries";
import { getVersions, getWorkspace } from "@/features/workspace/queries";
import { WorkspaceView } from "@/features/workspace/components/workspace-view";
import { getModel, hasAIProvider } from "@/lib/ai/provider";

export const metadata: Metadata = { title: "Workspace" };

export default async function WorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ prompt?: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const { prompt } = await searchParams;

  const workspace = await getWorkspace(id);
  if (!workspace) notFound();

  const versions = await getVersions(id);
  const offline = !hasAIProvider();
  const modelLabel = getModel()?.label ?? "Offline generator";

  return (
    <WorkspaceView
      project={workspace.project}
      files={workspace.files}
      messages={workspace.messages}
      versions={versions}
      modelLabel={modelLabel}
      offline={offline}
      autoPrompt={prompt}
    />
  );
}
