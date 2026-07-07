export interface ExportFile {
  path: string;
  content: string;
}

/** Slugifies a project name into a safe file stem. */
function slug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "nova-project"
  );
}

const PACKAGE_JSON = (name: string) =>
  JSON.stringify(
    {
      name: slug(name),
      private: true,
      version: "0.1.0",
      dependencies: { react: "^18.3.1", "react-dom": "^18.3.1", "lucide-react": "^0.469.0" },
    },
    null,
    2,
  );

const README = (name: string) =>
  `# ${name}\n\nGenerated with Nova. This is a React + Tailwind app.\n\nMount \`App.tsx\` in your framework of choice, or drop it into a Vite/Next project.\n`;

/** Builds a ZIP of the project's files and triggers a browser download. */
export async function downloadProjectZip(name: string, files: ExportFile[]): Promise<void> {
  // Lazy-load JSZip so it stays out of the initial workspace bundle.
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.path.replace(/^\/+/, ""), file.content);
  }
  // Convenience files so the export is a runnable starting point.
  if (!files.some((f) => f.path.replace(/^\/+/, "") === "package.json")) {
    zip.file("package.json", PACKAGE_JSON(name));
  }
  zip.file("README.md", README(name));

  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, `${slug(name)}.zip`);
}

/** Concatenates every file into a single copy-pasteable string. */
export function serializeSource(files: ExportFile[]): string {
  return files
    .slice()
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((f) => `// ===== ${f.path} =====\n${f.content}`)
    .join("\n\n");
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
