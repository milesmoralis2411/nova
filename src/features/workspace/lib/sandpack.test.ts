import { describe, expect, it } from "vitest";

import { buildSandpackFiles, filesSignature } from "./sandpack";
import type { EditableFile } from "../hooks/use-workspace-files";

function file(path: string, content = ""): EditableFile {
  return { path, content, language: "tsx", dirty: false };
}

describe("buildSandpackFiles", () => {
  it("injects an entry, HTML shell with Tailwind, and placeholder App when empty", () => {
    const files = buildSandpackFiles([]);
    expect(files["/index.tsx"]).toBeTypeOf("string");
    expect(files["/App.tsx"]).toBeTypeOf("string");
    expect(String(files["/public/index.html"])).toContain("cdn.tailwindcss.com");
  });

  it("preserves user files and does not overwrite their App", () => {
    const files = buildSandpackFiles([
      file("/App.tsx", "export default function App(){return <b>hi</b>}"),
      file("/components/Hero.tsx", "export default function Hero(){return null}"),
    ]);
    expect(String(files["/App.tsx"])).toContain("hi");
    expect(files["/components/Hero.tsx"]).toBeTypeOf("string");
  });
});

describe("filesSignature", () => {
  it("changes when content length changes", () => {
    const a = filesSignature([file("/App.tsx", "a")]);
    const b = filesSignature([file("/App.tsx", "ab")]);
    expect(a).not.toBe(b);
  });
});
