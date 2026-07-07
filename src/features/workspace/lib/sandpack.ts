import type { SandpackFiles } from "@codesandbox/sandpack-react";

import type { EditableFile } from "../hooks/use-workspace-files";

const INDEX_TSX = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const el = document.getElementById("root");
if (el) createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

const INDEX_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>
    <title>Nova Preview</title>
  </head>
  <body class="bg-white">
    <div id="root"></div>
  </body>
</html>
`;

const PLACEHOLDER_APP = `export default function App() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", fontFamily: "system-ui", color: "#71717a",
    }}>
      Describe your website in the chat to generate it.
    </div>
  );
}
`;

/** npm deps the generated apps are allowed to use (see the system prompt). */
export const SANDPACK_DEPENDENCIES: Record<string, string> = {
  "lucide-react": "0.469.0",
};

/**
 * Maps the project's editable files into a Sandpack file set, injecting the
 * HTML shell (with Tailwind via CDN) and React entry point when absent.
 */
export function buildSandpackFiles(files: EditableFile[]): SandpackFiles {
  const map: SandpackFiles = {};
  for (const f of files) map[f.path] = f.content;

  if (!map["/App.tsx"] && !map["/App.js"]) map["/App.tsx"] = PLACEHOLDER_APP;
  if (!map["/index.tsx"] && !map["/index.js"]) map["/index.tsx"] = INDEX_TSX;
  if (!map["/public/index.html"]) map["/public/index.html"] = INDEX_HTML;

  return map;
}

/** A stable signature of file contents, used to debounce preview reloads. */
export function filesSignature(files: EditableFile[]): string {
  return files.map((f) => `${f.path}:${f.content.length}`).join("|");
}
