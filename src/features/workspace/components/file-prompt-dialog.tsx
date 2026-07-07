"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FilePromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  label: string;
  initialValue?: string;
  submitLabel?: string;
  placeholder?: string;
  onSubmit: (value: string) => Promise<boolean> | boolean;
}

/** A single-input dialog used for creating and renaming files. */
export function FilePromptDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  initialValue = "",
  submitLabel = "Save",
  placeholder = "/components/Section.tsx",
  onSubmit,
}: FilePromptDialogProps) {
  const [value, setValue] = React.useState(initialValue);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    if (open) setValue(initialValue);
  }, [open, initialValue]);

  async function submit() {
    const trimmed = value.trim();
    if (!trimmed || pending) return;
    setPending(true);
    const ok = await onSubmit(trimmed);
    setPending(false);
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="file-path">{label}</Label>
          <Input
            id="file-path"
            value={value}
            autoFocus
            placeholder={placeholder}
            className="font-mono text-sm"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void submit();
              }
            }}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="gradient" onClick={() => void submit()} disabled={pending || !value.trim()}>
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
