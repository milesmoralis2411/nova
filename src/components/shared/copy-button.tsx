"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps extends Omit<ButtonProps, "onClick"> {
  value: string;
  label?: string;
}

/** Copies `value` to the clipboard and briefly shows a checkmark. */
export function CopyButton({ value, label, className, size = "icon", variant = "ghost", ...props }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — silently ignore.
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={label ? size === "icon" ? "sm" : size : size}
      className={cn(className)}
      onClick={onCopy}
      aria-label={label ?? "Copy"}
      {...props}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
      {label ? <span>{copied ? "Copied" : label}</span> : null}
    </Button>
  );
}
