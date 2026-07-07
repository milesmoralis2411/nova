import { z } from "zod";

/** How a generated file should be applied to the project's current tree. */
export const fileActionSchema = z.enum(["create", "update", "delete"]);
export type FileAction = z.infer<typeof fileActionSchema>;

export const generatedFileSchema = z.object({
  path: z
    .string()
    .describe("Absolute path within the project, e.g. '/App.tsx' or '/components/Hero.tsx'."),
  action: fileActionSchema.describe("create, update, or delete."),
  content: z
    .string()
    .describe("Full file contents. Empty string when action is 'delete'."),
  language: z
    .string()
    .optional()
    .describe("Language id for syntax highlighting, e.g. 'tsx', 'css', 'json'."),
});
export type GeneratedFile = z.infer<typeof generatedFileSchema>;

/**
 * The structured result the model must return for every generation. Streaming
 * consumers receive a deep-partial of this object as it is produced.
 */
export const generationSchema = z.object({
  summary: z
    .string()
    .describe("A short, friendly explanation of what you built or changed (1-3 sentences)."),
  files: z
    .array(generatedFileSchema)
    .describe("Only the files that were created, updated, or deleted in this turn."),
});
export type GenerationResult = z.infer<typeof generationSchema>;

/** Infer a highlight language id from a file path when the model omits one. */
export function languageFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    tsx: "tsx",
    ts: "typescript",
    jsx: "jsx",
    js: "javascript",
    css: "css",
    html: "html",
    json: "json",
    md: "markdown",
    svg: "xml",
  };
  return map[ext] ?? "text";
}
