import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names while resolving conflicts (last wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a date as e.g. "Jul 6, 2026". */
export function formatDate(input: string | number | Date): string {
  return new Date(input).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Human-friendly relative time, e.g. "3 hours ago". */
export function formatRelativeTime(input: string | number | Date): string {
  const date = new Date(input);
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  const ranges: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, secondsInUnit] of ranges) {
    if (Math.abs(seconds) >= secondsInUnit || unit === "second") {
      const value = Math.round(seconds / secondsInUnit);
      return rtf.format(-value, unit);
    }
  }
  return "just now";
}

/** Produce initials from a name/email for avatar fallbacks. */
export function getInitials(value?: string | null): string {
  if (!value) return "U";
  const cleaned = value.includes("@") ? value.split("@")[0]! : value;
  const parts = cleaned.replace(/[._-]+/g, " ").trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase());
  return initials.join("") || "U";
}
