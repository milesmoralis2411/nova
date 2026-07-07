"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { FolderPlus, Laptop, LogOut, Moon, Sun } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { logoutAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/constants";
import { DASHBOARD_NAV } from "../nav";

/** Custom event other components dispatch to open the palette. */
export const COMMAND_PALETTE_EVENT = "nova:command-palette";

/** Opens the global command palette from anywhere. */
export function openCommandPalette() {
  window.dispatchEvent(new Event(COMMAND_PALETTE_EVENT));
}

/**
 * Global command palette. Opens with ⌘K / Ctrl+K and offers fast navigation
 * plus common actions. Mounted once in the dashboard layout.
 */
export function CommandPalette() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    function onOpenEvent() {
      setOpen(true);
    }
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_PALETTE_EVENT, onOpenEvent);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(COMMAND_PALETTE_EVENT, onOpenEvent);
    };
  }, []);

  const run = React.useCallback((action: () => void) => {
    setOpen(false);
    action();
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          {DASHBOARD_NAV.map((item) => (
            <CommandItem
              key={item.href}
              value={item.label}
              onSelect={() => run(() => router.push(item.href))}
            >
              <item.icon />
              {item.label}
            </CommandItem>
          ))}
          <CommandItem value="Profile" onSelect={() => run(() => router.push(ROUTES.profile))}>
            Profile
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem value="New project" onSelect={() => run(() => router.push(ROUTES.projects))}>
            <FolderPlus />
            New project
            <CommandShortcut>Projects</CommandShortcut>
          </CommandItem>
          <CommandItem value="Sign out" onSelect={() => run(() => void logoutAction())}>
            <LogOut />
            Sign out
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Theme">
          <CommandItem value="Light theme" onSelect={() => run(() => setTheme("light"))}>
            <Sun />
            Light
          </CommandItem>
          <CommandItem value="Dark theme" onSelect={() => run(() => setTheme("dark"))}>
            <Moon />
            Dark
          </CommandItem>
          <CommandItem value="System theme" onSelect={() => run(() => setTheme("system"))}>
            <Laptop />
            System
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
