import { describe, expect, it } from "vitest";

import { cn, getInitials } from "./utils";

describe("cn", () => {
  it("merges and de-duplicates tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-sm", false && "hidden", "font-bold")).toBe("text-sm font-bold");
  });
});

describe("getInitials", () => {
  it("derives initials from a full name", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
  });

  it("derives initials from an email local part", () => {
    expect(getInitials("ada.lovelace@example.com")).toBe("AL");
  });

  it("falls back to U when empty", () => {
    expect(getInitials()).toBe("U");
    expect(getInitials(null)).toBe("U");
  });
});
