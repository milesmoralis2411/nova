import { describe, expect, it } from "vitest";

import { mockGenerate } from "./mock";
import { generationSchema } from "./schema";

describe("mockGenerate", () => {
  it("scaffolds a complete multi-file app on first generation", () => {
    const result = mockGenerate("Create a SaaS landing page for an AI resume builder", []);
    expect(generationSchema.safeParse(result).success).toBe(true);
    expect(result.files.length).toBeGreaterThanOrEqual(4);
    const app = result.files.find((f) => f.path === "/App.tsx");
    expect(app?.action).toBe("create");
    expect(app?.content).toContain("export default function App");
  });

  it("returns only the changed file on an edit", () => {
    const first = mockGenerate("Create a landing page", []);
    const existing = first.files.map((f) => ({ path: f.path, content: f.content }));
    const edit = mockGenerate("Make the hero bolder", existing);
    expect(edit.files).toHaveLength(1);
    expect(edit.files[0]!.action).toBe("update");
    expect(edit.files[0]!.path).toBe("/components/Hero.tsx");
  });

  it("derives a title from the prompt", () => {
    const result = mockGenerate("Build a photography portfolio", []);
    expect(result.summary.toLowerCase()).toContain("photography");
  });
});
