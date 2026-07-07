"use client";

import { Search } from "lucide-react";

import { openCommandPalette } from "./command-palette";

/** A search-styled button that opens the command palette (⌘K). */
export function CommandMenuButton() {
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      className="inline-flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <Search className="h-4 w-4" />
      <span className="hidden sm:inline">Search…</span>
      <kbd className="hidden items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline-flex">
        ⌘K
      </kbd>
    </button>
  );
}
