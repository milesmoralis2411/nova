import { describe, expect, it } from "vitest";

import { serializeSource } from "./zip";

describe("serializeSource", () => {
  it("concatenates files sorted by path with headers", () => {
    const out = serializeSource([
      { path: "/components/Hero.tsx", content: "hero" },
      { path: "/App.tsx", content: "app" },
    ]);
    // Sorted: /App.tsx before /components/Hero.tsx
    expect(out.indexOf("/App.tsx")).toBeLessThan(out.indexOf("/components/Hero.tsx"));
    expect(out).toContain("// ===== /App.tsx =====");
    expect(out).toContain("hero");
  });

  it("returns an empty string for no files", () => {
    expect(serializeSource([])).toBe("");
  });
});
