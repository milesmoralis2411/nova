"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createProject } from "@/features/projects/actions";
import { workspacePath } from "@/lib/constants";
import type { Template } from "../data";

/** Creates a project from a template and opens the builder with its prompt queued. */
export function UseTemplateButton({ template }: { template: Template }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function onClick() {
    if (pending) return;
    setPending(true);
    const result = await createProject({
      name: template.name,
      description: template.description,
      templateId: template.id,
    });
    if (!result.ok || !result.project) {
      toast.error(result.ok ? "Could not create project." : result.error);
      setPending(false);
      return;
    }
    router.push(`${workspacePath(result.project.id)}?prompt=${encodeURIComponent(template.prompt)}`);
  }

  return (
    <Button variant="outline" className="mt-4 w-full" onClick={onClick} disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
      {pending ? "Creating…" : "Use template"}
    </Button>
  );
}
