"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { workspacePath } from "@/lib/constants";
import { createProject } from "../actions";
import { createProjectSchema, type CreateProjectInput } from "../schemas";

interface CreateProjectDialogProps {
  trigger?: React.ReactNode;
  defaultName?: string;
  defaultDescription?: string;
  templateId?: string;
}

export function CreateProjectDialog({
  trigger,
  defaultName = "",
  defaultDescription = "",
  templateId,
}: CreateProjectDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: defaultName, description: defaultDescription, templateId },
  });

  React.useEffect(() => {
    if (open) reset({ name: defaultName, description: defaultDescription, templateId });
  }, [open, defaultName, defaultDescription, templateId, reset]);

  async function onSubmit(values: CreateProjectInput) {
    const result = await createProject(values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Project “${result.project?.name}” created`);
    setOpen(false);
    reset();
    if (result.project) router.push(workspacePath(result.project.id));
    else router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="gradient">
            <Plus className="h-4 w-4" />
            New project
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Create a new project</DialogTitle>
            <DialogDescription>
              Give it a name to get started. You&apos;ll describe it to the AI next.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project name</Label>
              <Input id="name" placeholder="My awesome landing page" autoFocus {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="description"
                placeholder="A short summary of what you're building"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">{errors.description.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
