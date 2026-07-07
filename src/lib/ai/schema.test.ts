import { describe, expect, it } from "vitest";

import { generationSchema, languageFromPath } from "./schema";

describe("languageFromPath", () => {
  it("maps common extensions", () => {
    expect(languageFromPath("/App.tsx")).toBe("tsx");
    expect(languageFromPath("/styles.css")).toBe("css");
    expect(languageFromPath("/data.json")).toBe("json");
    expect(languageFromPath("/readme.md")).toBe("markdown");
  });

  it("falls back to text for unknown extensions", () => {
    expect(languageFromPath("/file.xyz")).toBe("text");
    expect(languageFromPath("/noext")).toBe("text");
  });
});

describe("generationSchema", () => {
  it("accepts a valid result", () => {
    const parsed = generationSchema.safeParse({
      summary: "Built a page.",
      files: [{ path: "/App.tsx", action: "create", content: "x" }],
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects an invalid action", () => {
    const parsed = generationSchema.safeParse({
      summary: "x",
      files: [{ path: "/App.tsx", action: "explode", content: "x" }],
    });
    expect(parsed.success).toBe(false);
  });
});
